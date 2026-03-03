# ADR-001: Stack and Tooling Decisions

## Status
Accepted

## Context
Idea Jar is being rebuilt from scratch with one cohesive backend architecture for local development and Vercel deployment. The product includes collaborative planning flows and an Assistant feature that needs provider-agnostic LLM support.

## Decisions

### Core stack
- Framework: Next.js (App Router)
- Hosting: Vercel
- Database: PostgreSQL
- Auth: Clerk

### ORM and migrations
- Chosen: Drizzle ORM + drizzle-kit migrations
- Why:
  - Better serverless profile for Vercel (lean runtime and SQL-first control)
  - Schema and types stay in TypeScript
  - Straightforward migration workflow via generated SQL files
- Rejected for MVP:
  - Prisma: excellent tooling and DX, but heavier runtime characteristics for serverless functions compared to Drizzle.

### Photo storage
- Chosen: Vercel Blob via a storage abstraction (`PhotoStorage`)
- Why:
  - Fastest integration path on Vercel
  - Real upload + retrieval flow for MVP memories
  - Easy to replace later through abstraction layer
- Rejected for MVP:
  - S3 / R2 directly: valid options, but require additional account and IAM setup that slows initial delivery.

### Assistant provider strategy
- Provider-agnostic interface required by design:
  - `LLMClient` abstraction
  - Provider registry by name
  - Per-user provider/model settings in DB
- MVP ships with OpenAI implementation only.

## Consequences
- Backend remains cohesive without Supabase coupling.
- Provider and storage implementations are swappable without changing UI contracts.
- Team will write SQL-aware Drizzle logic rather than using a higher-level ORM abstraction.
