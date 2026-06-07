# Implementation Plan

## Build Order

### Step 1: Repository Setup

- Create backend NestJS app.
- Create frontend Next.js app.
- Add TypeScript, formatting, linting.
- Add environment variable examples.
- Add Docker Compose for PostgreSQL.

### Step 2: Backend Foundation

- Configure NestJS app.
- Add Prisma.
- Add PostgreSQL connection.
- Add initial schema.
- Add migrations.
- Add health endpoint.

### Step 3: Frontend Foundation

- Configure Next.js.
- Add shadcn/ui.
- Add Tailwind CSS.
- Add Axios API client.
- Create app shell and sidebar navigation.

### Step 4: Draft Workflow

- Backend post CRUD.
- Frontend dashboard.
- Frontend editor.
- Save drafts.
- List drafts.

### Step 5: AI Generation

- Add AI provider interface.
- Add Gemini provider.
- Add generate-post endpoint.
- Add rewrite endpoint.
- Add usage tracking.
- Add generate UI.

### Step 6: Knowledge Base

- Add brand profile model.
- Add knowledge source CRUD.
- Add text extraction for pasted text.
- Add chunking.
- Add basic retrieval.
- Add generation with context.

### Step 7: Calendar

- Add scheduledFor field handling.
- Add calendar endpoint.
- Add calendar UI.
- Add drag-and-drop reschedule.

### Step 8: Manual Publishing Fallback

- Add copy/export actions.
- Add mark as manually published.
- Add LinkedIn URL field.

### Step 9: LinkedIn OAuth and Publishing

- Add LinkedIn OAuth URLs.
- Add callback.
- Encrypt token storage.
- Add publish endpoint.
- Add publish attempt logging.

### Step 10: Visual Templates

- Add quote card generator.
- Add banner generator.
- Add brand kit usage.
- Add PNG export.

### Step 11: Analytics Lite

- Add manual metrics.
- Add analytics summary.
- Add post notes.

## Suggested Milestones

### Milestone 1: Local Shell

Deliverable:

- Backend runs.
- Frontend runs.
- PostgreSQL connects.
- User can navigate the app.

### Milestone 2: Drafts

Deliverable:

- User can create/edit/save/copy LinkedIn posts manually.

### Milestone 3: AI Drafts

Deliverable:

- User can generate variations and save one as a draft.

### Milestone 4: Personalized AI

Deliverable:

- User can add knowledge sources and generate posts using that context.

### Milestone 5: Scheduling

Deliverable:

- User can schedule and view posts on a calendar.

### Milestone 6: Publishing

Deliverable:

- User can connect LinkedIn and publish where API access permits.

## MVP Acceptance Checklist

- App has dashboard, generate, editor, calendar, knowledge base, and settings.
- AI generation supports at least six content formats.
- AI editing supports rewrite, shorten, expand, improve, and tone change.
- Drafts persist in PostgreSQL.
- Scheduled posts appear on calendar.
- Knowledge base improves generation quality.
- Manual publishing fallback works.
- LinkedIn OAuth path is documented and implemented.
- AI usage is tracked.

## Backlog After MVP

- Multi-user auth
- Teams/workspaces
- Subscription billing
- Organization LinkedIn pages
- Approval workflows
- AI image generation
- Analytics API integration
- Engagement assistant
- Browser extension
- Mobile app
