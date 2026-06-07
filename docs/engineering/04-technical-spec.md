# Technical Specification

## Stack

### Backend

- NestJS
- Prisma
- PostgreSQL
- Passport/JWT or session auth
- class-validator
- BullMQ or Nest schedule for future jobs

### Frontend

- Next.js
- TypeScript
- shadcn/ui
- Tailwind CSS
- Axios
- React Hook Form
- Zod
- TipTap editor
- FullCalendar or equivalent calendar library

### AI

- Provider abstraction service
- Gemini first for low-cost/free development
- OpenAI/Claude optional for premium generation
- Local Ollama optional for experimentation

## Suggested Monorepo Layout

```text
backend/
  src/
    app.module.ts
    auth/
    users/
    content/
    ai/
    knowledge/
    linkedin/
    scheduler/
    analytics/
    common/
  prisma/
    schema.prisma
    migrations/
  test/

frontend/
  app/
    dashboard/
    generate/
    editor/
    calendar/
    knowledge-base/
    visual-studio/
    settings/
  components/
    ui/
    layout/
    content/
    editor/
    calendar/
  lib/
    api.ts
    validators/
    constants.ts
  hooks/
```

## Backend Services

### ContentService

Responsibilities:

- Create post draft
- Update post content
- Manage statuses
- Store variations
- Schedule post
- Mark as published/failed

### AIService

Responsibilities:

- Normalize AI generation requests
- Build prompt payloads
- Retrieve knowledge context
- Call provider
- Track token usage and cost
- Return structured outputs

### KnowledgeService

Responsibilities:

- Upload documents
- Extract text
- Chunk documents
- Create embeddings
- Retrieve relevant chunks
- Manage personal brand profile

### LinkedInService

Responsibilities:

- Build OAuth authorization URL
- Handle OAuth callback
- Store encrypted tokens
- Publish posts
- Handle API errors

### SchedulerService

Responsibilities:

- Find due posts
- Lock post during publishing
- Publish through LinkedInService
- Update status
- Retry failed jobs safely

## Frontend Pages

### Dashboard

- Quick generate action
- Upcoming scheduled posts
- Recent drafts
- Content performance snapshot

### Generate

- Input type: topic, idea, notes, URL text, document reference
- Format selector
- Tone selector
- Variation count
- Generate button
- Variation results

### Editor

- Rich text editing
- AI action toolbar
- Version history
- Save draft
- Schedule
- Publish/copy

### Calendar

- Month/week/list views
- Draft/scheduled/published filters
- Drag-and-drop rescheduling

### Knowledge Base

- Personal profile
- Brand voice
- Uploads
- Source management

### Visual Studio

- Quote card templates
- Banner templates
- Brand colors
- Logo upload
- Export image

### Settings

- LinkedIn connection
- AI provider settings
- Brand kit
- Publishing preferences

## Environment Variables

```text
DATABASE_URL=
JWT_SECRET=
ENCRYPTION_KEY=
AI_PROVIDER=
GEMINI_API_KEY=
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
LINKEDIN_CLIENT_ID=
LINKEDIN_CLIENT_SECRET=
LINKEDIN_REDIRECT_URI=
APP_BASE_URL=
```

## Coding Conventions

- Use DTOs for API inputs.
- Validate all inputs with class-validator or Zod.
- Keep AI prompt templates versioned.
- Store AI responses as structured JSON where possible.
- Do not publish automatically without a stored user action.
- Use soft deletion for user content.

## MVP Implementation Constraint

Avoid building SaaS features until the personal workflow is complete. The first version should assume one owner account and one LinkedIn profile.
