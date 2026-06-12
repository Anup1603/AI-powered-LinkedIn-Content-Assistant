# Phase 2 — Connect LinkedIn & Publish Directly (Implementation Plan)

_Last updated: 2026-06-12 · Branch: `main` · Status: **planned (active focus)**_

This is the detailed, code-grounded plan for **Phase 2** of the personal-use build. It
expands the high-level [LinkedIn Integration strategy](../integrations/08-linkedin-integration.md)
into concrete steps against the current codebase.

> **Two-phase framing (personal use).** Phase 1 = the complete content app
> (generate → edit → attach → schedule → mark-published), which is **done** — see
> [15-project-status-and-roadmap.md](15-project-status-and-roadmap.md). Phase 2 = connect
> the owner's real LinkedIn account over official OAuth and **publish posts directly from
> the app**, keeping the manual copy/paste flow as a permanent fallback. (In the granular
> [8-phase roadmap](../product/02-roadmap.md) this is "Phase 5: LinkedIn Publishing".)

## Goal & scope

- **In scope:** post to the **owner's own personal profile** — text posts, posts with an
  image, and posts with a PDF document (used for carousels). Connect/disconnect from
  Settings. Auto-publish scheduled posts.
- **Out of scope (later):** posting as an Organization/Page, reading analytics from the
  API, multi-user. Personal-profile posting only needs LinkedIn's **self-serve** products —
  **no partner-program approval required.**

## What already exists (build on this — do not rebuild)

| Piece | Location | State |
| --- | --- | --- |
| `LinkedInAccount` model (`encryptedToken`, `encryptedRefresh`, `linkedinMemberId`, `scopes`, `tokenExpiresAt`) | `backend/prisma/schema.prisma` | ✅ ready, unused |
| `PublishAttempt` model (`provider` `'manual'`/`'linkedin'`, status, request/response, error) | `backend/prisma/schema.prisma` | ✅ ready |
| LinkedIn controller/service (`auth-url`, `callback`, `account`, `publish/:id`, `sync-status/:id`) | `backend/src/linkedin/` | 🔌 stubs return disabled state |
| Manual publish flow (`mark-manual-published` → status PUBLISHED + `PublishAttempt(provider:'manual')`) | `backend/src/content/posts.service.ts` | ✅ keep as fallback |
| Reserved env vars `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` / `LINKEDIN_REDIRECT_URI` | `backend/.env.example` | ✅ placeholders |
| Token encryption key `ENCRYPTION_KEY` (32-byte) | `backend/.env(.example)` | ✅ present, not yet used |
| Asset bytes on disk + stream route `GET /api/assets/:id/file` (`ASSET_STORAGE_DIR`, `storageKey`) | `backend/src/assets/` | ✅ feeds LinkedIn media upload |
| Settings → Connections page (disabled **Connect** button + manual-mode explainer) | `frontend/src/app/settings/connections/page.tsx` | 🔌 ready to wire |
| `linkedinApi` client (`getConnection`, etc.) | `frontend/src/lib/api/linkedin.ts` | ◑ extend |
| Lazy schedule sweep (SCHEDULED→PUBLISHED on list/get; no worker) | `backend/src/content/posts.service.ts`; `backend/src/scheduler/` (empty) | ◑ replace with a real worker |

## Prerequisites — LinkedIn Developer setup (one-time, manual)

1. Have a **LinkedIn Page** (required to create/verify an app). Create one if needed.
2. Create an app at <https://www.linkedin.com/developers/apps>, associate it with the Page,
   and complete **app verification** (the Page admin approves a verification link).
3. Under **Products**, click **Request access** for both (both are self-serve / instant):
   - **Sign In with LinkedIn using OpenID Connect** → adds scopes `openid`, `profile`, `email`.
   - **Share on LinkedIn** → adds scope `w_member_social` (create/modify/delete member posts).
4. Copy **Client ID** and **Client Secret** into `backend/.env`
   (`LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`).
5. Under **Auth → OAuth 2.0 settings**, add the **Authorized redirect URL**:
   `http://localhost:5000/api/linkedin/callback` (add the production URL later).

## OAuth & API reference (confirmed for personal posting)

- **Authorize:** `GET https://www.linkedin.com/oauth/v2/authorization`
  `?response_type=code&client_id=…&redirect_uri=…&state=<csrf>&scope=openid%20profile%20email%20w_member_social`
- **Token exchange:** `POST https://www.linkedin.com/oauth/v2/accessToken`
  (`grant_type=authorization_code`, code, redirect_uri, client_id, client_secret) →
  `{ access_token, expires_in (~60 days), refresh_token? }`. Refresh tokens are only issued
  to approved apps; otherwise the member re-connects when the token expires.
- **Member identity (author URN):** `GET https://api.linkedin.com/v2/userinfo` (Bearer) →
  `{ sub, name, email, picture }`. Author URN = `urn:li:person:{sub}`.
- **Publish (text):** `POST https://api.linkedin.com/rest/posts` with headers
  `Authorization: Bearer …`, `LinkedIn-Version: <YYYYMM, current>`, `X-Restli-Protocol-Version: 2.0.0`.
  Body: `{ author, commentary, visibility: "PUBLIC", distribution: { feedDistribution: "MAIN_FEED" }, lifecycleState: "PUBLISHED" }`.
- **Image post:** `POST https://api.linkedin.com/rest/images?action=initializeUpload` →
  `{ uploadUrl, image: "urn:li:image:…" }`; `PUT` the asset bytes to `uploadUrl`; then add
  `content.media = { id: <image urn> }` to the post body.
- **Document/carousel post (PDF):** `POST https://api.linkedin.com/rest/documents?action=initializeUpload`
  → upload bytes → reference the `urn:li:document:…` in `content.media`.
- **Rate limit:** ~100 posting calls/day/member — fine for personal use.

```mermaid
sequenceDiagram
  participant U as Owner
  participant FE as Frontend
  participant BE as Backend
  participant LI as LinkedIn
  U->>FE: Settings → Connect LinkedIn
  FE->>BE: GET /linkedin/auth-url
  BE-->>FE: authorization URL (+ state)
  FE->>LI: full-page redirect (consent)
  LI->>BE: GET /linkedin/callback?code&state
  BE->>LI: exchange code → access_token
  BE->>LI: GET /v2/userinfo (author URN)
  BE->>BE: upsert LinkedInAccount (encrypted token)
  BE-->>FE: redirect /settings/connections?connected=1
```

## Backend steps

1. **Config** — read `LINKEDIN_CLIENT_ID/SECRET/REDIRECT_URI`, a `LINKEDIN_API_VERSION`
   (e.g. `202506`), and `FRONTEND_BASE_URL` via `ConfigService`. Add them to `.env.example`
   (fix the stale `# Not needed for Phase 2` comment).
2. **Crypto util** — new `backend/src/common/crypto.ts`: AES-256-GCM encrypt/decrypt using
   `ENCRYPTION_KEY`. Used for `encryptedToken` / `encryptedRefresh`.
3. **`linkedin.service.ts`** — replace stubs:
   - `getAuthUrl()` → build the authorization URL; generate + persist a `state` (CSRF).
   - `handleCallback(code, state)` → verify state, exchange code, call `/v2/userinfo`,
     **upsert** `LinkedInAccount` (encrypt tokens; store `linkedinMemberId`, `displayName`,
     `scopes`, `tokenExpiresAt`), then redirect to `FRONTEND_BASE_URL/settings/connections?connected=1`.
   - `getAccount()` → `{ connected, displayName, memberId, scopes, expiresAt }` — **never the token**.
   - `disconnect()` → delete the row.
   - `getValidAccessToken()` → decrypt; refresh if near expiry and a refresh token exists,
     else throw a typed "needs reconnect" error.
   - `publish(postId)` → load post (+ attachments); get a valid token; for image/PDF
     attachments, read bytes from `ASSET_STORAGE_DIR/<storageKey>` and run the
     initializeUpload → PUT → URN flow; build the Posts API body; `POST /rest/posts`. On
     success: set `linkedinPostUrn`, `status=PUBLISHED`, `publishedAt`, and log
     `PublishAttempt(provider:'linkedin', SUCCESS, responseBody)`. On failure: log
     `PublishAttempt(... FAILED, errorMessage)`, set `status=FAILED`, surface the error.
4. **`linkedin.controller.ts`** — wire the real `auth-url`, `callback` (HTTP redirect),
   `account`, `disconnect`, and `publish/:id`.
5. **Scheduler (Phase-2 dependency)** — replace the lazy sweep with a real worker:
   `npm i @nestjs/schedule`, add a `@Cron` (every minute) that picks due `Schedule` rows
   (`PENDING`, `scheduledFor <= now`), marks them `DUE` (lock against double-fire), then —
   if connected — calls `linkedin.publish`, else completes via the manual path. Keep the
   sweep as a safety net.

## Frontend steps

1. **`lib/api/linkedin.ts`** — extend `linkedinApi` with `getAuthUrl()`, `disconnect()`,
   `publish(postId)` (keep `getConnection`).
2. **Settings → Connections** (`frontend/src/app/settings/connections/page.tsx`) — replace
   the disabled button: not-connected → **Connect LinkedIn** that does a full-page
   `window.location.assign(authUrl)`; connected → show name/scopes/expiry + **Disconnect**.
   Toast on `?connected=1`.
3. **Publish action** — in the editor and Posts hub status control
   (`frontend/src/components/posts/post-status-control.tsx`), add **Publish to LinkedIn**
   (shown when connected) beside the existing **Mark as published**. Success → show the live
   post link; failure or not-connected → fall back to the manual dialog. Reflect
   `PUBLISHING`/`FAILED` states in the status rail.
4. **Calendar** — once the worker is live, scheduled posts publish automatically; surface
   the resulting status/links.

## Security

- Encrypt tokens at rest (AES-256-GCM, `ENCRYPTION_KEY`); never send tokens to the frontend;
  store only scopes + expiry client-side. Delete tokens on disconnect. `state` param for
  CSRF. `PublishAttempt` logs request/response **without** raw tokens (already modeled).

## Verification

- **OAuth:** `GET /api/linkedin/auth-url` returns a real URL; complete consent; confirm a
  `LinkedInAccount` row exists with an **encrypted** token (unreadable in the DB).
- **Text post:** publish from the editor → appears on your LinkedIn feed; `linkedinPostUrn`
  stored; status → PUBLISHED.
- **Media post:** publish with an image and with a PDF (carousel) → media renders on LinkedIn.
- **Schedule:** set a near-future time → the worker publishes it without a manual refresh.
- **Disconnect:** row removed; publish now prompts to reconnect; manual fallback still works.

## Definition of done (Phase 2 exit criteria)

- Owner connects/disconnects LinkedIn from Settings; tokens stored encrypted.
- One-click publish of **text** and **image/document** posts from the editor.
- Scheduled posts **auto-publish** via the worker (or clearly fall back).
- Manual copy/paste + `mark-manual-published` retained as a permanent fallback.

## Risks

- App **verification via a LinkedIn Page** is required before scopes work.
- Without refresh-token approval, access tokens last ~60 days → surface expiry and prompt to
  reconnect.
- Keep the `LinkedIn-Version` header current; the Posts API evolves monthly.
