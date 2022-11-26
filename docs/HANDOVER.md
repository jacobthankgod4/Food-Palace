# Food Palace — technical handover

This document describes how the ordering platform is wired, what must be configured,
and how to verify it end to end.

## 1. Architecture

| Layer | Technology |
| --- | --- |
| Frontend | React 19 + Vite 6 + Tailwind CSS 4 (existing design preserved) |
| Routing | React Router 7 |
| API | One Vercel serverless function (`api/[...path].js`) dispatching through `server/router.js` |
| Database | Supabase Postgres via Prisma |
| Payments | Paystack (server-side initialise, verify and webhook) |
| Receipts | `pdf-lib`, generated server-side on demand |
| WhatsApp | Meta WhatsApp Cloud API when configured, otherwise prefilled click-to-chat |
| Auth | Signed HttpOnly cookie for the admin dashboard (scrypt password hash) |

All backend code lives in `server/` (`handlers/` and `lib/`). Only
`api/[...path].js` is a deployed function, which keeps the project at **1 of the 12
serverless functions** allowed on Vercel's Hobby plan. Adding a new endpoint means
adding a handler in `server/handlers/` and one line in `server/router.js` — not a new
file under `api/`.

The existing pages, colours, typography, header/footer and card layouts were kept.
New pages (`/checkout`, `/order-confirmation`, `/admin`) reuse the same design tokens.

## 2. Environment variables

Copy `.env.example` to `.env.local` and fill in:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Supabase pooled connection (port 6543, `?pgbouncer=true&connection_limit=1`) |
| `DIRECT_URL` | Supabase direct connection (port 5432) used by Prisma migrations |
| `SUPABASE_URL` | Project URL, used for food image uploads |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only key for Storage uploads |
| `PAYSTACK_SECRET_KEY` | Paystack secret key (`sk_test_…` while testing) |
| `PAYSTACK_PUBLIC_KEY` | Paystack public key (`pk_test_…`) |
| `PUBLIC_SITE_URL` | Public origin, used for Paystack callback URLs |
| `WHATSAPP_RESTAURANT_NUMBER` | Restaurant number in international format, digits only |
| `WHATSAPP_PHONE_NUMBER_ID` | Cloud API phone number ID (optional) |
| `WHATSAPP_ACCESS_TOKEN` | Cloud API permanent token (optional) |
| `ADMIN_EMAIL` | Admin dashboard login email |
| `ADMIN_PASSWORD_HASH` | Output of `npm run hash-password -- "your-password"` |
| `SESSION_SECRET` | Long random string used to sign admin session cookies |

Never commit `.env.local`. Only `PAYSTACK_PUBLIC_KEY` and `SUPABASE_URL` are safe to expose,
and even those are kept server-side in this build.

## 3. Database setup

```bash
npm run db:push     # create tables from prisma/schema.prisma
npm run db:seed     # load the existing catalogue into Postgres
```

The seed reads the four catalogue JSON files in `src/data` so the menu shown on the
site matches the database exactly. Prices are stored as whole naira integers.

## 4. Paystack

1. Use **test mode** keys until acceptance testing is complete.
2. Set the webhook URL in the Paystack dashboard to
   `https://YOUR-DOMAIN/api/payments/webhook`.
3. The webhook verifies the `x-paystack-signature` HMAC-SHA512 header against the raw body.
4. Orders are only marked `PAID` after the server verifies the transaction:
   reference exists, status is `success`, currency is `NGN`, and the amount equals
   `order.total * 100` kobo.
5. Verification is idempotent: duplicate webhooks and page refreshes do not create
   duplicate paid orders or duplicate notifications.

## 5. WhatsApp notifications

- **Cloud API mode** activates automatically when `WHATSAPP_PHONE_NUMBER_ID`,
  `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_RESTAURANT_NUMBER` are all set. The order
  summary is sent as a text message and the provider message id is stored.
- **Click-to-chat fallback** is used when credentials are absent. The confirmation page
  shows a button that opens WhatsApp with the full order message prefilled; a person
  must press Send. The UI states this explicitly.
- Every attempt is recorded in the `Notification` table with mode, status and error.

## 6. Admin dashboard

- URL: `/admin`
- Login uses `ADMIN_EMAIL` + the password hashed in `ADMIN_PASSWORD_HASH`.
- Sessions last 8 hours, are HttpOnly, SameSite=Lax and `Secure` in production.
- Login attempts are rate limited in-memory (8 per 10 minutes per IP).
- Capabilities: view/filter orders, change status, open receipts, add/edit/remove meals,
  toggle availability, change prices, upload photos, set delivery fee and WhatsApp number.

## 7. Local development

```bash
npm install
npm run db:push && npm run db:seed
npm run dev:api     # API on http://localhost:8787
npm run dev         # Vite on http://localhost:5173 (proxies /api)
```

`npm run dev:api` loads `.env.local` via Node's `--env-file-if-exists` flag.

### Local verification scripts

| Command | What it proves |
| --- | --- |
| `node --env-file-if-exists=.env.local scripts/test-webhook.mjs` | A correctly signed Paystack webhook is accepted (200) and ignored for non-`charge.success` events |
| `ALLOW_SIMULATED_PAYMENT=true node --env-file-if-exists=.env.local scripts/simulate-payment.mjs <reference>` | Order → PAID, notification logged, second run reports `alreadyPaid` and skips the notification |
| `node --env-file-if-exists=.env.local scripts/check-amount-guard.mjs <reference>` | Wrong amount, wrong currency and non-success statuses are all rejected |

The simulation scripts never contact Paystack and refuse to run unless
`ALLOW_SIMULATED_PAYMENT=true` is set.

## 8. Deployment (Vercel)

- Build command: `npm run build`; output `dist`.
- `postinstall` runs `prisma generate`.
- Add every variable from section 2 to the Vercel project environment.
- `vercel.json` rewrites everything except `/api/*` to `index.html` so client routing works.
- Run `npm run db:push` and `npm run db:seed` once against the production database.

### Serverless function budget

Vercel's Hobby plan rejects a deployment that adds more than **12 serverless
functions**. The first deploy failed on exactly this (`17` functions). The backend is
therefore a single catch-all function, `api/[...path].js`, which routes to
`server/handlers/*` via `server/router.js`. Keep it that way: do not add new files
under `api/`.

### Security headers

`vercel.json` sets `X-Content-Type-Options`, `X-Frame-Options: DENY`,
`Referrer-Policy`, `Permissions-Policy`, HSTS and a CSP that allows Paystack checkout
plus the inline JSON-LD block in `index.html`.

## 9. Acceptance checklist

| # | Check | Status |
| --- | --- | --- |
| 1 | Existing site looks and behaves as before | pass — design tokens untouched, build passes |
| 2 | Catalogue browse + add to cart | pass — 18 products seeded, cart wired |
| 3 | Quantity changes, removal, totals | pass — server recalculates totals from DB prices |
| 4 | Delivery details collected and validated | pass — NG phone/email/address validation on both sides |
| 5 | Paystack redirect + payment | blocked — needs a completed payment on the hosted checkout |
| 6 | Server-side verification marks order paid | pass — verified via signed webhook + verify endpoint |
| 7 | Failed payments do not create paid orders | pass — wrong amount/currency/status all rejected |
| 8 | Receipt PDF matches order | pass — 2.1 KB PDF, `NGN` totals, payment reference |
| 9 | Restaurant notification contains correct details | pass — prefilled click-to-chat message with full order |
| 10 | Admin can view and process orders | pass — list, search, filter, status flow, receipt link |
| 11 | Duplicate webhooks do not duplicate orders | pass — second run reports `alreadyPaid`, notification skipped |
| 12 | Mobile, tablet and desktop layouts | not yet re-checked after the checkout/admin pages |

Item 5 needs one real payment. Because the configured key is a **live** Paystack
key, use a ₦100 test item or a refundable real order; the flow is identical.

## 10. Known limitations

- The original `/login` and `/account` screens are still presentation-only; customers
  check out as guests (name, phone, email, address). Wiring them to real customer
  accounts is a separate phase.
- Admin rate limiting is per serverless instance, not global.
- Image uploads require the `food-images` Storage bucket to exist and be public.
- Receipts are protected only by the unguessable order reference.
