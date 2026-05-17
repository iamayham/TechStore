# TechStore

A modern full-stack ecommerce platform for tech products and gadgets, built with Next.js 15, Tailwind CSS, Prisma, and MySQL.

## Features

- **Storefront**: Home, products, product details, categories, cart, checkout, login/register, user profile
- **Admin Dashboard**: Product CRUD, category management, orders, users, analytics
- **Auth**: JWT-based secure authentication with HTTP-only cookies
- **UI**: Blue/purple gradient theme, dark mode, responsive mobile-first design, animations, toasts, skeletons

## Tech Stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS v4
- Prisma ORM + MySQL
- JWT (jose) + bcrypt
- Framer Motion, Zustand, React Hot Toast

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

```env
DATABASE_URL="mysql://user:password@localhost:3306/techstore"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Start MySQL

**Option A — Docker (recommended)**

```bash
npm run db:up
```

Wait ~15 seconds for MySQL to be ready, then:

```bash
npm run db:setup
```

**Option B — Homebrew MySQL**

```bash
brew services start mysql
# Update DATABASE_URL in .env with your MySQL user/password
npm run db:setup
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts

| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| Admin | admin@techstore.com   | admin123  |
| User  | user@techstore.com    | user123   |

## Project Structure

```
src/
├── app/           # Pages & API routes
├── components/    # Reusable UI components
├── hooks/         # Custom React hooks
├── lib/           # Utilities, auth, prisma
├── store/         # Zustand stores (cart, theme)
└── types/         # TypeScript types
```

## Scripts

| Command           | Description              |
|-------------------|--------------------------|
| `npm run dev`     | Start dev server         |
| `npm run build`   | Production build         |
| `npm run db:push` | Push schema to MySQL     |
| `npm run db:seed` | Seed sample data         |
| `npm run db:studio` | Open Prisma Studio   |
