# Visual Studio, Uploads & Platform Roadmap — Review & Plan

> **Status:** For review — answers to your questions + designs for the new features. **No code changed yet.**
> **Reviewer hat:** Senior PM / Architect. Covers your 10 points + added suggestions.

---

## Part 1 — Direct answers

### Q1. Why is "Knowledge Base" near the top of the sidebar? Didn't Settings cover it?

Two different things share the name "brand/knowledge," and only **one** moved to Settings:

- **Brand Profile** (headline, audience, voice/avoid rules, pillars, colors, logo) → **moved to Settings → Brand**. ✅
- **Knowledge Sources** (your résumé, portfolio, blog posts, notes, articles — the corpus the AI reads to ground generated posts) → **still lives in the Knowledge Base page.** This is *content you curate*, not configuration.

So Knowledge Base is **not** a duplicate of Settings anymore — after our refactor it only manages **Knowledge Sources**. It sits under the **"Resources"** group (Knowledge Base · Visual Studio · Analytics), not at the very top.

**My recommendation:** keep it as a first-class page (it's a data library, like Visual Studio's future asset library — not a settings screen), but:
- Rename the nav item **"Knowledge Base" → "Knowledge"** (shorter, clearer it's *sources*, not brand config).
- Add a one-line helper at the top: *"Documents the AI reads to write in your voice. Brand voice & colors live in Settings → Brand."* — removes the confusion you hit.
- Optionally reorder Resources so the most-used items lead. (Decision **D1** below.)

### Q2. How does "+ Add Source" work today?

Flow (frontend `knowledge-base/page.tsx` → backend `knowledge.service.ts`):

1. **Add** — you give a Title, pick a Type (Résumé/Portfolio/Blog/Company/Notes/Article/Document), and **paste text** → `POST /knowledge-sources` stores a `KnowledgeSource` row (`rawText`). *There is no file upload yet — the "Upload" button is disabled ("coming soon"); only pasted text works.*
2. **Process** — clicking **Process** calls `POST /knowledge-sources/:id/process`, which splits `rawText` into **1,000-character chunks** (`KnowledgeChunk` rows). It's plain text slicing — **no embeddings / semantic search yet** (metadata literally says `plain-text-1000-char-chunks`).
3. **Use** — when you generate or suggest topics with "Use Knowledge Base" on, the backend pulls the **5 most-recent chunks** (`getContextSnippets(5)`) and injects them into the Gemini prompt so output reflects your real material.

**Honest limitations to flag:** (a) no file parsing (PDF/DOCX) — paste-only; (b) retrieval is "last 5 chunks," not relevance-ranked; (c) "Process" is manual. These are fine for Phase 1 but worth a future "real RAG" pass (file parsing + embeddings + top-k retrieval). It also overlaps with your **Q5 upload** ask — see Part 4.

### Q6. Local database storage for now — acknowledged

Agreed — I'll store everything (uploaded files **and** generated visuals) in the **existing Postgres DB** for now via a new `Asset` model, served back through the API. It's the simplest path, keeps one source of truth, and we can swap the storage backend (S3/object storage) in production without changing the API surface. Details in **Part 4**. (Schema changes apply via `npx prisma db push` — this project has no migrations folder.)

> ⚠️ **One expectation to set now:** "**share directly on LinkedIn**" (Q3) is **not possible in Phase 1** — LinkedIn's publishing API is stubbed/disabled. The realistic flow is **generate → attach to a post → copy text + download the image/PDF → upload to LinkedIn manually**, then "Mark Published." Direct one-click posting comes with the LinkedIn-auth phase.

---

## Part 2 — Feature designs

### Q3 + Q4. Visual Studio: AI content, an asset library, multi-page PDF/PPT, and "Apply to Post"

Today Visual Studio is a single, ephemeral quote-card editor (only "Quote Card" is active; nothing is saved). Your asks turn it into a real **branded-asset studio**. Proposed model:

**A. AI-generated card content.** Add a **"Write with AI"** button per template that calls a new endpoint `POST /ai/visual-content` (Gemini) returning structured content:
- Quote card → `{ quote, attribution }`
- Banner → `{ title, subtitle }`
- Announcement → `{ headline, body, cta }`
- **Carousel** (multi-page) → `{ slides: [{ heading, body }], caption }` — this is the key to "multi-page."
It uses your Brand Profile + Knowledge Base as grounding (same as post generation). The user can edit anything after.

**B. Multi-page = LinkedIn "document posts" (carousels).** On LinkedIn, multi-page PDFs render as **swipeable carousels** — that's exactly "PDF with multiple pages." So:
- Add a **Carousel** template: an N-slide editor (add/reorder/delete slides), each slide rendered with the same fixed-color, brand-driven artboard we built.
- **Export** renders **each slide to a PNG** (our existing source-of-truth raster) → a **multi-page PDF** (`@react-pdf/renderer`, one Page per slide) and a **multi-slide PPTX** (`pptxgenjs`, one slide per page). The single-page templates are just the N=1 case.

**C. Save to a library (Q4).** Every generated/edited asset is saved as an `Asset` row (binary + editable `config`). Visual Studio gets a **"My assets"** tab/grid listing saved visuals with thumbnail, type, page count, date → reopen to edit, re-export, delete, or **Apply to Post**.

**D. "Apply to Post" → editor with the asset (Q3).** Clicking Apply:
1. Saves/links the `Asset`, then navigates to **`/editor?assetId=…`** (new draft) — or attaches to the open post.
2. The editor shows the asset in a new **Attachments** strip (see Q5), and you write/AI-generate the post text around it.
3. On publish: copy text + download the asset, upload both to LinkedIn (manual, per the caveat above).

### Q5. Editor: import/upload images, PDFs, PPTs (LinkedIn-style)

Add an **Attachments** section to the editor (below the content area), mirroring LinkedIn's composer:
- **Upload** (drag-drop or file picker) accepts images (PNG/JPG), **PDF**, **PPTX**. Files go to `POST /assets` and are stored in the DB (Part 4).
- Thumbnails with remove; PDFs/PPTX show a page-count badge; click to preview.
- Assets created in Visual Studio arrive here via `?assetId=` (Q3-D).
- Attachments are linked to the post (`Asset.postId`) on save, so they travel with the draft and show in the post peek.
- A **"Download all"** action for the manual LinkedIn upload step.

> Note: we **render & store** uploads; we don't *parse* PPT/PDF contents (that's a separate, larger feature). Previews use a thumbnail (first page for PDF via `pdf.js`, a generic icon for PPTX initially).

### Q7. Banners & Announcements plan

Both already exist as disabled templates — this activates them on the **same artboard + export pipeline** (fixed colors, theme-independent, PNG/PDF/PPTX):

| Template | Canvas | Fields | Notes |
|----------|--------|--------|-------|
| **Banner** | 1584×396 (LinkedIn cover ratio) **or** 1200×627 (link banner) | `title`, `subtitle`, brand color, logo, alignment | Pick ratio via a size toggle. Great for profile/cover + link previews. |
| **Announcement** | 1080×1080 square (+ optional 1080×1350 portrait) | `headline`, `body`, `cta`, badge (e.g. "We're hiring"), brand color | Bolder layout; CTA chip. |
| **Quote** (exists) | 1080×1080 | `quote`, `author` | Already shipped. |
| **Carousel** (new, Q3) | 1080×1080 per slide | N × `{heading, body}` | Drives multi-page PDF/PPTX. |

Each template = a small render component sharing the artboard primitives + a controls panel. "Write with AI" fills the fields. Same Save/Apply-to-Post/Export flow for all.

---

## Part 3 — UI fixes

### Q8. Fixed header / search / filter; only content scrolls (all pages)

**Current:** the root `main` is the single scroll container (`overflow-y-auto`), and each page renders its header *inside* it — so headers scroll away.

**Fix (consistent pattern):** give each page a fixed top region and an inner scroll area. Two options:
- **(Recommended) Per-page sticky header:** wrap each page's title+search+filter in a `sticky top-0 z-20 bg-background/95 backdrop-blur border-b` bar; the list/content below scrolls under it. Minimal, works with the current `main` scroller.
- **(Heavier) Layout slots:** convert pages to `flex h-full flex-col` with a non-scrolling header and an `overflow-y-auto` content region (requires `main` to not also scroll). More invasive; do later if sticky isn't enough.

I'll start with the recommended sticky pattern, applied to: Posts hub, Calendar, Knowledge, Dashboard, Settings. (A shared `<PageHeader sticky>` component keeps it consistent.)

### Q9. Mobile: Posts screen horizontal scroll

Likely causes: a grid/flex child without `min-w-0`, the status rail's `overflow-x-auto`, or long unbroken text not wrapping. **Fix:**
- Add `min-w-0` to the hub's grid children and `overflow-x-hidden` on the page wrapper.
- Ensure list/peek text uses `break-words` / `min-w-0`.
- Make the status rail's horizontal scroll self-contained (it shouldn't push page width).
I'll reproduce at a 375px viewport and lock it so the content box never exceeds the screen width.

### Q10. Posts list: show created **and** updated dates

Today each row shows one date (scheduled → published → created, whichever applies). I'll add a clearer two-line/secondary meta: **"Created {date} · Updated {relative}"** (and keep the scheduled/published date as the primary when present). Small change to `post-list-item`; data (`createdAt`, `updatedAt`) is already on every post.

---

## Part 4 — Storage architecture (foundation for Q3/Q4/Q5/Q6)

New Prisma model (local Postgres now; swappable later):

```prisma
enum AssetKind { IMAGE PDF PPTX CARD CAROUSEL }

model Asset {
  id        String   @id @default(uuid())
  userId    String
  postId    String?               // attached to a post (optional)
  kind      AssetKind
  name      String
  mimeType  String
  data      Bytes                 // file bytes stored in Postgres (Phase 1)
  config    Json?                 // editable spec (card/carousel) → re-open & edit
  pageCount Int?                  // PDF/PPTX/carousel page count
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user      User @relation(fields: [userId], references: [id], onDelete: Cascade)
  post      Post? @relation(fields: [postId], references: [id], onDelete: SetNull)
}
```

Endpoints (new `assets` module):
- `POST /assets` — create from a base64/data-URL payload (the frontend already produces PNG data URLs; uploads send the file as base64). Stores bytes + `config`.
- `GET /assets?postId=…&kind=…` — list (metadata only, no bytes) for the library + a post's attachments.
- `GET /assets/:id/file` — stream the bytes with the right `Content-Type` (used by `<img>`/download/preview).
- `PUT /assets/:id` / `DELETE /assets/:id` — rename/re-save config / remove.

Notes: `data Bytes` → Postgres `bytea`; fine for local. Cap upload size (e.g. 10 MB) and validate mime. Production swap to object storage changes only the service internals, not the API. Applies via `npx prisma db push` + `prisma generate`.

---

## Part 5 — Things to flag / my added suggestions

- **"Share directly on LinkedIn" is not real yet** (stubbed API) — set the UX as *generate → attach → manual upload → Mark Published*. Avoid a button that implies auto-posting.
- **AI *image* generation is disabled** (`AI_IMAGE_PLACEHOLDER`, Phase 1). "AI content for cards" = AI **text** for templates (feasible now). True AI **images** (Gemini image models) is a separate toggle/cost decision — say the word and I'll scope it.
- **Knowledge Base ≈ future "RAG"**: file parsing (PDF/DOCX) + embeddings + top-k retrieval would make grounding much better; it also reuses the Q5 upload pipeline. Worth a dedicated phase.
- **Asset reuse**: let one saved asset attach to multiple posts (don't force re-creation).
- **Empty/loading/error states** for the new library and attachments (consistency with the rest of the app).
- **Accessibility**: drag-drop also needs a keyboard/file-picker path; previews need alt text.
- **Carousel guardrails**: LinkedIn document posts cap around ~300 pages but practically 5–15 slides; enforce a sane max and a recommended count.

---

## Part 6 — Phased roadmap & decisions

| Phase | Scope | Size | Notes |
|------|-------|------|-------|
| **A — Quick UI** | Q8 sticky headers · Q9 mobile overflow · Q10 created/updated dates · Q1 KB rename + helper | S | Low-risk, independent, instantly useful. Recommend doing first. |
| **B — Storage foundation** | `Asset` model + `assets` module (upload/list/serve/delete), `prisma db push` | M | Unblocks C/D/E. |
| **C — Editor attachments (Q5)** | Upload images/PDF/PPT in editor, thumbnails, link to post, download-all | M | LinkedIn-style composer. |
| **D — Visual Studio library + AI + Apply-to-Post (Q3/Q4)** | Save assets, "My assets" grid, `POST /ai/visual-content`, Apply-to-Post → `/editor?assetId=` | L | Single-page templates first. |
| **E — Multi-page + new templates (Q3/Q7)** | Carousel (N-slide) editor, multi-page PDF/PPTX, Banner + Announcement templates | L | Builds on D's pipeline. |

### Decisions I need
- **D1 (Q1):** Rename "Knowledge Base" → "Knowledge" + add helper text? Keep it under Resources, or move it lower / into a "Library" group with Visual Studio assets?
- **D2 (storage):** Confirm storing file bytes in Postgres (`Bytes`) for now (vs. local disk folder served statically). I recommend Postgres per your Q6.
- **D3 (AI images):** Text-only AI for cards now (recommended), or also scope **AI image generation** (extra cost/setup)?
- **D4 (sequence):** Start with **Phase A quick wins** immediately (recommended), then B→E in order? Or prioritize Visual Studio (D/E) first?
- **D5 (scope of "upload"):** Store + preview uploads (recommended for Phase 1) vs. also **parse** PDF/PPT text (larger, feeds Knowledge Base RAG)?

Tell me the decisions and I'll start with **Phase A** (the quick UI wins) right away, since it's independent of the rest.
