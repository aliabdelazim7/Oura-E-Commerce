# Oura - Perfumes

A minimal, static Next.js (13) + React (18) e-commerce demo selling 4 perfumes. Includes a cart, checkout form modal, and local persistence via localStorage.

## Features

- Static product catalog (4 items) with id, name, price (EGP), image path, and stock.
- Product grid with "Available" stock and prevention of adding beyond stock.
- Cart: add/remove, adjust quantity, subtotal and total.
- Checkout modal form (name, phone, address).
- Simple order submission with success message.
- On successful order, local demo stock is reduced and the cart is cleared.
- State persists to `localStorage` under key `oura-state`.

## Getting Started

1. Install Node.js 18+.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Open http://localhost:3000

## Order Process

1. Customer adds products to cart
2. Customer clicks checkout and fills in their details (name, phone, address)
3. Customer clicks "Confirm Order"
4. System shows "Order Submitted" message
5. Cart is cleared and stock is updated locally

**Note:** This is a demo version. Orders are processed locally and no actual notifications are sent.

## Production-minded notes (future improvements)

- Database-backed stock and orders: move stock from client localStorage to a server DB (e.g., Postgres) and decrement atomically on order creation.
- Payment gateway: integrate Stripe Checkout/Payment Intents for secure payments and reconciliation.
- Race conditions: enforce server-side validation and atomic updates (e.g., SQL transactions or row-level locks) so multiple buyers cannot oversell stock.
- Authentication: optional account system for order history and saved addresses.
- Validation: use a schema validator (Zod/Yup) on both client and server; validate price/stock on server, do not trust client totals.
- Logging/observability: add structured logs, request IDs, metrics, and error reporting (Sentry).
- Email: switch to a dedicated email provider (SendGrid, Mailgun) with templates and DKIM/SPF setup.
- Security: input sanitization, rate limiting, CSRF protection, and HTTPS everywhere.
- Accessibility/UI: improve keyboard navigation, add focus traps in modals, aria-labels and roles.

## Assets

- Image placeholders are stored in `public/images/*.jpg` and are plain text placeholders for the demo. Replace with real JPGs for production.

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Build for production
- `npm run start` — Start production server (after build)
