# LinkedIn AI Content Platform

Personal-first AI-powered content creation, scheduling, and publishing platform for LinkedIn.

The initial version is designed for one user: the founder/operator of this project. The architecture and documents are intentionally written so the product can later expand to professionals, creators, founders, recruiters, marketers, and businesses.

## Project Structure

```text
LinkedIn Tool/
  docker-compose.yml
  .docker/
    .gitignore
    .env.example
  docs/
    README.md
    product/
      01-product-requirements.md
      02-roadmap.md
    architecture/
      03-architecture.md
    engineering/
      04-technical-spec.md
      05-data-model-prisma.md
      06-api-spec.md
    integrations/
      07-ai-strategy-and-costs.md
      08-linkedin-integration.md
    design/
      09-ux-design-and-mockups.md
    delivery/
      10-implementation-plan.md
    quality/
      11-security-privacy-compliance.md
      12-testing-strategy.md
  backend/
    README.md
    .gitignore
    .env.example
    src/
    prisma/
    test/
  frontend/
    README.md
    .gitignore
    .env.example
    app/
    components/
    lib/
    hooks/
```

## Local Database

Docker Compose is configured for a local PostgreSQL database only. The container uses PostgreSQL's default `5432` port internally and maps it to `localhost:5433` on the host because `5432` was already occupied on this machine.

Create your local Docker database env file from the example:

```bash
copy .docker\.env.example .docker\.env
```

Then update `.docker/.env` with your local database values. The real `.env` file is ignored by `.docker/.gitignore`.

```bash
docker compose up -d postgres
docker compose ps postgres
docker compose down
```

Use this connection string when backend code is added later:

```text
postgresql://<POSTGRES_USER>:<POSTGRES_PASSWORD>@localhost:5433/<POSTGRES_DB>?schema=public
```

## Target Stack

- Backend: NestJS, Prisma, PostgreSQL
- Frontend: Next.js, shadcn/ui, Axios, Tailwind CSS
- AI: Provider abstraction with Gemini-first low-cost path, OpenAI/Claude optional
- LinkedIn: Official OAuth/API integration where approved, manual fallback for MVP

## MVP Goal

The first milestone is simple:

> Generate, edit, schedule, and publish one high-quality LinkedIn post from a personal knowledge base in under five minutes.

Start with the documents in [docs/README.md](docs/README.md).
