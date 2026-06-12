# 17 — Feedback Round 2 (visual generation, notifications, UI polish)

Follow-up to [16-feedback-improvements-plan.md](16-feedback-improvements-plan.md). Eight items from the user after testing the Round‑1 build.

## What changed

| # | Item | Change |
|---|------|--------|
| 1 | Visuals from the post page should use the post content | Editor threads its plain-text body into the Create-visual drawer. AI seed priority: **typed topic → post content → random**. New optional `content` on `POST /ai/visual-content`. |
| 2 | Every toast needs an "x" | Enabled Sonner `closeButton` globally in `components/ui/sonner.tsx` — applies to all `toast.*` calls. |
| 3 | Sticky header reported missing | Verified at runtime; the shared `PageHeader` (`sticky top-0`) and `main` scroll container are correct. (See note below if a fix was applied.) |
| 4 | Create-visual drawer not full-screen on mobile/tablet | Drawer is full-screen below `lg`, capped at `lg:max-w-4xl` on desktop. |
| 5 | More dashboard visuals | Added **Status breakdown** (SVG donut) and **Weekly activity** (7-day bars), both from existing post data — no new chart dependency. |
| 6 | Save should stay disabled until an edit | Fixed: `Asset.config` is Postgres `jsonb` (reorders keys), so the JSON-string dirty check was always true. Now uses a key-sorted `stableStringify` compare. |
| 7 | More realistic logo/favicon | New `BrandMark` SVG ("in" + AI spark) in sidebar/top-bar; new `app/icon.svg` favicon. Literal LinkedIn mark kept on the Connections page. |
| 8 | API calls on every navigation | See below — kept as-is by choice; documented. |

## #8 — Per-navigation data fetching: trade-offs

**Current approach:** each page component fetches its data in a `useEffect` on mount via the axios client (`lib/api/*`), storing results in local `useState`. There is no shared cache, so revisiting a screen re-fetches.

**Pros**
- Simple and explicit; easy to read and debug.
- Always fresh — no stale-cache bugs; no cache-invalidation logic to maintain.
- No extra dependencies or providers.

**Cons**
- Redundant refetches when revisiting a screen you just left.
- A loading spinner on every navigation (no instant cached paint).
- No request de-duplication (two components asking for the same data both fetch).
- More backend load; no background revalidation or retry/backoff.

**If/when we want to improve it (deferred):** introduce a data-cache layer — **TanStack Query** (recommended) or SWR. Benefits: per-key caching, automatic de-dup, background revalidation (`stale-while-revalidate`), retry/backoff, and optimistic updates. Migration is incremental — wrap the app in a `QueryClientProvider` and convert the existing `lib/api` calls to `useQuery`/`useMutation` hooks page by page. Not done in this round by request; current always-fresh approach is acceptable at this scale.
