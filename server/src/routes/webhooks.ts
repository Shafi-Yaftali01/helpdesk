import { Router } from "express";
import type { Request, Response } from "express";
import { inboundEmailSchema, type InboundEmailInput } from "core/schemas/tickets.ts";
import { validate } from "../lib/validate";
import prisma from "../db";
import { sendClassifyJob } from "../lib/classify-ticket";
import { sendAutoResolveJob } from "../lib/auto-resolve-ticket";
import { AI_AGENT_ID } from "core/constants/ai-agent.ts";
import { getResendClient } from "../lib/resend";

function stripSubjectPrefixes(subject: string): string {
  return subject.replace(/^(Re:\s*|Fwd:\s*)+/i, "").trim();
}

function parseFromField(from: string): { email: string; name: string } {
  const match = from.match(/^(.*?)\s*<(.+)>$/);
  if (match) {
    return { name: match[1]!.trim() || match[2]!, email: match[2]! };
  }
  return { name: from, email: from };
}

function hasResendSignature(req: Request): boolean {
  return Boolean(
    req.headers["svix-id"] &&
      req.headers["svix-timestamp"] &&
      req.headers["svix-signature"]
  );
}

function assertWebhookSecret(req: Request, res: Response): boolean {
  const secret = process.env.WEBHOOK_SECRET;
  if (!secret) {
    res.status(500).json({ error: "Webhook secret is not configured" });
    return false;
  }

  const provided = req.headers["x-webhook-secret"] || req.query.secret;
  if (provided !== secret) {
    res.status(401).json({ error: "Invalid webhook secret" });
    return false;
  }

  return true;
}

function verifyResendWebhook(req: Request): unknown {
  const webhookSecret = process.env.RESEND_WEBHOOK_SECRET;
  if (!webhookSecret) {
    throw new Error("RESEND_WEBHOOK_SECRET is not configured");
  }

  const rawBody = (req as Request & { rawBody?: string }).rawBody;
  if (!rawBody) {
    throw new Error("Raw request body is required to verify Resend webhooks");
  }

  const resend = getResendClient();
  return resend.webhooks.verify({
    payload: rawBody,
    headers: {
      id: String(req.headers["svix-id"]),
      timestamp: String(req.headers["svix-timestamp"]),
      signature: String(req.headers["svix-signature"]),
    },
    webhookSecret,
  });
}

async function resolveInboundFromResendEvent(event: {
  type?: string;
  data?: { email_id?: string; from?: string; subject?: string };
}): Promise<InboundEmailInput | null> {
  if (event.type !== "email.received" || !event.data?.email_id) {
    return null;
  }

  const resend = getResendClient();
  const { data: email, error } = await resend.emails.receiving.get(event.data.email_id);
  if (error || !email) {
    throw new Error(error?.message ?? "Failed to fetch received email from Resend");
  }

  const fromHeader = email.headers?.from || email.from || event.data.from || "";
  const { email: fromEmail, name } = parseFromField(fromHeader);
  const body = (email.text || "").trim() || (email.html || "").trim();

  return {
    from: fromEmail,
    fromName: name || fromEmail,
    subject: email.subject || event.data.subject || "",
    body,
    bodyHtml: email.html || undefined,
  };
}

async function processInboundEmail(data: InboundEmailInput) {
  const normalizedSubject = stripSubjectPrefixes(data.subject);

  const existingTicket = await prisma.ticket.findFirst({
    where: {
      senderEmail: data.from,
      status: { notIn: ["resolved", "closed"] },
      subject: { equals: normalizedSubject, mode: "insensitive" },
    },
  });

  if (existingTicket) {
    await prisma.reply.create({
      data: {
        body: data.body,
        bodyHtml: data.bodyHtml ?? null,
        senderType: "customer",
        ticketId: existingTicket.id,
        userId: null,
      },
    });
    return { status: 200 as const, ticket: existingTicket };
  }

  const ticket = await prisma.ticket.create({
    data: {
      subject: normalizedSubject,
      body: data.body,
      bodyHtml: data.bodyHtml ?? null,
      senderName: data.fromName,
      senderEmail: data.from,
      assignedToId: AI_AGENT_ID,
    },
  });

  sendClassifyJob(ticket).catch((error) =>
    console.error(`Failed to enqueue classify job for ticket ${ticket.id}:`, error)
  );

  sendAutoResolveJob(ticket).catch((error) =>
    console.error(`Failed to enqueue auto-resolve job for ticket ${ticket.id}:`, error)
  );

  return { status: 201 as const, ticket };
}

const router = Router();

router.post("/inbound-email", async (req, res) => {
  let inbound: InboundEmailInput;

  if (hasResendSignature(req)) {
    try {
      const event = verifyResendWebhook(req) as {
        type?: string;
        data?: { email_id?: string; from?: string; subject?: string };
      };

      if (event.type && event.type !== "email.received") {
        res.status(200).json({ ignored: true });
        return;
      }

      const resolved = await resolveInboundFromResendEvent(event);
      if (!resolved) {
        res.status(200).json({ ignored: true });
        return;
      }
      inbound = resolved;
    } catch (error) {
      console.error("Failed to verify or process Resend webhook:", error);
      res.status(401).json({ error: "Invalid Resend webhook" });
      return;
    }
  } else {
    // Direct JSON payloads (local/manual/e2e) authenticated with WEBHOOK_SECRET
    if (!assertWebhookSecret(req, res)) return;

    const data = validate(inboundEmailSchema, req.body, res);
    if (!data) return;
    inbound = data;
  }

  const validated = validate(inboundEmailSchema, inbound, res);
  if (!validated) return;

  const result = await processInboundEmail(validated);
  res.status(result.status).json({ ticket: result.ticket });
});

export default router;
