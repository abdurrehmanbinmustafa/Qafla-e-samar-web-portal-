# Qafla e Samar Portal

Permanent web portal for **Qafla-e-Samar (PVT) Ltd** (Rawalpindi Cantt) —
Umrah packages, Hajj guidance, Makkah & Madinah hotels, group flight
tickets, visa services, a B2B partner desk and a PIN-gated admin panel.
Pushed as-is for client review on 26 December 2026.

## What is inside

| Path | Contents |
| --- | --- |
| `client/src/App.tsx` | Full portal UI: Home, Umrah, Hajj, Hotels, Tickets, About, Contact, Become a Partner, Track request, Admin |
| `client/src/theme.css` | Violet/gold theme, animations (all respect `prefers-reduced-motion`), responsive/mobile layout |
| `client/index.html` | Page title, SEO/Open Graph meta |
| `server/src/actions.ts` | All backend actions: public catalog, booking requests + tracking, partner requests, contact messages, partner (B2B) catalog, admin CRUD and status queues |
| `server/src/catalog-seed.ts` | Real catalog data: 54 packages, 131 hotels, 38 group flights (insert-missing only; never overwrites admin edits) |
| `server/src/schema.ts` | Database schema (packages, hotels, tickets, bookings, partner requests, contact messages, settings) |
| `drizzle/` | SQL migrations |
| `space.json`, `package.json` | Muse Space configuration and dependencies |

## Security notes

- Public pages only ever receive customer (B2C) prices. Partner (B2B) rates
  are returned only to an approved partner who signs in with their phone
  number plus the secret access code set by admin.
- Admin is PIN-gated on the server (hashed PIN, lockout after repeated
  wrong attempts). **No PIN, PIN hash, database file (`app.db`) or secret
  is included in this repository.**
- Booking, partner and contact submissions are saved with reference codes
  (e.g. `QS-XXXXXX`) and can be tracked by reference + phone number.

## Running it

This is a Muse Space (TypeScript) — it runs on the Muse runtime, which
provides `@hatch/space-sdk`, the database and the action hosting. The
`@hatch/space-sdk` dependency in `package.json` points at the Muse
runtime, so a plain `npm install` outside Muse will not resolve it.
The code is shared here for review as-is.

## Images

The portal's 16 compressed photos/logo (`client/src/assets/*.webp`,
`iata-logo.png`, `logo.jpg` — Makkah/Madinah, flights, hotel, visa and
pilgrims imagery, about 1.6 MB total) are binary files and could not be
included in this text snapshot push. They are referenced from
`client/src/App.tsx` and live with the running portal; they can be added
to this folder with a normal git push if a standalone copy is needed.
