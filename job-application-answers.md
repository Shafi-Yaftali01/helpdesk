# Job Application Answers

Use these two pieces for the written / take-home portion of the application.

---

## 1. Client scenario (under 300 words)

**Question:** A client wants an AI chatbot on their website that answers questions about their services. How would you build and host it, roughly what would it cost to run each month, and how would you explain the plan to a non-technical client?

### Answer (copy/paste ready — ~250 words)

I’d build a simple chat widget on their site that sends visitor questions to a small backend. The backend uses an AI model plus a private knowledge base made from their service pages, FAQs, pricing, and policies. The bot only answers from that approved content, so it stays accurate and on-brand. If it can’t answer confidently, it offers a contact form or handoff to a human.

I’d host the website and API on a platform like Railway or Vercel, keep the knowledge documents in a database or file store, and use OpenAI (or similar) for the AI replies. I’d also add basic analytics so they can see common questions and improve the answers over time.

**Rough monthly cost for a small business site:**
- Hosting: about **$5–20**
- AI usage: about **$10–40** (depends on how many chats they get)
- Domain / email extras if needed: about **$0–10**
- **Typical total: ~$20–70 / month**

**How I’d explain it to the client:**
“Think of it like a smart receptionist on your website. We teach it your services using your own pages and FAQs. Visitors ask questions 24/7, and it answers from your approved information. If something is too complex, it points them to you. You pay a small monthly hosting fee plus a usage-based AI fee that grows only if traffic grows. We’ll start with a pilot, review real chats together, then expand.”

---

## 2. Sample of how you work with Claude Code

You can submit **any one** of these. Option A is strongest because it already exists in your repo.

### Option A — Point them at your real `CLAUDE.md`

**What to say / send:**

> Here’s the `CLAUDE.md` I used on my helpdesk project:  
> https://github.com/Shafi-Yaftali01/helpdesk/blob/main/CLAUDE.md  
>
> I keep project rules there so Claude Code follows the same stack, folder structure, validation patterns, and ticket lifecycle every session. That reduces rework and keeps AI-generated code consistent with the rest of the app.

### Option B — Short note on how you review Claude Code output

**Copy/paste ready:**

> I treat Claude Code as a fast junior pair, not as the final authority. Before I accept output, I check four things:
> 1. Does it match the project conventions in `CLAUDE.md` (shared Zod schemas, Bun, React Query, shadcn)?
> 2. Are edge cases handled (auth, validation, empty states, bad IDs)?
> 3. Are there tests for the important UI/API paths?
> 4. Can I explain every change in plain English?
>
> If anything feels overbuilt, unclear, or inconsistent with existing patterns, I ask it to simplify or I rewrite that part myself. The goal is faster delivery without lowering quality.

### Option C — A prompt you’re proud of

**Copy/paste ready:**

> Prompt I used while building the helpdesk inbound flow:
>
> “Add an inbound email webhook that creates a ticket with status `new`, then enqueues `classify-ticket` and `auto-resolve-ticket` jobs. Follow existing Express router patterns, use shared Zod schemas from `core`, validate with the shared `validate` helper, and do not show `new`/`processing` tickets in the agent UI. Prefer the smallest change that matches `CLAUDE.md` conventions.”
>
> Why it worked: it constrained stack, architecture, and product rules up front, so Claude Code produced code that fit the repo instead of inventing a new pattern.

---

## Recommended submission combo

1. Paste **Section 1 (client scenario answer)** as written.  
2. For Claude Code, send **Option A (`CLAUDE.md` link) + Option B (review note)** — short, concrete, and tied to real work.
