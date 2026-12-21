# Urban Wholesale

An original, responsive B2B apparel storefront built with Next.js App Router, TypeScript, Tailwind CSS, MongoDB/Mongoose, Auth.js, Cloudinary, Zod, React Hook Form, Zustand, Sonner and Lucide. The temporary Urban Wholesale brand and all 40 products are clearly identified as demo data; they are not verified offers or real business information.

The reference site was reviewed for its wholesale-first catalogue, set-based ordering, minimum quantities, pricing and enquiry workflow. This project uses its own layout, copy, demo products and licensed Unsplash demo image URLs; it does not reuse the reference site's branding, code or product photographs.

## What is implemented

- Responsive homepage with an accessible autoplay hero carousel, category cards, featured styles and wholesale ordering steps.
- Forty unique generated demo products across five base categories, plus full-sleeve, oversized and new-arrival catalogue views.
- Server-rendered product/category pages, product metadata, search, price/fabric/size/colour/sleeve/MOQ/availability filters, sorting, URL filter state, grid/list mode and load more.
- Product galleries, set quantity calculations, indicative per-piece/per-set pricing, related styles, persistent guest cart and wishlist, quick-view modal and mobile cart/navigation bars.
- Validated quotation form; accepted submissions are stored as pending MongoDB enquiries before the customer is offered a WhatsApp link. Opening WhatsApp is not recorded as an order or sent confirmation.
- Mongoose schemas for users, categories, collections, products, customers, enquiries, orders, banners, testimonials and business settings.
- Auth.js administrator sign-in using an environment-provided email and bcrypt password hash; protected admin pages/APIs; live MongoDB dashboard counts, product/category CRUD endpoints and UI, enquiry status management, business settings, CSV exports and validated Cloudinary image upload endpoint.
- Dynamic metadata, product metadata, sitemap, robots rules, semantic page structure, reduced-motion support and editable draft policy pages.
- Unit tests covering wholesale calculation edge cases and WhatsApp message/URL generation.

## Requirements

- Node.js 22.18+ (Node 24 recommended) and npm.
- MongoDB connection for submitting enquiries and using admin management.
- Optional Cloudinary account for the protected upload API.
- A real, verified business WhatsApp number and approved business details before production launch.

## Install and run

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_SITE_URL` to the canonical deployment URL. Add a MongoDB URI to enable database-backed enquiries and administration. Keep `.env.local` private; it is ignored by git.

## Administrator setup

1. Run `node scripts/hash-admin-password.mjs` in a local interactive terminal and enter a strong administrator password; input is not echoed.
2. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH` and a long random `AUTH_SECRET` in `.env.local`.
3. Configure `MONGODB_URI`, start the app, and visit `/admin/login`.
4. Seed the clearly marked sample catalogue only in a development database with `npm run seed`.
5. Create or edit real categories, products and business settings in the admin area before enabling wholesale enquiries.

`AUTH_SECRET` can be generated with `openssl rand -base64 32`. The admin login has no default account/password. The single configured administrator is authorized by email; the `User` model is available for future multi-user/RBAC integration. Login and upload/enquiry limits are process-local safeguards; use a trusted proxy and distributed rate-limit service for multi-instance production.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical website URL, metadata base and sitemap host |
| `MONGODB_URI` | Server-side MongoDB connection |
| `AUTH_SECRET` | Auth.js session signing/encryption secret |
| `ADMIN_EMAIL` | The single administrator login identity |
| `ADMIN_PASSWORD_HASH` | bcrypt hash for the admin password; never store the plain password |
| `CLOUDINARY_CLOUD_NAME` | Server-side Cloudinary account name |
| `CLOUDINARY_API_KEY` | Server-side Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Server-side Cloudinary secret |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Fallback public number; admin business settings take precedence |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | Fallback public contact email; admin business settings take precedence |
| `NEXT_PUBLIC_BUSINESS_PHONE` | Fallback public contact phone; admin business settings take precedence |
| `NEXT_PUBLIC_BUSINESS_ADDRESS` | Fallback public business address; admin business settings take precedence |

## Database seeding

Use a disposable development database. The seed script upserts 40 demo products and five demo categories, all with `isDemo: true`; it does not overwrite unrelated records.

```bash
npm run seed
```

## Validation

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

## Deployment

Deploy to a Node.js host that supports Next.js App Router and server route handlers. Provision MongoDB, Auth.js secrets and optional Cloudinary credentials in the host's secret manager. Set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_WHATSAPP_NUMBER` before build where appropriate, then deploy with `npm run build` and `npm start` (or the platform's Next.js adapter).

Before going live:

- Replace all demo catalogue data/images with business-owned or licensed assets and verified stock, articles, prices, sizes, colours and MOQs.
- Complete `/admin/settings` with approved business contact information, WhatsApp number, GST, delivery/payment details and only verified trust claims.
- Replace every policy draft with terms reviewed for the operating business; confirm consent, privacy, retention and deletion processes.
- Configure MongoDB backups, indexes, monitoring, production logging and a distributed rate limiter at the edge/API gateway. The current rate limiter is process-local and intended as a development safeguard, not a multi-instance production control.
- Configure Cloudinary upload permissions and operational image cleanup; deleting a product does not currently delete its Cloudinary assets.
- Complete production security review, accessibility review and real-device responsive testing. No payment gateway or fake payment confirmation is implemented.

## Current limitations

- The storefront catalogue is a static demo source until a public database-backed catalogue service is wired to it; admin products are managed in MongoDB independently.
- Admin product tools support create, price/stock/visibility updates, duplicate, delete and CSV export. CSV import, full media-library workflows, order conversion/status-history UI, customer management, banner/collection/testimonial CRUD, charts and multi-user role management remain to be built.
- Dashboard totals are real MongoDB counts when connected. Revenue is based on persisted order records; no order creation/checkout/payment flow is implemented.
- Product/category pages use demo records and should be replaced with real content before search indexing. Testimonials, business claims and legal terms are intentionally not fabricated.
- Lighthouse scores and physical-device breakpoints have not been independently measured in this environment.
