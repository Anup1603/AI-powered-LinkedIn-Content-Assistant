# Frontend Status, Backend Integration & Roadmap

_Last reviewed: 2026-06-08 · Branch: `feature/frontend-phase-1`_

This document records how the implemented frontend (`frontend/`) lines up with
[14-Frontend-implementation_plan.md](14-Frontend-implementation_plan.md), what is
now wired to the NestJS backend, and **when not-yet-built features are expected**
(by roadmap phase — see [02-roadmap.md](../product/02-roadmap.md)).

---

## 1. Summary

The frontend matches the planned architecture: **Next.js 16 (App Router) +
React 19 + Tailwind v4 + shadcn/ui (base-ui) + Axios + TipTap + FullCalendar +
Zustand + Sonner**. All eight pages from the plan exist, the sidebar/mobile
navigation is in place, and the Axios client points at the backend
(`http://localhost:5000/api`, configurable via `NEXT_PUBLIC_API_BASE_URL`).

The core creative loop — **Generate → Edit → Save → Schedule** — now runs against
the real backend end-to-end. Three theme modes (**Light / Dark / System**) ship
with a switcher in the sidebar, the mobile top bar, and Settings → Appearance.

---

## 2. Plan alignment

| Plan item | Status |
|-----------|--------|
| Tech stack (Next.js/Tailwind/shadcn/Axios/TipTap/FullCalendar/Zustand/Sonner) | ✅ Matches |
| Directory structure (`app/`, `components/`, `lib/api`, `hooks`, `stores`) | ✅ Matches (under `src/`) |
| Design system (deep-navy dark palette, indigo primary, Inter, brand tokens) | ✅ Implemented in `globals.css` |
| Icon + label collapsible sidebar with active state | ✅ `app-sidebar.tsx` |
| Nav order Dashboard→Generate→Editor→Calendar→Knowledge→Visual→Analytics→Settings | ✅ Matches |
| Skeleton loading + empty states | ✅ Dashboard, editor, lists |
| **Theme: Light / Dark / System** | ✅ Added in this pass (plan had dark-only) |
| Mobile responsiveness | ✅ Mobile top bar + bottom nav |

**Deviations from the original plan (intentional):**

- **Light + System themes** are now first-class, not “dark-only MVP” — per request.
- The plan assumed Tailwind/Next “fresh scaffold”; the actual install is **Next 16
  / React 19** (newer than the plan’s Next 15 note). Code follows Next 16 rules
  (e.g. `viewport` is its own export, not part of `metadata`).
- A few `lib/api` modules were written ahead of the backend and used wrong paths;
  these were corrected to match the live controllers (see §3).

---

## 3. Backend integration matrix

Backend runs on `:5000` with global prefix `/api`, CORS open to `localhost:*`,
and (in Phase 1) **no auth guards** — so the app is testable without logging in.

| Page | Data source | Endpoints |
|------|-------------|-----------|
| Dashboard | ✅ Real | `GET /posts` |
| Generate | ✅ Real | `POST /ai/generate-post`, `POST /posts` |
| **Editor** (`/editor`, `/editor/[id]`) | ✅ Real (newly wired) | `GET/POST/PUT /posts`, `POST /posts/:id/schedule`, `POST /ai/rewrite`, `GET /knowledge-sources` |
| Calendar | ✅ Real (data) | `GET /posts` (grid view still placeholder — see §5) |
| Knowledge Base | ✅ Real | `GET/POST/DELETE /knowledge-sources`, `POST /knowledge-sources/:id/process`, `GET/PUT /brand-profile` |
| Analytics | ✅ Real (summary) | `GET /analytics/summary` |
| Settings | ✅ Partly real | `GET/PUT /brand-profile`, `GET /linkedin/account`, `GET /analytics/summary` |
| Visual Studio | ⚙️ Client-only | Renders/export PNG locally; backend create endpoints exist but aren’t called yet |

**API client fixes made in this pass:**

- `lib/api/linkedin.ts` → corrected to real routes (`/linkedin/account`,
  `/linkedin/auth-url`, `DELETE /linkedin/account`, `/linkedin/publish/:id`,
  `/linkedin/sync-status/:id`).
- `lib/api/visual-assets.ts` → corrected to the real create endpoints
  (`/visual-assets/quote-card|banner|ai-image`); there is no list/delete route yet.
- `lib/api/ai.ts` → `rewrite` response typed as `{ rewrittenText, notes }` to match
  the backend (was `{ text }`).
- `lib/api/auth.ts` → dropped non-existent `/auth/me` and `/auth/logout`; only
  `POST /auth/login` exists in Phase 1.

**Verified end-to-end (live):** create draft → version recorded → reload →
schedule (status → `SCHEDULED`) → AI rewrite via Gemini all succeed.

---

## 4. Theme modes

- `next-themes` provider set to `defaultTheme="system"`, `enableSystem`.
- `globals.css` light + dark token sets; previously hard-coded dark values
  (`.glass`, `.gradient-card`, `.text-gradient`, FullCalendar vars) are now
  token-driven so both themes render correctly.
- Switcher (`components/shared/theme-toggle.tsx`) is mounted with a hydration
  guard and appears in: expanded/collapsed sidebar, mobile top bar, and
  Settings → Appearance.

---

## 5. Feature status & expected availability

Timing is expressed by **roadmap phase** (the roadmap is milestone-based, not
calendar-dated). “Now” = usable today on this branch.

| Feature | Status | Expected |
|---------|--------|----------|
| Draft CRUD + manual copy/export | ✅ Now | Phase 1 (done) |
| Rich-text editor + AI actions (rewrite/shorten/expand/improve/tone) | ✅ Now | Phase 2 (done) |
| AI generation (variations, tone/format) via Gemini | ✅ Now | Phase 2 (done) |
| Knowledge sources CRUD + text chunking + brand profile | ✅ Now | Phase 3 (core done) |
| Knowledge **embeddings / semantic retrieval** (currently plain-text chunks) | 🔜 Planned | Phase 3 (completion) |
| Schedule date/time on a post | ✅ Now | Phase 4 |
| Calendar **month/week grid + drag-and-drop reschedule** | 🔜 Placeholder (“Coming soon” card) | Phase 4 |
| **Scheduled-post worker** (auto-fire at time) | 🔜 Not built (backend `scheduler/` is empty) | Phase 4 |
| LinkedIn **OAuth + direct publishing** | 🔜 Stubbed (manual copy/publish only) | Phase 5 |
| Visual Studio templates + **PNG export** | ✅ Now (client-side) | Phase 6 |
| Persisting generated visuals to backend / AI images | 🔜 Endpoints exist, UI not wired; AI images disabled | Phase 6 |
| Analytics **manual metrics entry form + charts** | 🔜 Placeholder cards (summary API works) | Phase 7 |
| Settings: in-app AI provider switch + personal API keys | 🔜 Read-only (key is server `.env`) | Phase 8 |
| Settings: logo **upload** (URL field works) | 🔜 Upload disabled | Phase 6/8 |
| Auth UI (login), multi-user, billing, quotas | 🔜 Not built (single-owner, unguarded) | Phase 8 |

Legend: ✅ available now · ⚙️ works client-side only · 🔜 planned for the noted phase.

---

## 6. Known notes / limitations

- **No authentication UI** in Phase 1 by design; backend endpoints are unguarded,
  so testers can use the app directly. A login page lands with multi-user (Phase 8).
- **Calendar** shows real scheduled posts as data, but the interactive
  month/week grid and drag-to-reschedule are still placeholders.
- **Visual Studio** composes and exports images in the browser; it does not yet
  save assets to the backend.
- Settings → AI Provider is informational (provider/key are configured in the
  backend `.env`).

---

## 7. Running it locally (for testers)

```bash
# 1. Database (Postgres on :5433)
docker compose up -d            # from repo root

# 2. Backend (http://localhost:5000/api, Swagger at /docs)
cd backend
npx prisma db push              # sync schema (first run)
npm run dev

# 3. Frontend (http://localhost:3000)
cd frontend
npm run dev
```

Set `GEMINI_API_KEY` in `backend/.env` for AI generation/rewrite. The frontend
reads the API base URL from `frontend/.env.local`
(`NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api`).
