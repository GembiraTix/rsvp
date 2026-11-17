# Architecture

GembiraTix is an event RSVP + paid ticketing app. All user-facing copy, dates (`id-ID`, Asia/Jakarta) and currency (IDR) are in Bahasa Indonesia.

This page explains the big picture. For conventions and commands, see the root `AGENTS.md`.

## Stack

- Nuxt 4 (SSR) with Nuxt UI v4 + Tailwind CSS v4
- Supabase: Postgres, Auth, Storage (single public bucket `event-banners`)
- Midtrans Snap for payments
- Resend for email (SMTP via Inbucket available for local dev)
- Deployed on Netlify at `gembiratix.my.id`

## Directory layout

Nuxt 4 layout with `app/` as srcDir; there is no root `pages/`.

| Directory              | Contents                                                                    |
| ---------------------- | --------------------------------------------------------------------------- |
| `app/`                 | Pages, components, composables, middleware, utils, generated Supabase types |
| `server/api/`          | Nitro route handlers (thin, see below)                                      |
| `server/services/`     | Business logic                                                              |
| `server/repositories/` | The only place that queries Supabase                                        |
| `server/domain/`       | Domain types, imported by the frontend                                      |
| `shared/`              | Code importable from both app and server                                    |
| `supabase/migrations/` | Schema, one new file per change (applied migrations are never edited)       |

## Request flow (strict layering)

**API handler → service → repository**

- Handlers (`server/api/**`) only validate input with zod, check `event.context.auth`, call a service, and return `{ success: true, data }`. No Supabase calls here.
- Services (`server/services/*.service.ts`) own business logic: ownership checks, role checks, re-pricing. Errors are thrown as `createError` with Indonesian messages.
- Repositories (`server/repositories/supabase-*.repository.ts`) are the only code that runs `client.from(...)`. They implement `repositories/interfaces.ts`.
- Each service gets a Nitro auto-imported factory in `server/utils/*-service.ts` (e.g. `useEventService(event)`) that wires `serverSupabaseClient` → repo → service.

The frontend follows the same discipline: pages access the API only through composables in `app/composables/` (`useFetch` for SSR reads, `$fetch` for mutations), always consuming the `{ success, data }` envelope.

## Auth and roles

- `@nuxtjs/supabase` runs with `redirect: false`. There are no automatic auth redirects; guarding is manual.
  - Pages use `definePageMeta({ middleware: 'auth' })`.
  - API requests pass through `server/middleware/auth.ts`, which populates `event.context.auth = { user, role }`. Handlers enforce 401/403 themselves.
- Roles live on `users.role`: `user` | `admin` | `super_admin`, injected into the JWT by the `custom_access_token_hook` DB function. This function must stay enabled in the Supabase dashboard.
- RLS helper: `public.is_admin()`.
- `serverSupabaseServiceRole` is reserved for admin user management (`auth.admin.*` in `server/api/admin/**`); everything else uses the user-context client.

## Database

- RLS is enabled on every table; every new table ships with policies in its migration.
- Tables: `events`, `users`, `rsvps`, `confirmation_emails`, `ticket_types`, `orders`, `order_items`, `tickets`, plus `event_payment_settings` and `payment_events`.
- No RPC or views; plain table queries only.
- After any schema change, regenerate types: `pnpm supabase gen types typescript --local > app/types/database.types.ts`. Never hand-edit them.

## Payments flow (Midtrans Snap)

1. `/e/[slug]/tickets` → cart stored in the `?cart=` URL query param (JSON) via `useTicketCart`
2. `/e/[slug]/checkout` → `POST /api/checkout/create`
3. Midtrans Snap redirect
4. Two independent callbacks, both must work:
   - `GET /api/checkout/finish` (session redirect callback)
   - `POST /api/webhooks/midtrans` (SHA512-verified, idempotent, issues tickets on settlement)
5. `/checkout/finish` page

Status mapping lives in `mapMidtransStatusToOrder` in `server/services/order.service.ts`.

Ticket ordering is gated by the global `NUXT_PUBLIC_PAYMENTS_ENABLED` flag (default off).

## Environments

| Environment | Where                              | Supabase                        | Midtrans                 | Notes                                                                                                  |
| ----------- | ---------------------------------- | ------------------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| Local dev   | `pnpm dev --dotenv .env.local`     | Local stack (ports 54321/54322) | Sandbox                  | `.env` holds prod keys, never use it for dev                                                           |
| Staging     | Netlify branch deploy of `develop` | Production (TODO: confirm)      | TODO: confirm which keys | Free branch deploy                                                                                     |
| Production  | Netlify deploy of `main`           | Production                      | Production               | Deployed by merging `develop` → `main`, see [production deploy runbook](runbooks/production-deploy.md) |
