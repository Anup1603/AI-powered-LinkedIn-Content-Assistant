# Backend

NestJS backend for the LinkedIn AI Content Platform.

## Stack

- NestJS
- Prisma
- PostgreSQL
- Swagger/OpenAPI
- Gemini API for Phase 1 AI generation

## Local Setup

Start PostgreSQL from the project root:

```bash
docker compose up -d postgres
```

Install backend dependencies:

```bash
npm install
```

Generate Prisma client and sync schema:

```bash
npm run prisma:generate
npm run prisma:push
npm run prisma:seed
```

Run the backend:

```bash
npm run dev
```

## URLs

- API base: `http://localhost:5000/api`
- Swagger docs: `http://localhost:5000/docs`
- Health check: `http://localhost:5000/api/health`

## Implemented Modules

- `auth`: Phase 1 owner login placeholder
- `brand-profile`: personal brand profile
- `knowledge`: pasted/source text and chunking
- `ai`: Gemini post generation, rewriting, topic suggestions
- `content`: drafts, versions, scheduling, archive, manual publish marker
- `calendar`: scheduled post grouping
- `visual-assets`: template metadata placeholders
- `linkedin`: Phase 1 disabled/manual fallback responses
- `analytics`: manual metrics and summary
- `common`: Prisma and owner helpers

## Phase 1 Notes

LinkedIn API publishing is intentionally disabled. Use the manual copy/publish flow, then mark posts as manually published.
