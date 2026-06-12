# 16 — Feedback Improvements Plan (Visual Studio, Editor & UI Consistency)

> **Status:** ✅ Implemented (all 4 phases). Frontend + backend build clean; backend file-replace API verified end-to-end; all routes serve 200.
> **Delivery model (confirmed):** Phased — 4 reviewable phases, each verified before the next.
> **Decisions confirmed by user:**
> - Editor asset creation → **side drawer** embedding the designer (manual upload stays).
> - Asset naming → **name dialog with smart default + rename** in My Assets.
> - Visual Studio Design page data → **labeled starter text** (placeholder defaults); My Assets stays 100% backend-driven; no DB seeding.

---

## Context — why this change

The app already has a working Visual Studio (design + save assets), a Post Editor with manual attachments, and backend-driven data. The user reviewed the running app and raised 9 improvements. They fall into four themes:

1. **Bugs** — saved banners look distorted and saved carousels/PPTs show no inner content in *My Assets*.
2. **Editing flow** — *My Assets* "Edit" should open a real edit screen by asset ID, with breadcrumbs, and saving an edited asset should offer "replace original" vs "save as new".
3. **UI consistency** — section headers should sit in the same place on every screen, stay fixed on scroll, and every "Edit" form's Save button should be disabled until something actually changes.
4. **New capability** — create visuals (image/PDF/PPT/announcement/banner) directly from a side panel while writing a post, plus a clear naming convention for saved assets.

The intended outcome: a consistent, professional UI where Visual Studio assets render faithfully, are clearly named, are editable by ID, and can be created inline from the editor.

---

## Key reuse opportunities found during exploration

These let us solve several items cleanly without reinventing anything:

- **`Artboard` component** ([visual-studio/page.tsx:110](../../frontend/src/app/visual-studio/page.tsx#L110)) already renders every template, and **every saved asset stores a full `config`** (template + all content). → We can render *My Assets* thumbnails directly from `config`, which fixes **both** bug #9 cases at once with no backend change.
- **Dirty-save pattern already exists** on Account settings: `const dirty = ... ; <EditActions canSave={dirty} />` ([account/page.tsx:105](../../frontend/src/app/settings/account/page.tsx#L105), [edit-actions.tsx:14](../../frontend/src/components/settings/edit-actions.tsx#L14)). → Reuse for Brand settings and all other edit forms (item 6).
- **Sticky header markup is duplicated** across pages with the same Tailwind classes (`sticky top-0 z-20 border-b … bg-background/95 backdrop-blur`). → Extract once into a shared `PageHeader` (items 3, 4, 5).
- **`assetApi`** already supports `update(id, {name, postId, config})` ([assets.ts:48](../../frontend/src/lib/api/assets.ts#L48)). → Powers rename + "save as replace" (config part). File replacement needs a small backend addition (see Phase 3).
- Business data (posts/assets/brand) is **already backend-driven** — item 7.1 is mostly an audit, not a rewrite.

---

## Phase 1 — UI consistency (items 3, 4, 5, 6, 7.1)

**Goal:** Same header position everywhere, fixed on scroll, breadcrumbs where nested, and Save disabled until dirty across all edit forms.

### 1a. Shared `PageHeader` component  *(items 4, 5)*
- **New file:** `frontend/src/components/layout/page-header.tsx`
- A single sticky header (`sticky top-0 z-20 … bg-background/95 backdrop-blur`) with a consistent layout: optional **breadcrumb row**, `icon + title + subtitle` on the left, an `actions` slot on the right. Fixed vertical padding so every screen's title sits at the same Y position.
- **Apply to:** dashboard, posts hub, editor workspace, visual-studio, calendar, knowledge-base, analytics, settings layout. Replace each page's hand-rolled header block with `<PageHeader …>`.
- Fixes the inconsistency where **Dashboard's header is not sticky** while the others are.

### 1b. Breadcrumbs  *(items 2.1, 3 — the UI primitive)*
- **New file:** `frontend/src/components/layout/breadcrumbs.tsx` — a small `Visual Studio › [name]` / `Editor › [post name]` trail (chevron-separated, last item non-link). No breadcrumb component exists today.
- Wire into `PageHeader` as the optional top row.
- **Post Editor** ([editor-workspace.tsx:355](../../frontend/src/components/editor/editor-workspace.tsx#L355)) gets `Editor › <post title or "New draft">`.

### 1c. Dirty-state on all edit forms  *(items 6.1, 6.2)*
- **Brand settings** ([brand/page.tsx](../../frontend/src/app/settings/brand/page.tsx)) — currently Save is always enabled. Add a `dirty` check comparing the live fields against `snapshot.current`, and pass `canSave={dirty}` to `EditActions` (mirrors Account page exactly).
- **Audit & apply the same** to every other edit surface: AI settings, publishing, connections, and any future card using `EditActions`.
- Optional tiny helper `frontend/src/lib/use-dirty.ts` (shallow-compare current vs snapshot) to avoid repeating the comparison; only add if it reads cleaner than inline checks.

### 1d. Hardcoded-data audit  *(item 7.1)*
- Sweep `frontend/src/app/dashboard` and `analytics` for any hardcoded counts/stat cards and wire them to existing APIs (`postsApi`, `analyticsApi`). Report findings; fix any found. (Exploration suggests business data is already backend-driven — this is a verification pass.)

**Verify Phase 1:** Run frontend; scroll each page (headers/search/buttons stay fixed, titles aligned); open Brand settings → Edit → Save is disabled until a field changes; Editor shows breadcrumb.

---

## Phase 2 — Visual Studio bug fixes + naming (items 9, 8, 7.2)

**Goal:** Faithful thumbnails in *My Assets*, clear asset names.

### 2a. Fix banner distortion + empty PPT  *(item 9)*
Root causes found:
- Banner is saved 1200×627 but displayed with `object-cover` inside `aspect-square` → cropped/squashed ([visual-studio/page.tsx:990-992](../../frontend/src/app/visual-studio/page.tsx#L990)).
- Carousel is stored as a **PDF**, so the card can't `<img>` it → falls through to an icon + slide count only ([visual-studio/page.tsx:994-997](../../frontend/src/app/visual-studio/page.tsx#L994)).

**Fix — render thumbnails from `config`:**
- **New component** `AssetThumbnail` (extract `Artboard` so it's importable, or co-locate). Reconstruct the `RenderItem`(s) from `asset.config` and render the real `Artboard`:
  - **Card/Banner:** render at the template's natural aspect ratio (square vs `1200/627`) — no more cropping.
  - **Carousel:** render the **first slide's** `Artboard` + a `N slides` badge overlay → real inner content shows.
- Use the "render at fixed design width, scale down via `transform: scale()`" technique so fixed px font sizes stay proportional in the small card.
- This removes reliance on the stored bitmap for previews and fixes both bugs in one place. (Stored file is still used for download/export/apply-to-post.)

### 2b. Asset naming convention + rename  *(item 8)*
- **Save dialog:** clicking **Save** opens a small dialog with an editable **Name** field pre-filled with a smart default: `"{Template} · {first ~4 words of content} · {Mon DD}"` (e.g. `Banner · We're hiring a founding · Jun 12`). Replaces today's name = bare template label ([visual-studio/page.tsx:369](../../frontend/src/app/visual-studio/page.tsx#L369)).
- **Rename in My Assets:** inline rename (pencil) on each card → `assetApi.update(id, {name})`.

### 2c. Design-page starter data  *(item 7.2)*
- Keep the Design tab's sample text but treat it as clearly-overwritable **starter defaults** (a "Reset to sample" affordance optional). My Assets remains backend-only. No DB seeding.

**Verify Phase 2:** Save a banner and a carousel → both show correct inner content in My Assets; Save dialog pre-fills a sensible name; rename persists after refresh.

---

## Phase 3 — Edit-by-ID + save-replace / save-as-new (items 2.1, 2.2)

**Goal:** "Edit" in *My Assets* opens a real edit screen by ID with breadcrumb; saving edits offers replace vs new.

### 3a. Extract a reusable `<VisualDesigner>` component
- Pull the designer (template selector, live preview, AI, content/style controls, save/export) out of `visual-studio/page.tsx` into `frontend/src/components/visual-studio/visual-designer.tsx`, parameterised by an optional `initialAsset`. The current page becomes a thin wrapper. **This extraction also enables Phase 4.**

### 3b. Edit route by ID  *(item 2.1)*
- **New route** `frontend/src/app/visual-studio/[id]/page.tsx` — loads the asset via `assetApi.get(id)`, hydrates `<VisualDesigner initialAsset=…>`, shows breadcrumb `Visual Studio › [asset name]`.
- *My Assets* "Edit" navigates to `/visual-studio/{id}` (replaces today's in-place `reopen`).

### 3c. Save → replace vs save-as-new  *(item 2.2)*
- When editing an existing asset and the user clicks Save, show a dialog: **"Replace original"** vs **"Save as a new asset"** (original kept).
  - *Save as new* → existing `assetApi.create` flow.
  - *Replace* → update in place, preserving the asset ID and any post linkage.
- **Backend change (small):** `PUT /assets/:id` currently updates only `name/postId/config` ([assets.ts:48](../../frontend/src/lib/api/assets.ts#L48)). Extend it to accept an **optional replacement file** (multipart) and update `storageKey/url/sizeBytes/pageCount` on disk — so a replaced visual updates both its rendered file and config without changing its ID.
  - Files: `backend/src/assets/assets.controller.ts`, `assets.service.ts`, `dto/update-asset.dto.ts`, and `frontend/src/lib/api/assets.ts` (`update` to optionally send a file).

**Verify Phase 3:** My Assets → Edit opens `/visual-studio/{id}` with breadcrumb; change text → Save → choose Replace (same card updates, ID unchanged) or Save as new (two cards). If the asset was attached to a post, Replace keeps it attached.

---

## Phase 4 — Create visuals from the editor side panel (item 1)

**Goal:** Design/generate assets (image/PDF/PPT/announcement/banner) directly while writing a post; manual upload stays.

- Add a **"Create visual"** button in the editor's attachments area ([post-attachments.tsx](../../frontend/src/components/editor/post-attachments.tsx)) next to upload.
- Open a **side drawer (Sheet)** embedding `<VisualDesigner>` (from Phase 3a). On Save/Apply, the asset attaches to the current post (reusing the existing `pendingAssetId` / orphan-link logic the editor already has).
- Manual upload path is untouched.

**Verify Phase 4:** In the editor, open Create visual → design a banner → Save → it appears as an attachment on the post; manual upload still works.

---

## Out of scope / notes
- **AI image generation** stays "coming soon" (already labeled in the designer) — item 1 is about creating the designed/exported assets, not generating photos.
- **Next.js caveat:** the frontend uses a modified Next.js — per `frontend/AGENTS.md`, the relevant `node_modules/next/dist/docs/` guide will be read before writing route/layout code (esp. the new `[id]` route and drawer).
- After each phase, run the existing stack (frontend + backend per `docs/delivery/15-project-status-and-roadmap.md` / project run setup) and smoke-test the Verify steps above.

---

## Suggested commit sequence
1. `feat(ui): shared PageHeader + breadcrumbs + dirty-save across edit forms` (Phase 1)
2. `fix(visual-studio): render My Assets thumbnails from config; asset naming + rename` (Phase 2)
3. `feat(visual-studio): edit asset by id with breadcrumb; save replace vs new (+ file-replace API)` (Phase 3)
4. `feat(editor): create visuals from a side drawer` (Phase 4)
