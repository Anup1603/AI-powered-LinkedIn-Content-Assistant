# Product Roadmap

_Status legend: ✅ complete · ◑ partial · ⏳ planned._

> **Personal-use two-phase framing.** Day to day this personal build is run in **two
> phases**: **Phase 1 = the complete content app** (everything below through visuals and
> manual publishing) — **complete** — and **Phase 2 = connecting the real LinkedIn account
> and publishing directly** (the granular "Phase 5: LinkedIn Publishing" below; now the
> active focus). The detailed Phase 2 plan lives in
> [delivery/18-phase-2-linkedin-publishing-plan.md](../delivery/18-phase-2-linkedin-publishing-plan.md).
> The fine-grained phases below remain the engineering breakdown.

## Phase 0: Planning and Setup — ✅ Complete

Goal: create the project structure, docs, and implementation plan.

Deliverables:

- PRD
- Architecture
- Technical spec
- UX mockups
- Data model
- API spec
- AI cost strategy
- LinkedIn integration plan

## Phase 1: Personal MVP Foundation — ✅ Complete

Goal: build the first usable app for one user.

Features:

- Next.js frontend shell
- NestJS backend shell
- PostgreSQL database
- Prisma schema and migrations
- Draft CRUD
- Basic content editor
- Manual copy/export publishing

Exit criteria:

- User can create, edit, save, and copy a LinkedIn post.

## Phase 2: AI Content Generation — ✅ Complete

Goal: make the product useful for content creation.

Features:

- AI provider abstraction
- Gemini-first integration
- Post generation from ideas/topics/notes
- Multiple variations
- Tone and format controls
- Rewrite, shorten, expand, improve actions

Exit criteria:

- User can generate and refine posts from a rough idea.

## Phase 3: Personal Knowledge Base — ◑ Partial (paste-only; embeddings/RAG pending)

Goal: personalize content using user knowledge.

Features:

- Upload/paste resume, portfolio, blogs, notes, and company info
- Document parsing
- Chunking and embeddings
- Retrieval during generation
- Personal brand profile

Exit criteria:

- Generated posts use relevant personal context.

## Phase 4: Calendar and Scheduling — ◑ Partial (views done; worker + drag-reschedule pending)

Goal: support content planning.

Features:

- Calendar view
- Post status workflow
- Schedule date/time
- Drag-and-drop rescheduling
- Scheduled-post worker

Exit criteria:

- User can plan one week of LinkedIn content.

## Phase 5: LinkedIn Publishing — ⏳ Active focus (this is personal "Phase 2"; see [doc 18](../delivery/18-phase-2-linkedin-publishing-plan.md))

Goal: support one-click publishing where possible.

Features:

- LinkedIn OAuth
- Token encryption
- Publish text posts
- Publish image posts if API permissions allow
- Manual fallback

Exit criteria:

- User can publish a post directly or fall back to copy/export.

## Phase 6: Visual Content — ✅ Mostly complete (AI image generation still disabled)

Goal: generate LinkedIn-ready visuals.

Features:

- Quote card templates
- Banner templates
- Brand colors and logo
- Export PNG
- Optional AI-generated images

Exit criteria:

- User can attach a simple branded visual to a post.

## Phase 7: Analytics Lite — ◑ Partial (summary live; manual-entry form + charts pending)

Goal: track performance manually before API integration.

Features:

- Manual entry for impressions, likes, comments, reposts
- Notes on post performance
- Basic content effectiveness dashboard

Exit criteria:

- User can learn which content themes work.

## Phase 8: SaaS Preparation — ⏳ Planned

Goal: prepare for external users.

Features:

- Multi-user auth
- Workspaces
- Roles
- Billing
- Usage quotas
- Admin dashboard
- Production monitoring
- Terms, privacy policy, and data deletion workflows

Exit criteria:

- Product can invite beta users safely.
