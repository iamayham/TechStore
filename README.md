# TechStore

A modern full-stack e-commerce platform built with Next.js 15, Tailwind CSS, Prisma, and MySQL.

## Quick Start (How to Run)

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="mysql://user:password@localhost:3306/techstore"
JWT_SECRET="your-super-secret-jwt-key"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Start the Database (MySQL)
Make sure **Docker Desktop** is open and running, then start the MySQL container:
```bash
npm run db:up
```
If you are running the project for the first time, initialize the database tables and load the sample products:
```bash
npm run db:setup
```

### 4. Run the Development Server
```bash
npm run dev
```
Open **[http://localhost:3000](http://localhost:3000)** in your web browser.

---

## Demo Accounts

| Role  | Email                 | Password  |
|-------|-----------------------|-----------|
| Admin | admin@techstore.com   | admin123  |
| User  | user@techstore.com    | user123   |

## Useful Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the Next.js development server |
| `npm run db:up` | Spin up the MySQL Docker container |
| `npm run db:setup` | Create tables and seed sample data |
| `npm run db:studio` | Open Prisma Studio database viewer |
