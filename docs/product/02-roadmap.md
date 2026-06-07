# Product Roadmap

## Phase 0: Planning and Setup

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

## Phase 1: Personal MVP Foundation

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

## Phase 2: AI Content Generation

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

## Phase 3: Personal Knowledge Base

Goal: personalize content using user knowledge.

Features:

- Upload/paste resume, portfolio, blogs, notes, and company info
- Document parsing
- Chunking and embeddings
- Retrieval during generation
- Personal brand profile

Exit criteria:

- Generated posts use relevant personal context.

## Phase 4: Calendar and Scheduling

Goal: support content planning.

Features:

- Calendar view
- Post status workflow
- Schedule date/time
- Drag-and-drop rescheduling
- Scheduled-post worker

Exit criteria:

- User can plan one week of LinkedIn content.

## Phase 5: LinkedIn Publishing

Goal: support one-click publishing where possible.

Features:

- LinkedIn OAuth
- Token encryption
- Publish text posts
- Publish image posts if API permissions allow
- Manual fallback

Exit criteria:

- User can publish a post directly or fall back to copy/export.

## Phase 6: Visual Content

Goal: generate LinkedIn-ready visuals.

Features:

- Quote card templates
- Banner templates
- Brand colors and logo
- Export PNG
- Optional AI-generated images

Exit criteria:

- User can attach a simple branded visual to a post.

## Phase 7: Analytics Lite

Goal: track performance manually before API integration.

Features:

- Manual entry for impressions, likes, comments, reposts
- Notes on post performance
- Basic content effectiveness dashboard

Exit criteria:

- User can learn which content themes work.

## Phase 8: SaaS Preparation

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
