# Runbook: preview deploy for payment testing

Purpose: test the full payment flow against the real (production) Supabase database on a Netlify branch deploy, before releasing to production.

## When

Before merging a payments-related feature to `main`.

## Prerequisites

- Netlify site with branch deploys enabled (TODO: note which site, link it)
- Supabase production project keys (URL, anon key, secret key)
- Midtrans keys for the environment under test
- Admin access to the Midtrans dashboard to configure the webhook URL

## Environment variables

Set on the Netlify branch deploy context:

| Variable                                 | Value for payment testing                                                      | Notes                                                                                     |
| ---------------------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------- |
| `NUXT_PUBLIC_SUPABASE_URL`               | Production project URL                                                         | Real data, be careful                                                                     |
| `NUXT_PUBLIC_SUPABASE_KEY`               | Production anon key                                                            |                                                                                           |
| `NUXT_SUPABASE_SECRET_KEY`               | Production secret key                                                          | Server-side only                                                                          |
| `NUXT_PUBLIC_PAYMENTS_ENABLED`           | `true`                                                                         | Gates all ticket ordering                                                                 |
| `MIDTRANS_SERVER_KEY`                    | TODO: sandbox or production?                                                   | Sandbox keys keep money fake but the webhook verification must match the same environment |
| `MIDTRANS_CLIENT_KEY`                    | TODO: same environment as above                                                |                                                                                           |
| `MIDTRANS_IS_PRODUCTION`                 | `true` only if using production Midtrans                                       | Must match the keys above                                                                 |
| `NUXT_PUBLIC_APP_URL`                    | The preview deploy URL                                                         | Used to build callback URLs                                                               |
| `NUXT_RESEND_API_KEY`, `NUXT_EMAIL_FROM` | Production values, or leave off if you do not want real emails from a test run |                                                                                           |

Never put secret values in this file or in git. Values live in the Netlify dashboard only.

## Steps

1. TODO: exact Netlify steps to enable/update the branch deploy and its env vars (which context: branch, deploy preview, all?).
2. TODO: Midtrans dashboard, set the payment notification webhook URL to `<preview-url>/api/webhooks/midtrans` (confirm the exact setting name and whether Snap finish/redirect URLs need updating too).
3. Deploy `develop` (or the feature branch if Netlify deploys per-branch) and wait for the deploy to finish.
4. Trigger a real order end to end: event → tickets → cart → checkout → pay in the Midtrans Snap window.

## Verification

- TODO: test card numbers for Midtrans sandbox.
- Order reaches the settled status and tickets appear (check the event's attendee/ticket views as admin).
- Webhook handled exactly once: `payment_events` shows one event, no duplicate tickets.

## Rollback

- Set `NUXT_PUBLIC_PAYMENTS_ENABLED` back to `false` and redeploy, or deactivate the branch deploy.

## Warnings

- This runs against the production database. Test orders, RSVPs and tickets created here are real rows. TODO: decide and document the cleanup procedure (delete test orders/tickets manually via admin or SQL).
