# Global VIP Number Marketplace

A Next.js + TypeScript demo marketplace with PostgreSQL/Prisma, customer accounts, server-side admin authorization, 400 seeded fictional catalog entries, demo orders, audit logs, and Telegram admin notifications/review callbacks.

**Safety and scope:** This project is configured for demo-only operation. Listings are fictional/masked identifiers and must never be advertised as active phone numbers, callable numbers, or OTP-capable. Checkout does not collect money. A submitted reference or screenshot is not proof of payment. Real payments require a payment provider, signed webhook verification, reconciliation, and a separate security review.

## Stack

- Next.js App Router, React, TypeScript, Tailwind CSS 4
- PostgreSQL + Prisma
- bcrypt password hashing and opaque HTTP-only session cookies
- Zod input validation
- Telegram Bot API webhook with secret header and allowlisted Telegram numeric user IDs
- Vitest validation tests

## Local setup

Requirements: Node.js 20.9+ (Node 22 LTS recommended), npm, and a PostgreSQL database.

1. Copy `.env.example` to `.env` and fill `DATABASE_URL`, `SESSION_SECRET` (32+ characters), and `APP_URL`.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Generate Prisma client and create the initial migration:

   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. Seed 40 countries and 400 demo products:

   ```bash
   npm run db:seed
   ```

5. Create an admin account. Set `INITIAL_ADMIN_EMAIL` and `INITIAL_ADMIN_PASSWORD` in your environment, with a password at least 14 characters long, then run:

   ```bash
   npm run admin:create
   ```

6. Start the app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`. Register a customer account to test the storefront and orders. Sign in using the admin credentials to use `/admin`.

## Vercel + PostgreSQL deployment

1. Create a PostgreSQL database with a provider such as Neon or Supabase. Use its pooled/runtime connection string for `DATABASE_URL`; configure the provider's direct connection string as needed if you later add `DIRECT_URL` migrations.
2. Push this project to a private Git repository and import it into Vercel.
3. Add environment variables in Vercel Project Settings:
   - `DATABASE_URL`
   - `SESSION_SECRET` (generate a new random value, 32+ characters)
   - `APP_URL` (your production HTTPS origin)
   - `DEMO_MODE=true`
   - Telegram variables only after configuring the bot (see below).
4. For first-time database setup, run `npx prisma migrate dev --name init` locally against the intended database or create a committed migration, then use `npx prisma migrate deploy` in a controlled release step. Do not rely on a Vercel build hook to mutate production data.
5. Seed the database once from a trusted machine with the production database URL: `npm run db:seed`.
6. Create the admin using a trusted environment with the production database URL and strong temporary environment credentials: `npm run admin:create`. Remove the temporary admin password environment variable after use.
7. Deploy. Verify `/`, `/numbers`, account registration, order creation, `/admin` role denial, CSV export role denial, and Telegram webhook behavior before considering the deployment ready.

This repository has not been deployed and no external services have been configured by this generation. Vercel and PostgreSQL credentials are supplied and authorized by you.

## Telegram bot setup

1. Create a bot using Telegram's official BotFather and copy the token into `TELEGRAM_BOT_TOKEN` as a server-only environment variable.
2. Get the numeric Telegram user ID(s) authorized to review orders and set `TELEGRAM_ADMIN_IDS` to a comma-separated list. Do not use usernames as authorization.
3. Generate a random `TELEGRAM_WEBHOOK_SECRET` and set it in the deployment environment.
4. Register the webhook from a trusted terminal, substituting your values (do not commit them):

   ```bash
   curl -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/setWebhook" \
     -H 'Content-Type: application/json' \
     -d "{\"url\":\"${APP_URL}/api/telegram/webhook\",\"secret_token\":\"${TELEGRAM_WEBHOOK_SECRET}\"}"
   ```

5. Send `/start`, `/pending`, `/order ORDER_ID`, and `/help` from an authorized account.
6. Place a demo order on the site. The bot sends the configured admin IDs an order summary and inline demo review buttons.

The webhook uses Telegram's `X-Telegram-Bot-Api-Secret-Token` header and checks callback sender IDs. The shared `reviewOrder` service uses a conditional state transition, so duplicate or conflicting decisions fail. The current webhook uses a generic rejection reason because Telegram inline rejection does not provide a text input flow.

## Demo payment flow

- Orders are created as `PENDING` and `isDemo=true`.
- Customers can submit a text test reference; no file upload is implemented.
- Admins can approve/reject through the website; Telegram callback review shares the same service.
- Demo approval means only that an admin accepted the simulated workflow. It does not imply a payment was received.
- `DEMO_MODE` documents intended deployment configuration; `SiteSettings.demoMode` is the authoritative server-side checkout switch and defaults to true.
- No live payment gateway is included. Do not enable real-money sales until an adapter is added with provider-side transaction verification and signed webhook validation.

## Routes

- `/` — storefront landing
- `/numbers` — filterable demo catalog
- `/register`, `/login` — accounts
- `/checkout?productId=...` — demo checkout
- `/orders` — customer's demo orders and test references
- `/admin` — protected admin dashboard, review queue, audit log, CSV export
- `/api/telegram/webhook` — Telegram webhook
- `/api/admin/review` — protected website review action
- `/api/admin/export` — protected CSV export

## Tests and checks

```bash
npm test
npx prisma validate
npx tsc --noEmit
npm run build
```

Tests cover validation rules. They do not replace integration tests against a real PostgreSQL instance, deployment checks, rate limiting, penetration testing, or Telegram end-to-end verification.

## Production hardening checklist

Before exposing to the public:
- Add distributed rate limiting (for example Upstash Redis) to auth and order endpoints. In-memory limits are not safe across serverless instances.
- Add CSRF tokens/origin verification for all state-changing form endpoints; `SameSite=Lax` alone is not a complete CSRF strategy.
- Add email verification, password reset, session rotation on role changes, and account lockout controls.
- Add upload storage only if needed; use private object storage, MIME/content validation, size limits, malware scanning, and short-lived signed URLs. This starter intentionally does not accept receipt file uploads.
- Add integration tests for database transitions and Telegram callbacks, plus provider webhook tests if a payment gateway is added.
- Add security headers, monitoring, backups, retention policy, and privacy notices.
- Add product management CRUD, country management UI, site settings editor, currency controls, and a proper audit-log viewer/export if required beyond this starter's review dashboard.
- Revisit the reserved/masked sample identifier patterns before any public launch. They are demo display strings only and must not be used to claim ownership or availability of phone numbers.
