# Devolve ERP — Superadmin Console

Control panel that approves, renews and deactivates access to the main Devolve ERP. It uses the same stack as the ERP (Vite + React + Tailwind, Neon Postgres, one Vercel serverless API) and shares its database, so a decision here takes effect on the ERP's next request.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/ronaldmunyebvu/devolveSUPERADMIN&project-name=devolve-superadmin&repository-name=devolveSUPERADMIN&env=DATABASE_URL,SESSION_SECRET,SUPERADMIN_EMAIL,SUPERADMIN_PASSWORD_HASH,SUPERADMIN_CONTACTS,ACCESS_STARTED_AT,ACCESS_MONTHS&envDescription=Neon%20database%20URL%2C%20session%20secret%2C%20superadmin%20login%20and%20access%20settings.&envLink=https://github.com/ronaldmunyebvu/devolveSUPERADMIN%23deploy-on-vercel)

## Access rule

- Access started **23 November 2026**.
- It expires **30 days later** (23 December 2026) and the ERP locks automatically.
- The lock screen tells users: **"Please contact the superadmin for approval. Call +263788031274 or +263715484082."**
- The superadmin can deactivate the system immediately. Approving unlocks it, sets the start date to the approval date, and expires 30 days later (or on a custom date). Restart creates a fresh 30-day window from a chosen start date.
- Every decision is written to `superadmin_actions`.

## Setup

```bash
npm ci
cp .env.example .env      # fill in real values
npm run db:setup          # creates system_access + superadmin_actions and seeds 2026-11-23
npm run hash-password "your-password"   # paste output into SUPERADMIN_PASSWORD_HASH
npm run dev               # web :5174, API :3001
npm run verify            # lint + production build
```

Use the **same `DATABASE_URL` as DevolveERP**. Both apps read and write the single `system_access` row. Set a long random `SESSION_SECRET` / `SUPERADMIN_SESSION_SECRET` (32+ characters). Remove `SUPERADMIN_PASSWORD` once the hash is set.

## Deploy on Vercel

This is **one Vercel project** — the React app and the `/api/*` function deploy together from the repository root, so there is no client/server split or root-directory choice. `vercel.json` pins the framework, build, output and rewrites; accept the detected settings and add these environment variables:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Same Neon pooled Postgres URL used by DevolveERP |
| `SESSION_SECRET` | Long random value (32+ characters) for the signed cookie |
| `SUPERADMIN_EMAIL` | Sign-in email |
| `SUPERADMIN_PASSWORD_HASH` | scrypt hash from `npm run hash-password "your-password"` |
| `SUPERADMIN_CONTACTS` | `+263788031274,+263715484082` |
| `ACCESS_STARTED_AT` | `2026-11-23` |
| `ACCESS_DAYS` | Optional; defaults to `30` |

The access tables and the 23 November 2026 seed row are created automatically on the first API request, so `npm run db:setup` is only needed for local setup.

## API

All requests are `POST /api/superadmin` with `{ action, ...payload }` and a signed httpOnly cookie:

| Action | Purpose |
| --- | --- |
| `session` | Current sign-in, access state and decision history |
| `login` / `logout` | Superadmin session |
| `status` | Refresh access state and history |
| `approve` | Unlock now, start = approval time, expires in 30 days or `until` (YYYY-MM-DD) |
| `deactivate` | Lock now |
| `restart` | New 30-day window from `startedAt` (YYYY-MM-DD) |
