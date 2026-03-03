# Idea Jar

Idea Jar is a collaborative decision + planning app for couples/friends with a provider-agnostic Assistant feature.

## Stack

- Next.js (App Router) on Vercel
- PostgreSQL
- Clerk auth
- Drizzle ORM/migrations
- OpenAI provider via internal `LLMClient` abstraction
- Vercel Blob photo storage

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy env template and fill values:

   ```bash
   cp .env.example .env.local
   ```

3. Start Postgres:

   ```bash
   docker compose up -d
   ```

4. Run migrations:

   ```bash
   npm run db:migrate
   ```

5. Start app:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` - run app locally
- `npm run lint` - eslint
- `npm run typecheck` - TypeScript checks
- `npm run test` - integration/smoke tests
- `npm run db:generate` - generate Drizzle migration
- `npm run db:migrate` - apply migrations
- `npm run db:seed` - run seed script

## Docs

- `docs/ADR-001-stack-and-tools.md`
- `docs/MVP_SPEC.md`
- `docs/NON_TECH_SETUP.md` (step-by-step guide for non-technical setup)
