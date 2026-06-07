# System Architecture

## Architecture Goals

- Personal-use first, SaaS-ready later.
- Keep the first version simple and low-cost.
- Use official LinkedIn APIs only.
- Keep AI provider replaceable.
- Keep generated content auditable and editable before publishing.

## High-Level Context

```mermaid
flowchart LR
  User["User"] --> Web["Next.js Frontend"]
  Web --> API["NestJS Backend"]
  API --> DB["PostgreSQL"]
  API --> AI["AI Providers"]
  API --> LI["LinkedIn API"]
  API --> Storage["File/Object Storage"]
  API --> Jobs["Scheduler/Worker"]
```

## Container Architecture

```mermaid
flowchart TB
  subgraph Frontend["frontend/ Next.js"]
    Dashboard["Dashboard"]
    Editor["Post Editor"]
    Calendar["Content Calendar"]
    KnowledgeUI["Knowledge Base UI"]
    Settings["Settings"]
  end

  subgraph Backend["backend/ NestJS"]
    AuthModule["Auth Module"]
    ContentModule["Content Module"]
    AIModule["AI Module"]
    KnowledgeModule["Knowledge Module"]
    LinkedInModule["LinkedIn Module"]
    SchedulerModule["Scheduler Module"]
    AnalyticsModule["Analytics Module"]
  end

  subgraph Data["Data Layer"]
    Postgres["PostgreSQL"]
    Prisma["Prisma ORM"]
    VectorStore["pgvector or local vector store"]
    FileStore["Local/S3-compatible storage"]
  end

  Frontend --> Backend
  Backend --> Prisma
  Prisma --> Postgres
  KnowledgeModule --> VectorStore
  KnowledgeModule --> FileStore
  AIModule --> AIProvider["Gemini/OpenAI/Claude/Ollama"]
  LinkedInModule --> LinkedIn["LinkedIn OAuth/API"]
```

## Backend Modules

### Auth Module

MVP can use single-user auth or local admin login. Future SaaS should add full user accounts, sessions, organizations, roles, and billing.

### Content Module

Owns posts, drafts, variations, content types, statuses, and metadata.

### AI Module

Owns provider selection, prompt templates, generation requests, rewrite actions, usage tracking, and guardrails.

### Knowledge Module

Owns uploaded documents, extracted text, chunking, embeddings, retrieval, and personal brand data.

### LinkedIn Module

Owns OAuth, access tokens, token refresh where supported, publish requests, publish status, and API error handling.

### Scheduler Module

Owns scheduled jobs for future publishing. MVP may run this as a simple local worker. Production should use durable queues.

### Analytics Module

MVP supports manual metrics. Future version integrates LinkedIn analytics if permissions allow.

## Frontend Areas

- Dashboard: recent drafts, scheduled posts, quick generate.
- Generate: prompt input, post type, tone, audience, CTA, variation count.
- Editor: rich text editor, AI actions, version history.
- Calendar: draft/scheduled/published views.
- Knowledge Base: profile, brand voice, uploads, sources.
- Visual Studio: quote cards, banners, brand kit.
- Settings: AI provider, LinkedIn connection, brand preferences.

## Data Flow: AI Draft Generation

```mermaid
sequenceDiagram
  participant U as User
  participant FE as Frontend
  participant BE as Backend
  participant KB as Knowledge Retrieval
  participant AI as AI Provider
  participant DB as PostgreSQL

  U->>FE: Enters idea/topic
  FE->>BE: POST /ai/generate
  BE->>KB: Retrieve relevant context
  KB-->>BE: Context snippets
  BE->>AI: Prompt + context + format + tone
  AI-->>BE: Draft variations
  BE->>DB: Save generation result
  BE-->>FE: Return variations
  FE-->>U: Show editable drafts
```

## Data Flow: Scheduled Publishing

```mermaid
sequenceDiagram
  participant Worker as Scheduler Worker
  participant DB as PostgreSQL
  participant LI as LinkedIn API

  Worker->>DB: Find due scheduled posts
  Worker->>DB: Lock post for publishing
  Worker->>LI: Publish post
  LI-->>Worker: Post ID or error
  Worker->>DB: Update publish status
```

## Initial Deployment Options

### Local MVP

- Frontend: localhost
- Backend: localhost
- Database: local PostgreSQL via Docker
- Files: local folder
- Scheduler: local NestJS cron

### Low-Cost Hosted MVP

- Frontend: Vercel
- Backend: Render/Fly/Railway
- Database: Supabase/Neon/Render Postgres
- Storage: Supabase Storage or S3-compatible storage
- Scheduler: backend worker or hosted cron

## Architecture Decisions

### ADR-001: Use NestJS for Backend

Reason: modular structure, dependency injection, strong TypeScript support, good fit for future SaaS.

### ADR-002: Use Prisma with PostgreSQL

Reason: strong developer experience, migrations, relational data integrity, future support for pgvector.

### ADR-003: Use Next.js with shadcn/ui

Reason: fast frontend development, strong routing, reusable accessible components, easy future deployment.

### ADR-004: AI Provider Abstraction

Reason: AI pricing and quality change often. The app should switch between Gemini, OpenAI, Claude, and local models without rewriting product logic.

### ADR-005: Template-First Visuals

Reason: branded quote cards and banners can be generated cheaply and consistently without paying for AI image generation every time.
