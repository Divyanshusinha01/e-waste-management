# EcoCycle — E-Waste Management System

Full-stack DBMS project for tracking e-waste from customer request through collection, recycling, and disposal.

## Stack

- **Next.js** (App Router) + TypeScript + Tailwind CSS
- **Prisma** + **PostgreSQL** (Neon in production, Docker Postgres locally)
- **Vercel** for web hosting
- **Zod** validation, Vitest tests

## Nine relational tables

`CUSTOMER`, `COLLECTION_CENTER`, `COLLECTOR`, `WASTE_CATEGORY`, `COLLECTION_REQUEST`, `REQUEST_ITEM`, `RECYCLING_FACILITY`, `RECYCLING_RECORD`, `DISPOSAL_RECORD`

Relationships include 1:M, M:N via `REQUEST_ITEM`, and 1:0..1 via unique `DISPOSAL_RECORD.record_id`.

## Local setup

### 1. Install dependencies

```bash
npm install
```

### 2. Start PostgreSQL

```bash
docker compose up -d
```

### 3. Configure environment

Copy `.env.example` to `.env` (a local Docker default is already documented there):

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ewaste?schema=public"
DIRECT_URL="postgresql://postgres:postgres@localhost:5432/ewaste?schema=public"
ADMIN_PASSWORD="changeme"
SITE_GATE_SECRET="local-dev-secret"
```

### 4. Migrate and seed

```bash
npx prisma migrate deploy
npm run db:seed
```

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and sign in with `ADMIN_PASSWORD`.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Start Next.js |
| `npm run build` | Generate Prisma client, migrate, build |
| `npm run db:seed` | Seed realistic demo data |
| `npm test` | Run Vitest unit + integration tests |

## Deploy (Vercel + Neon)

Local Docker Postgres is for development. Production must use Neon (or another hosted Postgres).

1. Create a project at [https://console.neon.tech](https://console.neon.tech) and copy:
   - **Pooled** connection string → `DATABASE_URL`
   - **Direct** connection string → `DIRECT_URL`
2. Push this repo to GitHub (`git push origin main`).
3. In [Vercel](https://vercel.com): **Add New Project** → import `e-waste-management`.
4. Set environment variables (Production + Preview):
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `ADMIN_PASSWORD`
   - `SITE_GATE_SECRET`
5. Deploy. `vercel.json` / `npm run build` runs `prisma generate && prisma migrate deploy && next build`.
6. Seed production once from your machine:

```bash
$env:DATABASE_URL="neon-pooled-url"
$env:DIRECT_URL="neon-direct-url"
npm run db:seed
```

7. Open the `*.vercel.app` URL and sign in with `ADMIN_PASSWORD`.

Vercel CLI is available on this machine (`divsinhaofficial-9815` / team `divyanshu-fa87`). After Neon env vars exist:

```bash
npx vercel --prod --yes
```

## Features

- Customer, center, collector, category, and facility CRUD
- Collection request creation with multiple waste items
- Center/collector assignment with consistency checks
- Recycling and disposal records (unique disposal per recycling record)
- Live dashboard aggregates
- SQL reports using joins, `GROUP BY`, `HAVING`, and subqueries
- Password-gated public demo access
