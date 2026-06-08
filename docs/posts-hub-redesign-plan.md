# Posts Hub Redesign — Detailed Plan

> **Status:** Awaiting approval · **Author:** AI assistant · **Scope:** Frontend (Next.js 16) + one small backend change
> **Visual mockups:** see [`docs/mockups/index.html`](./mockups/index.html) — open in a browser.

---

## 1. Context & problem

The content lifecycle is scattered across disconnected pages, which makes the app feel unstructured and hard to track:

- You generate on `/generate`, but the resulting **drafts disappear** into the database — there's no single list that shows them.
- The **dashboard** shows only a partial slice (recent drafts + upcoming).
- Typed **topics are mandatory** — the AI can suggest topics on the backend (`/ai/suggest-topics`) but the feature is **not surfaced** (and the client call is broken).
- There's **no way to change a post's status** after creation (e.g. mark something published, move back to draft, archive).
- The **calendar** week/month views are "Coming Soon" placeholders.

### Goal

Reorganize everything around a single **Posts hub** so every post and its status is visible and actionable in one place; make AI topic suggestion a first-class action; make typed input optional; give posts a real status control; and turn the calendar into a professional grid.

**Most of this already exists on the backend** — `/ai/suggest-topics`, `/posts/:id/mark-manual-published`, `/posts/:id/schedule`, `/posts/:id/archive`, and status via `PUT /posts/:id`. The bulk of the work is **frontend wiring** plus **one small backend sweep** for auto-publish.

### Locked decisions (from clarification)

| # | Decision |
|---|----------|
| 1 | Rename nav **Generate → Posts** (the hub). Keep a separate blank **Editor** tab — writing experience unchanged. |
| 2 | "Create Post" opens the existing generate flow as a **full-screen modal**. |
| 3 | **Auto-flip**: once a SCHEDULED post's time has passed, it becomes **PUBLISHED** (persisted). |
| 4 | Status control offers: **Mark Published (+date/URL)**, **Schedule/reschedule**, **Move back to Draft**, **Archive**. |

> ⚠️ **Framework caveat:** Frontend is a **modified Next.js 16.2.7** (App Router) with breaking changes. Per `frontend/AGENTS.md`, read the relevant guide in `frontend/node_modules/next/dist/docs/` before writing code — especially `lazy-loading.md` and `third-party-libraries.md` (FullCalendar) and the redirect/Suspense patterns. FullCalendar 6.1.20 is **already installed** and `globals.css` already contains `.fc` theming (lines 227-261), but it is currently unused.

---

## 2. Requirement → solution map

| User ask | Solution |
|----------|----------|
| App feels unstructured / not trackable | Single **Posts hub** listing **all** content with status + details |
| Topics/ideas should be optional | Relax form validation; typing no longer required to generate |
| AI should suggest topics/ideas (button) | **"Suggest topics"** button → fixed `aiApi.suggestTopics()` → clickable topic cards |
| Generate tab = comprehensive list of all content w/ status | Hub **content list** + **status rail** with live counts |
| "Create Post" button top-right → current generate flow | **Full-screen modal** wrapping the extracted generate form |
| Save as Draft → draft appears in the sidebar | `onDraftSaved → refresh()` re-lists; new draft shows in the rail/list |
| Click a draft → reveal Edit → editor for that post | Click selects → **detail peek** with **Edit** → `/editor/[id]` |
| Empty Editor tab, unchanged | Keep `/editor` nav + blank editor as-is |
| Write your own + AI help (expand/improve/tone) | "Write your own" CTA → blank editor (AI toolbar already present) |
| Professional calendar | **FullCalendar** month/week grid colored by status |
| Auto-publish when scheduled time passes | Backend **due-sweep** (decision 3) |
| Status change on a post (with suggestions) | Reusable **`PostStatusControl`** dropdown (decision 4) |

---

## 3. Information architecture

```
Sidebar (renamed)
├── Dashboard
├── Posts        ← NEW hub (was "Generate")   /posts
├── Editor       ← unchanged blank editor       /editor
├── Calendar     ← professional FullCalendar     /calendar
├── Knowledge Base
├── Visual Studio
├── Analytics
└── Settings
```

### Posts hub layout (`/posts`)

```
┌───────────────────────────────────────────────────────────────────────┐
│  Posts                                  [ Write your own ] [+ Create Post] │
│  Everything you've drafted, scheduled, and published                      │
├───────────────────────────────────────────────────────────────────────┤
│  🔎 Search…            [All] [Draft] [Scheduled] [Published] [Archived]   │
├──────────────┬──────────────────────────────────┬─────────────────────┤
│  STATUS RAIL │  CONTENT LIST                     │  DETAIL PEEK         │
│              │                                    │  (selected post)     │
│  All      12 │  ▸ Tue Jun 10 · Draft  "Why…"      │  [Status ▾]          │
│  Drafts    5 │  ▸ Wed Jun 11 · Sched  "Hiring…"   │  preview…            │
│  Scheduled 3 │  ▸ Thu Jun 12 · Pub    "Lessons…"  │  [ Edit ]            │
│  Published 3 │  …                                 │                      │
│  Archived  1 │                                    │                      │
│              │                                    │                      │
│  + Write own │                                    │                      │
└──────────────┴──────────────────────────────────┴─────────────────────┘
```

- **Clicking a row selects it** (does not navigate). The **peek** then shows the content + an **Edit** button (`→ /editor/[id]`) and the **status control**.
- New drafts saved from the modal appear here immediately via `refresh()`.

---

## 4. Backend change — auto-flip due posts

**File:** `backend/src/content/posts.service.ts`

Add a private `sweepDueScheduled(ownerId)` and call it at the top of `findAll()` (and scoped in `findOne()`), so any read persists past-due scheduled posts as published.

- Match only `status === SCHEDULED && scheduledFor <= now` (never ARCHIVED / FAILED / DRAFT).
- `updateMany` can't copy `scheduledFor → publishedAt` per row, so use a **two-step transaction**: `findMany` the due `{id, scheduledFor}`, then per row `post.update({ status: PUBLISHED, publishedAt: row.scheduledFor })` and `schedule.update({ status: COMPLETED })`. No-op when nothing is due. (Single-owner tool via `OwnerService.getOwner()`, so volume is tiny.)
- In `findOne`, only flip the requested post if it is due (avoid owner-wide writes on every get).

State machine after this change:

```
        schedule()             time passes (sweep)
DRAFT ───────────────► SCHEDULED ───────────────► PUBLISHED
  ▲                        │                          ▲
  │  update(status:DRAFT)  │  mark-manual-published    │
  └────────────────────────┴──────────────────────────┘
            archive() → ARCHIVED  (from any state)
```

---

## 5. Frontend API + validation fixes (do first — low risk)

**`frontend/src/lib/api/ai.ts`** — `aiApi.suggestTopics()` is **broken** (sends no body, expects `{suggestions:[{topic,format,reasoning}]}`). Fix to the real backend contract:

```ts
export interface TopicSuggestion { title: string; angle: string; format: string; whyItWorks: string; }
export interface SuggestTopicsResponse { topics: TopicSuggestion[]; rawText?: string; usage: {/*…*/}; }

suggestTopics: (data?: { theme?: string; count?: number }) =>
  apiClient.post<SuggestTopicsResponse>("/ai/suggest-topics", data ?? {}),
```
Show a toast when `topics` is empty (model returned `rawText`).

**`frontend/src/lib/api/posts.ts`** — add the missing method (endpoint already exists):

```ts
markManualPublished: (id, data: { manualPostUrl?: string; publishedAt?: string; notes?: string }) =>
  apiClient.post<Post>(`/posts/${id}/mark-manual-published`, data),
```
(`update` already accepts `status`, so Back-to-Draft needs no new method.)

**`frontend/src/lib/validators/generate.schema.ts`** — make typed input optional: allow empty **or** ≥10 chars (`.refine(v => v.length === 0 || v.length >= 10, "…")`). Keep the Generate button disabled while input is empty, so the empty path never hits the API (the Suggest-topics flow always fills it).

**`frontend/src/lib/constants.ts`** — rename nav `Generate`/`/generate` → `Posts`/`/posts`; add a `STATUS_EVENT_CLASS` map (calendar event colors derived from `STATUS_CONFIG`) and a status-group order helper for the hub rail.

---

## 6. Component breakdown — `frontend/src/components/posts/`

| File | Role |
|------|------|
| `posts-hub.tsx` | Orchestrator: state (`posts`, `isLoading`, `activeStatus`, `selectedId`, `createOpen`); single `refresh()` = `postsApi.list()`; handles `?create=1` deep link. |
| `post-status-rail.tsx` | Left rail: status groups (All / Drafts / Scheduled / Published / Archived) with live counts; **"Write your own"** CTA → `/editor`. Mobile: segmented control. |
| `post-list.tsx` + `post-list-item.tsx` | Selectable list — reuse row visuals from `calendar/page.tsx:165-212` (date block, title, format + status badges). Click **selects**. |
| `post-detail-peek.tsx` | Right panel (desktop) / `Sheet` (mobile): content preview + metadata + **Edit** button + `<PostStatusControl/>`. |
| `create-post-modal.tsx` | Full-screen `Dialog` wrapping `GenerateForm`. |
| `generate-form.tsx` | Generate form extracted from `generate/page.tsx` + Suggest-topics UI (see §7). |
| `post-status-control.tsx` | Reusable status dropdown (see §8) — used by **both** the peek and the editor. |

### Page + routing

- **CREATE** `frontend/src/app/posts/page.tsx` — `<Suspense>` wrapping `<PostsHub/>` (mirrors `editor/page.tsx`; required because the hub reads `useSearchParams()`).
- **MODIFY** `frontend/src/app/generate/page.tsx` — replace the form with a Server-Component `redirect("/posts?create=1")` (same pattern as root `app/page.tsx`). Keep the directory so old links don't 404.
- **Modal trigger** — "Create Post" sets `createOpen=true`. On mount, if `searchParams.get("create")==="1"` open the modal then `router.replace("/posts")` to strip the param. Powers both the `/generate` redirect and the calendar's Create button.
- **Full-screen Dialog** — base-ui `DialogContent` hard-codes centered `top-1/2 left-1/2 -translate-* max-w-sm`. Override all of those (`!max-w-none w-screen h-[100dvh] !rounded-none`, reset translate/top/left, `p-0 overflow-y-auto`) or it renders as a small card. Test on mobile with `100dvh`.

---

## 7. Extract `GenerateForm` + Suggest-topics

Move the input/controls/variations UI from `frontend/src/app/generate/page.tsx:45-462` into `generate-form.tsx` (keep the `react-hook-form` + `useWatch` logic). Add props:

```ts
interface GenerateFormProps { onDraftSaved?: () => void; onClose?: () => void; }
```
- `handleSaveAsDraft`: after `postsApi.create(...)`, call `onDraftSaved?.()` then `onClose?.()`.
- Each variation's **Edit** link (`/editor?content=…`) must also `onClose?.()` before navigating. The editor already reads `?content/?title/?format/?tone` (`editor-workspace.tsx:186-196`) — no editor change needed.
- **Suggest topics button** (beside the textarea): calls fixed `aiApi.suggestTopics({ theme: currentInput || undefined })`, renders `topics` as clickable cards (title + format + angle). Clicking one does `form.setValue("input", topic.title, { shouldValidate: true })` (and optionally maps `topic.format`→`PostFormat`). Then the user clicks Generate. Makes typing optional **without** a backend change.

---

## 8. `PostStatusControl` (editor header + hub peek)

`post-status-control.tsx`: a `DropdownMenu` whose trigger is the current status badge (`STATUS_CONFIG[status]`). Props: `{ postId, status, scheduledFor?, onChanged?(updated) }`. Render only transitions valid for the current status:

| Action | Call | Notes |
|--------|------|-------|
| **Mark Published** | `postsApi.markManualPublished(id, { publishedAt?, manualPostUrl? })` | Small dialog: optional `datetime-local` + optional URL. Backend `manualPostUrl` is `@IsUrl()` — **omit when blank**, validate format client-side (never send `""`). |
| **Schedule / Reschedule** | `postsApi.schedule(id, iso)` | Reuse the editor's existing datetime dialog. |
| **Move back to Draft** | `postsApi.update(id, { status: "DRAFT" })` | See edge case re: clearing `scheduledFor`. |
| **Archive** | `postsApi.archive(id)` | Destructive menu item. |

After each call, `onChanged?.(data)` (editor: `setStatus`; hub: `refresh()`).

**Wire into editor** — `frontend/src/components/editor/editor-workspace.tsx`: replace the static status `Badge` (lines 354-359) with `<PostStatusControl/>`, rendered **only when `editingId` exists** (a never-saved draft has no backend row). Leave the rest of the editor (writing + AI toolbar) unchanged.

---

## 9. Professional calendar (FullCalendar)

- **CREATE** `frontend/src/components/calendar/content-calendar.tsx` (`"use client"`): `FullCalendar` with `dayGridPlugin`, `timeGridPlugin`, `interactionPlugin`, `listPlugin`. Built-in `headerToolbar` (`prev,next today` / `title` / `dayGridMonth,timeGridWeek,listWeek`) — replaces the current **non-functional** prev/next/Today buttons.
- **MODIFY** `frontend/src/app/calendar/page.tsx` (already `"use client"`): load via `next/dynamic(() => import(...), { ssr: false, loading: <Skeleton/> })` — `ssr:false` must be inside a client component (it is). Render it for week/month instead of `<ComingSoon>`; keep the List view. Repoint "Create Post" `href="/generate"` → `/posts?create=1`.
- **Events**: map dated posts (`scheduledFor ?? publishedAt`) → `{ id, title, start, classNames:[STATUS_EVENT_CLASS[status]] }`. `eventClick` opens the shared `PostDetailPeek` (status control inline; Edit navigates).
- **CSS**: FullCalendar v6 injects its own styles at runtime — **no global CSS import** needed (sidesteps the App Router global-CSS-in-layout restriction). `globals.css` already has `.fc` theming. Confirm no top-level `window` access.

---

## 10. Nav + link updates

- `frontend/src/components/layout/app-sidebar.tsx` and `frontend/src/components/layout/mobile-bottom-nav.tsx` — rename `Generate`/`/generate` → `Posts`/`/posts` (keep the Editor entry).
- `frontend/src/app/dashboard/page.tsx` — repoint the two `/generate` links (≈lines 242, 336) to `/posts` (or `/posts?create=1` for a "new post" CTA).

---

## 11. Files to create / modify

### Backend
1. **MODIFY** `backend/src/content/posts.service.ts` — `sweepDueScheduled()` in `findAll()`/`findOne()`.

### Frontend — API / constants
2. **MODIFY** `frontend/src/lib/api/ai.ts` — fix `suggestTopics` + types.
3. **MODIFY** `frontend/src/lib/api/posts.ts` — add `markManualPublished`.
4. **MODIFY** `frontend/src/lib/validators/generate.schema.ts` — input optional-or-≥10.
5. **MODIFY** `frontend/src/lib/constants.ts` — nav rename + `STATUS_EVENT_CLASS` + group order.

### Frontend — new components
6. **CREATE** `frontend/src/components/posts/generate-form.tsx`
7. **CREATE** `frontend/src/components/posts/create-post-modal.tsx`
8. **CREATE** `frontend/src/components/posts/post-status-control.tsx`
9. **CREATE** `frontend/src/components/posts/post-status-rail.tsx`
10. **CREATE** `frontend/src/components/posts/post-list.tsx` + `post-list-item.tsx`
11. **CREATE** `frontend/src/components/posts/post-detail-peek.tsx`
12. **CREATE** `frontend/src/components/posts/posts-hub.tsx`
13. **CREATE** `frontend/src/components/calendar/content-calendar.tsx`

### Frontend — pages / nav
14. **CREATE** `frontend/src/app/posts/page.tsx`
15. **MODIFY** `frontend/src/app/generate/page.tsx` — redirect to `/posts?create=1`.
16. **MODIFY** `frontend/src/app/calendar/page.tsx` — FullCalendar for week/month; fix Create link.
17. **MODIFY** `frontend/src/components/editor/editor-workspace.tsx` — status badge → `PostStatusControl`.
18. **MODIFY** `frontend/src/components/layout/app-sidebar.tsx` — nav rename.
19. **MODIFY** `frontend/src/components/layout/mobile-bottom-nav.tsx` — nav rename.
20. **MODIFY** `frontend/src/app/dashboard/page.tsx` — repoint `/generate` links.

---

## 12. Suggested build order (phases)

1. **Plumbing** — items 2-5 (API/validation/constants). Low risk, unblocks everything.
2. **Backend sweep** — item 1.
3. **Status control** — item 8 + wire into editor (17). Independently testable.
4. **Generate form + modal** — items 6, 7.
5. **Hub** — items 9-12, 14, 15 (+ nav 18-20).
6. **Calendar** — items 13, 16.
7. **Verify** — §14 + `npm run build`.

---

## 13. Edge cases to honor

- **Topics optional vs backend** — read `backend/src/ai/dto/generate-post.dto.ts`; if `input` is required, keep Generate disabled while empty (the Suggest flow always fills it).
- **Back-to-Draft leaves stale `scheduledFor`** — the sweep only touches `status=SCHEDULED`, so a DRAFT won't be re-flipped, but the stale date still mis-renders on the calendar. Recommended: clear `scheduledFor` when moving back to Draft (small backend tweak or dedicated unschedule).
- **Suspense** — any component using `useSearchParams()` (the hub) must sit under `<Suspense>` or the build errors.
- **Auto-flip is silent** (server-side during a list fetch) — make sure the peek/list clearly shows `PUBLISHED` + `publishedAt` so it isn't confusing.
- **Full-screen modal** centering override (§6); **markManualPublished** URL validation (§8); **FullCalendar** no SSR import (§9).

---

## 14. Verification (end-to-end)

Run backend (`:5000`) + frontend (`:3000`), then:

1. **Hub loads** at `/posts`; nav shows "Posts" (desktop + mobile); old `/generate` redirects to `/posts?create=1` and opens the modal.
2. **Suggest topics** — open Create modal, click "Suggest topics" with empty textarea → cards appear → click one fills input → Generate produces variations.
3. **Save as Draft** — modal closes; new draft appears immediately in the rail/list (no manual refresh).
4. **Edit flow** — click a draft row → peek shows Edit → opens `/editor/[id]` with content loaded.
5. **Status control** — in editor (and peek) change status: Schedule, Mark Published (with date), Back to Draft, Archive — each persists via `GET /posts/:id`; badge updates.
6. **Auto-flip** — schedule a post ~1 min out (or seed a past `scheduledFor` via API), reload `/posts` → status is PUBLISHED with `publishedAt`; confirm in DB / `GET /posts`.
7. **Calendar** — `/calendar` week/month render a real FullCalendar grid; posts appear on their dates colored by status; prev/next/today work; event click opens the peek.
8. **Editor unchanged** — blank `/editor` still works; AI toolbar (Expand/Improve/Tone) still applies.
9. **`npm run build`** (frontend) to catch Suspense/SSR/dynamic-import issues.
