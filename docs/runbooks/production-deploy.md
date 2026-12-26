# Runbook: production deploy

Purpose: release `develop` to `gembiratix.my.id`.

## When

A set of merged work on `develop` is verified and ready to ship.

## Prerequisites

- `pnpm lint` and `pnpm typecheck` pass on `develop` (this is what CI runs)
- Any pending Supabase migrations are pushed to the remote database and types are regenerated BEFORE the deploy (schema must never be ahead-of or behind-the code in a way a migration misses)
- Changes are verified on the staging branch deploy, see [preview deploy runbook](preview-deploy.md)

## Steps

1. Create a PR from `develop` → `main`, review and merge it.
2. Netlify deploys `main` to `gembiratix.my.id` automatically.
3. Push any migrations that ship with this release to the remote: `pnpm supabase db push` (TODO: confirm the exact order: migration push before or after the Netlify deploy completes, and how to handle a deploy that needs both).

## Environment

Production context variables in Netlify (values live in the dashboard, not here):

- Supabase production keys
- `MIDTRANS_IS_PRODUCTION=true` with production Midtrans keys (once payments go live)
- `NUXT_PUBLIC_PAYMENTS_ENABLED` = `true` only when Midtrans is ready (TODO: flip-on moment)
- `NUXT_PUBLIC_APP_URL=https://gembiratix.my.id`

## Verification

- Open the site, run through one event view and login.
- If payments are enabled: one small real order end to end, webhook fires, ticket issued.

## Rollback

- Netlify: Deploys → pick the previous `main` deploy → "Publish deploy" (TODO: confirm the exact menu path).

## Cost note

- Each release merge is billed as a Netlify build credit (TODO: confirm the number and where it shows up).
