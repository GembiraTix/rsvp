# Business rules

Rules the code enforces that a reviewer cannot verify from a diff alone. When a rule changes, update this file in the same PR.

## Money

- Currency is IDR, stored as whole rupiah. Never suffix money columns `_cents`; there is no cent math anywhere.
- All amounts are formatted for display with `formatRupiah`.

## Admin fee

- One global admin fee, configured via runtime config (TODO: name the env var and where it is surfaced in the admin UI).
- Each event can override it with `admin_fee_fixed`. `null` means inherit the global fee.
- Percent-based fees were considered and dropped; only fixed amounts exist.

## Pricing

- Order lines are always re-priced server-side from DB ticket types in `POST /api/checkout/create`. Client-supplied prices are never trusted.

## Ticket lifecycle

- Tickets are issued only on payment settlement, via the Midtrans webhook.
- The webhook is idempotent; replaying the same event must not double-issue tickets.
- Midtrans order status mapping is centralized in `mapMidtransStatusToOrder` (`server/services/order.service.ts`). Do not map statuses elsewhere.

## Feature gating

- `NUXT_PUBLIC_PAYMENTS_ENABLED` (default off) gates all ticket ordering. Payments stay off in production until Midtrans is fully ready.

## Data integrity

- Every table has RLS enabled; a migration that creates a table without policies is wrong.
- No client price, role, or ownership assumption is ever trusted server-side; checks live in services.

## Localization

- All user-visible strings, errors, dates (`id-ID`, Asia/Jakarta) and currency are in Bahasa Indonesia.

## TODO

- RSVP constraints (one per user per event? email confirmation flow?)
- Ticket type limits (quantity, sale windows)
- Order expiry / pending payment handling
