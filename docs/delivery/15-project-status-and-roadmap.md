# Project Status, Phase-1 Completion & Roadmap

_Last reviewed: 2026-06-12 · Branch: `main`_

This document is the single source of truth for **where the whole project stands**
(backend + frontend), **whether Phase 1 is complete**, **what is still missing**, and
**what we do next**. It is checked against the
[product roadmap](../product/02-roadmap.md), the
[implementation plan](10-Backend-implementation-plan.md), and the live code.

> Scope note: this file used to be frontend-only. As of this review it covers the
> entire project. For the frontend build plan see
> [14-Frontend-implementation_plan.md](14-Frontend-implementation_plan.md); for the
> Visual Studio / uploads design see
> [../visual-studio-uploads-and-roadmap-review.md](../visual-studio-uploads-and-roadmap-review.md)
> (that review's Phases A–C are now largely shipped — see §3).

---

## 1. Verdict — Is Phase 1 complete?

**Yes — Phase 1 is COMPLETE.** The build has also run ahead into the granular roadmap's
Phases 2, 3, 4 (partial) and 6 (mostly).

> **Personal-use two-phase framing.** For this personal build we think in two phases:
> **Phase 1 = the complete content app** (generate → edit → attach → save → schedule →
> mark-published) — **done** — and **Phase 2 = connecting the real LinkedIn account and
> publishing directly from the app.** Phase 2 is now the active focus; its detailed,
> code-grounded plan is in
> [18-phase-2-linkedin-publishing-plan.md](18-phase-2-linkedin-publishing-plan.md).
> (Phase 2 here maps to the 8-phase roadmap's "Phase 5: LinkedIn Publishing".)

Phase 1's exit criterion from the roadmap is: _"User can create, edit, save, and copy a
LinkedIn post."_ That is fully met, and then some. The app runs end-to-end against the
real NestJS backend: a user can **generate with AI → edit → attach files → save →
schedule → mark as manually published**, with three theme modes and full mobile layout.

What remains before we can call the **whole MVP** done is narrow and known: a
real **scheduled-post worker**, **LinkedIn OAuth/publishing** (Phase 2, see doc 18),
**semantic retrieval** for the knowledge base, and finishing the **Analytics**
manual-entry UI.

MVP acceptance checklist (from [10-Backend-implementation-plan.md](10-Backend-implementation-plan.md)):

| MVP acceptance item                                                     | Status                                            |
| ----------------------------------------------------------------------- | ------------------------------------------------- |
| App has dashboard, generate, editor, calendar, knowledge base, settings | ✅ (plus a Posts hub, Visual Studio, Analytics)   |
| AI generation supports ≥ six content formats                            | ✅                                                |
| AI editing: rewrite, shorten, expand, improve, tone change              | ✅                                                |
| Drafts persist in PostgreSQL                                            | ✅                                                |
| Scheduled posts appear on calendar                                      | ✅ (as data; see §6 on grid interactivity)        |
| Knowledge base improves generation quality                              | ✅ (plain-text chunks; embeddings pending)        |
| Manual publishing fallback works                                        | ✅ (`mark-manual-published`)                      |
| LinkedIn OAuth path documented and implemented                          | ◑ Documented + stubbed; not implemented (Phase 5) |
| AI usage is tracked                                                     | ✅ (`AIUsage` table, every Gemini call logged)    |

---

## 2. Stack as built

- **Backend:** NestJS + Prisma + PostgreSQL (Docker, port `5433`), Gemini
  (`gemini-2.5-flash`) for AI, Swagger at `/api/docs`. Runs on `:5000` with global
  prefix `/api`, CORS open to `localhost:*`, and **no auth guards** in Phase 1.
- **Frontend:** Next.js 16 (App Router) + React 19 + Tailwind v4 + shadcn/ui (base-ui)
  - Axios + TipTap + FullCalendar + Zustand + Sonner + `next-themes`. Runs on `:3000`,
    reads `NEXT_PUBLIC_API_BASE_URL` (default `http://localhost:5000/api`).
- **File storage:** local disk (`ASSET_STORAGE_DIR`, default `D:\AI-Linked-Storage`),
  25 MB/file cap; served via `GET /api/assets/:id/file`.
- **Themes:** Light / Dark / System, switchable from sidebar, mobile top bar, and
  Settings → Appearance.

---

## 3. What changed since the last review

**2026-06-12 (UI polish round + Phase 2 planning):** made every page **header sticky**
(app-shell height fix so `<main>` is the scroll container); fixed the **suggested-topics**
card layout and the **editor's mobile right-shift**; added **"My assets"** to the editor
Attachments section — pick previously created/uploaded assets and attach **copies**
(`frontend/src/components/editor/asset-picker-dialog.tsx`). Authored the detailed
[Phase 2 LinkedIn publishing plan](18-phase-2-linkedin-publishing-plan.md).

**Earlier (since 2026-06-08):**

The last review covered the Generate → Edit → Save → Schedule loop and theming. Since
then the following landed (commits `74571d4`, `c4f32b6`, plus the Visual Studio work):

- **Posts hub (`/posts`)** — a full posts list with a status rail
  (All/Draft/Scheduled/Published/Failed/Archived) + counts, search, a detail peek
  panel, create-post modal, and status controls. This is now the primary post-management
  surface alongside the editor.
- **File attachments in the editor** — `components/editor/post-attachments.tsx`:
  drag-drop/upload of images, PDF, PPTX; thumbnails with page-count badges; remove;
  download; auto-link to the post on save; receives Visual Studio "Apply to Post"
  hand-offs via `?assetId=`. Backed by a new **`assets` module** and **`Asset` Prisma
  model** (local-disk storage).
- **Visual Studio became a real studio** — Quote, Banner, Announcement **and Carousel**
  templates are all active; **Save to library**, a **library browser** (reopen/edit/
  delete), **Apply to Post**, and export to **PNG / multi-page PDF / PPTX**. (AI _image_
  generation is still disabled; "Write with AI" text content is wired via
  `POST /ai/visual-content`.)
- **Settings split into sub-pages** — `/settings/{account,brand,ai,connections,publishing}`,
  with Brand Profile moved here out of the Knowledge page.
- **Calendar gained real views** — month / week / list via FullCalendar with status
  filtering and a click-to-peek modal (drag-to-reschedule still pending — §6).
- Backend grew to **12 modules / ~36 endpoints**, including `ai/visual-content`,
  `assets`, `calendar`, manual metrics, and the manual-publish flow.

This means **Phases A, B, and C** of
[the Visual Studio/uploads review](../visual-studio-uploads-and-roadmap-review.md) are
shipped, and **D/E** (library, Apply-to-Post, carousel, multi-page export) are largely
shipped as well.

---

## 4. Backend module status

Backend on `:5000`, prefix `/api`, Swagger at `/api/docs`. ✅ real · ◑ partial · 🔌 stubbed.

| Module              | Status         | Notes                                                                                                                                     |
| ------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `health`            | ✅             | DB connectivity check                                                                                                                     |
| `auth`              | 🔌 placeholder | `POST /auth/login` returns a fixed local-owner token; no real JWT/session                                                                 |
| `users`             | ✅             | `GET/PUT /users/me` (name only)                                                                                                           |
| `brand-profile`     | ✅             | `GET/PUT` with upsert for the single owner                                                                                                |
| `knowledge-sources` | ◑              | CRUD + `/process` chunking (1000-char, plain text). **No file parsing, no embeddings, retrieval = last 5 chunks**                         |
| `ai`                | ✅             | `generate-post`, `rewrite`, `suggest-topics`, `visual-content` — real Gemini calls, usage logged to `AIUsage`                             |
| `content` (posts)   | ✅             | CRUD, versions, `schedule`, `archive`, `mark-manual-published`. Scheduling is a **lazy sweep** on list/get (SCHEDULED→PUBLISHED when due) |
| `calendar`          | ✅             | `GET /calendar` — scheduled posts grouped by date                                                                                         |
| `assets`            | ✅             | Upload/list/get/`/file`/update/delete; local disk, 25 MB cap, MIME-typed streaming                                                        |
| `visual-assets`     | ◑              | Quote/banner metadata real; **AI image = placeholder** (`enabled:false`)                                                                  |
| `analytics`         | ✅             | `POST /posts/:id/manual-metrics`, `GET /analytics/summary` (counts + recent metrics + AI usage)                                           |
| `linkedin`          | 🔌 stubbed     | All routes return disabled state (`auth-url`, `callback`, `account`, `publish/:id`, `sync-status/:id`) — manual fallback only             |
| `scheduler`         | 🔌 empty       | Directory is just `.gitkeep`; no background worker (see §6)                                                                               |

**Data model:** 14 Prisma models (User, BrandProfile, KnowledgeSource, KnowledgeChunk,
Post, PostVariation, PostVersion, Schedule, LinkedInAccount, PublishAttempt, AIUsage,
VisualAsset, ManualMetric, Asset). Encryption infra (`ENCRYPTION_KEY`) and
`LinkedInAccount`/`PublishAttempt` tables exist but token encryption is not yet used.

---

## 5. Frontend page status

✅ built · ◑ partial · 🔌 placeholder.

| Page                               | Status | Notes                                                                                           |
| ---------------------------------- | ------ | ----------------------------------------------------------------------------------------------- |
| Dashboard (`/dashboard`)           | ✅     | Stats, recent drafts, upcoming posts — live from `/posts`                                       |
| Posts hub (`/posts`)               | ✅     | Status rail + counts, search, peek panel, create modal, status control                          |
| Generate (`/generate`)             | ✅     | Format/tone/variations, Knowledge toggle → `/ai/generate-post`                                  |
| Editor (`/editor`, `/editor/[id]`) | ✅     | TipTap, AI actions, schedule, copy, **attachments**                                             |
| Calendar (`/calendar`)             | ◑      | Month/week/list + filters + peek; **no drag-to-reschedule**                                     |
| Knowledge (`/knowledge-base`)      | ✅     | Source CRUD + process; brand moved to Settings                                                  |
| Visual Studio (`/visual-studio`)   | ✅     | 4 templates, library, Apply-to-Post, PNG/PDF/PPTX                                               |
| Analytics (`/analytics`)           | ◑      | Summary cards real; charts, pillar breakdown, **metrics-entry form** are "coming soon"          |
| Settings/Account                   | ✅     | Name, email (read-only), export; account deletion = coming soon                                 |
| Settings/Brand                     | ✅     | Colors, headline, audience, pillars, voice/avoid rules; **logo upload disabled** (URL works)    |
| Settings/AI                        | ◑      | Provider/model read-only (Gemini); usage bar; **provider switch / personal keys = later phase** |
| Settings/Connections               | 🔌     | LinkedIn OAuth + direct publish disabled; manual-mode explainer                                 |
| Settings/Publishing                | ℹ️     | Info-only cards explaining the scheduling/manual flow                                           |

**lib/api modules:** `ai`, `posts`, `analytics`, `assets`, `knowledge`,
`brand-profile`, `user`, `linkedin`. **Sidebar order:** _Content_ (Dashboard, Posts,
Editor, Calendar) · _Resources_ (Knowledge, Visual Studio, Analytics) · Settings +
theme toggle in the footer.

---

## 6. What's missing / known limitations

1. **Scheduled-post worker** — `backend/src/scheduler/` is empty. Posts only flip
   SCHEDULED→PUBLISHED via a **lazy sweep** when someone lists/opens posts; nothing
   fires at the scheduled time on its own. (Phase 4)
2. **Calendar drag-and-drop** — `interactionPlugin` is loaded but there's no
   `eventDrop` handler, so you can't drag a post to reschedule yet. (Phase 4)
3. **LinkedIn OAuth + direct publishing** — fully stubbed; token encryption helpers not
   written. Manual copy + `mark-manual-published` is the only path. **This is now Phase 2 —
   see the detailed plan in [doc 18](18-phase-2-linkedin-publishing-plan.md).** (roadmap Phase 5)
4. **Knowledge base is not real RAG** — paste-only (no PDF/DOCX parsing), no embeddings,
   retrieval is "last 5 chunks" not relevance-ranked. (Phase 3 completion)
5. **Analytics UI** — summary cards are live, but the **manual metrics entry form**,
   charts, and content-pillar breakdown are "coming soon" placeholders (the
   `POST /posts/:id/manual-metrics` endpoint already exists). (Phase 7)
6. **AI image generation** — disabled placeholder; only AI _text_ for visuals works. (Phase 6)
7. **Auth** — single unguarded owner; login returns a fixed token. No multi-user. (Phase 8)
8. **Logo upload / account deletion** — disabled in Settings.
9. **Schema/migration drift (action needed):** the file-storage **`Asset` table is not
   in the `20260608160028_init` migration** — it was applied via `prisma db push`.
   A fresh `prisma migrate deploy` will **not** create it. Generate a migration
   (`npx prisma migrate dev --name add_asset`) so the schema is reproducible.
10. **Minor:** `backend/.env.example` ships `PORT=4000`, but the app and frontend use
    `5000`. Align the example to avoid confusion.

---

## 7. Next steps (recommended order)

1. **Close the migration gap** (item §6.9) — quick, unblocks clean deploys. _S_
2. **Scheduled-post worker** — add a cron/queue (e.g. Nest `@Cron` or BullMQ) that
   fires due posts, so scheduling works without a manual refresh. Pairs with the
   manual-publish flow now, LinkedIn publish later. (Phase 4) _M_
3. **Calendar drag-to-reschedule** — wire `eventDrop` → `POST /posts/:id/schedule`. (Phase 4) _S_
4. **Analytics manual-entry form + simple charts** — the endpoint exists; build the form
   and a couple of charts to replace the placeholders. (Phase 7) _M_
5. **Knowledge RAG pass** — file parsing (PDF/DOCX) + embeddings + top-k retrieval;
   reuses the existing `assets` upload pipeline. (Phase 3 completion) _L_
6. **LinkedIn OAuth + publishing (Phase 2 — active focus)** — implement OAuth, token
   encryption (infra is present), and `publish/:id`; keep manual fallback. Step-by-step
   plan: [18-phase-2-linkedin-publishing-plan.md](18-phase-2-linkedin-publishing-plan.md). (roadmap Phase 5) _L_
7. **Polish:** logo upload, account deletion, version-restore UI, AI image generation
   toggle. (Phase 6/8)

_S/M/L = rough size._

---

## 8. Running it locally (for testers)

```bash
# 1. Database (Postgres on :5433)
docker compose up -d                       # from repo root

# 2. Backend (http://localhost:5000/api, Swagger at /api/docs)
cd backend
npx prisma migrate deploy                  # or: npx prisma db push  (needed for the Asset table)
npx prisma generate
npm run dev

# 3. Frontend (http://localhost:3000)
cd frontend
npm run dev
```

Set `GEMINI_API_KEY` in `backend/.env` for AI generation/rewrite. Optionally set
`ASSET_STORAGE_DIR` for file uploads (defaults to `D:\AI-Linked-Storage`). The frontend
reads the API base URL from `frontend/.env.local`
(`NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api`).
</content>
</invoke>
