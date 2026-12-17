# TechStore

TechStore is a full-stack electronics storefront built as a portfolio project. Browse the catalog, open a product page, build a cart, and explore how the store is managed. The catalog and orders are sample data; nothing is charged or shipped.

## Try the demo

Open the [Vercel demo](https://techstore.ayhamdev.com), then choose a role on the home page or the sign-in page:

- **Try as shopper:** browse the catalog and try the cart, demo checkout, and order history.
- **Try as admin:** view the dashboard, catalog, and sample orders. The admin demo cannot save changes and sees only demo customers and orders.

## Screenshots

![TechStore storefront on desktop and phone](docs/screenshots/desktop-and-mobile.webp)

[Desktop storefront](docs/screenshots/home-desktop-editorial.webp) · [Mobile storefront](docs/screenshots/home-mobile-editorial.webp) · [Dark theme](docs/screenshots/home-dark-editorial.webp) · [Product detail](docs/screenshots/product-desktop-editorial.webp) · [Read-only admin dashboard](docs/screenshots/admin-desktop-editorial.webp)

## Features

- Searchable catalog with categories, filters, product details, and a wishlist.
- Cart, simulated checkout, and order history.
- Admin dashboard for products, categories, and orders, with a separate read-only demo role.
- Responsive layout, light and dark themes, and display currency selection.
- Email-code sign-in via Brevo when configured.

## Tech stack

Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS 4, Zustand, Prisma 6, and MySQL. Demo sessions use a JWT in an HTTP-only cookie. The hosted demo uses Vercel and an isolated MySQL-compatible TiDB database.

## Run locally

Use Node.js 22 and an empty local MySQL database. Docker Compose can start the included database.

```bash
npm ci
cp .env.example .env
npm run db:up
# Set DATABASE_URL and JWT_SECRET in .env before running db:setup.
npm run db:setup
npm run dev
```

Open [localhost:3000](http://localhost:3000).

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Connection string for the local MySQL database. |
| `JWT_SECRET` | A strong, randomly generated string for session signing. |
| `NEXT_PUBLIC_APP_URL` | The app URL, e.g. `http://localhost:3000` locally. |
| `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME` | Optional; required only for real email sign-in codes. |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | Optional; creates a non-demo admin during initial seeding. |

No fixed admin password is seeded. Do not commit `.env` or reuse demo settings with real customer data.

[Image credits](public/image-credits.txt).

Built by [Ayham Kalsam](https://ayhamdev.com).
