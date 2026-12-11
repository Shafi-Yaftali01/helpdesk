# Helpdesk Demo Script (2–3 minutes)

**Before you start:** open the live app and GitHub in two tabs. Have the webhook curl ready if you will create a ticket live.

---

## Start talking

Hi everyone — I’m going to demo my AI-powered helpdesk app, live on Railway.

This system takes inbound support emails, turns them into tickets, uses AI to classify and try to auto-resolve them, and gives agents a dashboard to filter and update tickets.

---

## Live demo (~90 seconds)

I’m opening the production app now:
`https://helpdesk-production-1a1bcb7a.up.railway.app`

I sign in with the demo admin account. The login screen is pre-filled (`demo@example.com` / `Demo123!`) and also has a **Demo Login** button. Sign-up is disabled — users are created through the database seed, and auth is handled by Better Auth with email and password sessions.

*(Create a ticket via webhook, or open an existing one.)*

Tickets aren’t created from a form in the UI. They come in through an inbound email webhook at `/api/webhooks/inbound-email`. When an email arrives, the ticket starts as `new`, background jobs classify it and try to auto-resolve it, then it becomes `open` or `resolved`.

On the tickets page, I can filter by status — open, resolved, or closed — and by category: general question, technical question, or refund request. I can also search by subject or customer details.

If I open a ticket, I can update it: change the status, change the category, and assign it to an agent. That hits a `PATCH` endpoint on the API.

---

## GitHub + Railway (~45–60 seconds)

Here’s the GitHub repo:
`https://github.com/Shafi-Yaftali01/helpdesk`

The project is split into `client` for React and Vite, `server` for Express on Bun, and `core` for shared Zod schemas and types.

For hosting: it’s a single Railway service with Docker. The Dockerfile builds the React client, then the Express server serves those static files in production. On startup it runs Prisma migrations and starts the API. Railway also hosts the PostgreSQL database, and I use Prisma as the ORM. Background jobs run with pg-boss on that same Postgres database.

Key API areas are auth, tickets, replies, admin user management, and the inbound email webhook.

During development I used Claude Code heavily — for scaffolding routes and UI, keeping shared schemas consistent, wiring the AI classify and auto-resolve jobs, and helping with tests.

---

## Close

That’s the full flow: inbound email creates a ticket, AI processes it, agents filter and update it, all deployed as one Railway service with Postgres.

Happy to take questions.

---

## Optional 2-minute cut

If you need it shorter, skip the category filter and GitHub folder names. Keep:

1. What the app does  
2. Login + create (or show) a ticket  
3. Filter + update  
4. Railway + Postgres + Claude Code  
5. Close  
