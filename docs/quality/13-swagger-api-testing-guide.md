# Swagger API Testing Guide

This guide explains how developers and testers can validate the Phase 1 backend using Swagger UI.

## Purpose

Use this document to test the complete Phase 1 backend workflow:

```text
Health check -> owner login -> brand profile -> knowledge source -> AI generation -> draft post -> schedule -> manual publish -> metrics
```

## Prerequisites

PostgreSQL should be running from Docker:

```powershell
docker compose up -d postgres
```

The backend database schema should be synced and seeded:

```powershell
cd backend
npm run prisma:push
npm run prisma:seed
```

The backend should be running:

```powershell
npm run dev
```

Open Swagger:

```text
http://localhost:5000/docs
```

## Test Data Notes

Phase 1 uses a single owner account.

Default test login:

```json
{
  "email": "owner@example.com",
  "password": "local-dev-password"
}
```

If these values change, check `backend/.env`.

## Recommended Test Order

Run endpoints in this order:

```text
Health
Login
Brand Profile
Knowledge Source
Process Knowledge
AI Generate
Create Post
Update Post
Schedule Post
Calendar
Manual Publish
Manual Metrics
Analytics Summary
Visual Assets
LinkedIn Placeholders
```

## 1. Health Check

Endpoint:

```text
GET /api/health
```

Expected result:

```json
{
  "status": "ok",
  "database": "connected"
}
```

## 2. Owner Login

Endpoint:

```text
POST /api/auth/login
```

Request:

```json
{
  "email": "owner@example.com",
  "password": "local-dev-password"
}
```

Expected result:

- `accessToken`
- `tokenType`
- `user`

The access token is a Phase 1 placeholder. Full auth is not implemented yet.

## 3. Brand Profile

First get the current profile:

```text
GET /api/brand-profile
```

Then update it:

```text
PUT /api/brand-profile
```

Request:

```json
{
  "headline": "Founder building AI-powered LinkedIn tools",
  "bio": "I write about AI, content systems, and founder lessons.",
  "audience": "Founders, creators, and professionals",
  "contentPillars": ["AI tools", "LinkedIn growth", "Founder lessons"],
  "voiceRules": "Clear, practical, specific, no hype.",
  "avoidRules": "Avoid fake metrics and exaggerated claims.",
  "brandColors": ["#0A66C2", "#111827", "#F8FAFC"]
}
```

Expected result:

- Updated brand profile
- `contentPillars` and `brandColors` saved as arrays

## 4. Knowledge Source

Create a source:

```text
POST /api/knowledge-sources
```

Request:

```json
{
  "type": "NOTES",
  "title": "My founder notes",
  "rawText": "I am building an AI-powered LinkedIn content assistant for creators and founders. The goal is to help users generate, edit, schedule, and manually publish better posts.",
  "summary": "Founder notes for AI LinkedIn content workflow."
}
```

Copy the returned `id`.

Process the source:

```text
POST /api/knowledge-sources/{id}/process
```

List sources:

```text
GET /api/knowledge-sources
```

Expected result:

- Source is listed
- Processed source has chunks

## 5. Generate AI Post

Endpoint:

```text
POST /api/ai/generate-post
```

Request:

```json
{
  "input": "I want to write about why founders should build simple AI tools before complex SaaS products.",
  "format": "THOUGHT_LEADERSHIP",
  "tone": "FOUNDER",
  "variationCount": 3,
  "useKnowledgeBase": true
}
```

Expected result:

- `variations`
- `usage`

If this fails, check:

- `GEMINI_API_KEY` in `backend/.env`
- `GEMINI_MODEL=gemini-2.5-flash`
- Internet access
- Gemini free-tier quota

## 6. Rewrite Text

Endpoint:

```text
POST /api/ai/rewrite
```

Request:

```json
{
  "text": "AI tools are useful but most people make them too complex.",
  "action": "IMPROVE",
  "tone": "PROFESSIONAL"
}
```

Expected result:

- `rewrittenText`
- `notes`
- `usage`

## 7. Suggest Topics

Endpoint:

```text
POST /api/ai/suggest-topics
```

Request:

```json
{
  "theme": "AI content workflow for founders",
  "count": 5
}
```

Expected result:

- `topics`
- `usage`

## 8. Create Draft Post

Endpoint:

```text
POST /api/posts
```

Request:

```json
{
  "title": "Simple AI tools first",
  "format": "THOUGHT_LEADERSHIP",
  "tone": "FOUNDER",
  "content": "Most founders do not need a complex SaaS product first. They need one painful workflow made easier."
}
```

Copy the returned post `id`.

Expected result:

- Post status is `DRAFT`
- Initial version is created

## 9. List And Read Posts

List posts:

```text
GET /api/posts
```

Read one post:

```text
GET /api/posts/{id}
```

Expected result:

- Post includes versions, schedule, publish attempts, assets, and metrics arrays

## 10. Update Draft

Endpoint:

```text
PUT /api/posts/{id}
```

Request:

```json
{
  "content": "Updated version of the LinkedIn post after editing.",
  "tone": "FOUNDER"
}
```

Expected result:

- Post content changes
- New version is added

## 11. Add Version

Endpoint:

```text
POST /api/posts/{id}/versions
```

Request:

```json
{
  "content": "Another saved version of the post.",
  "reason": "Improved hook and CTA"
}
```

Expected result:

- Current post content updates
- Version history includes the new entry

## 12. Schedule Post

Endpoint:

```text
POST /api/posts/{id}/schedule
```

Request:

```json
{
  "scheduledFor": "2026-06-10T09:30:00.000Z",
  "timezone": "Asia/Calcutta"
}
```

Expected result:

- Post status becomes `SCHEDULED`
- `scheduledFor` is set
- `schedule` object is created or updated

## 13. Calendar

Endpoint:

```text
GET /api/calendar
```

Expected result:

- Scheduled posts are returned
- Posts are grouped by date

## 14. Mark Manual Published

After copying and publishing manually on LinkedIn, test:

```text
POST /api/posts/{id}/mark-manual-published
```

Request:

```json
{
  "manualPostUrl": "https://www.linkedin.com/feed/update/urn:li:activity:123456789",
  "publishedAt": "2026-06-10T10:00:00.000Z",
  "notes": "Published manually from LinkedIn."
}
```

Expected result:

- Post status becomes `PUBLISHED`
- `manualPostUrl` is saved
- Manual publish attempt is added

## 15. Manual Metrics

Endpoint:

```text
POST /api/posts/{id}/manual-metrics
```

Request:

```json
{
  "impressions": 1200,
  "likes": 80,
  "comments": 12,
  "reposts": 4,
  "notes": "Metrics copied manually from LinkedIn."
}
```

Expected result:

- Manual metric record is created

Then test:

```text
GET /api/analytics/summary
```

Expected result:

- Post counts
- Latest metrics
- AI usage
- Metric totals

## 16. Visual Assets

Quote card:

```text
POST /api/visual-assets/quote-card
```

Request:

```json
{
  "postId": "paste-post-id-here",
  "quote": "Useful content starts with one honest point of view.",
  "attribution": "LinkedIn Content Assistant",
  "accentColor": "#0A66C2"
}
```

Banner:

```text
POST /api/visual-assets/banner
```

Request:

```json
{
  "postId": "paste-post-id-here",
  "title": "AI-powered LinkedIn workflow",
  "subtitle": "Draft, edit, schedule, publish manually.",
  "accentColor": "#0A66C2"
}
```

Expected result:

- Visual asset metadata is stored
- URL uses a `local-template://` placeholder

## 17. LinkedIn Placeholders

These endpoints should return Phase 1 disabled/manual-flow messages:

```text
GET /api/linkedin/account
GET /api/linkedin/auth-url
POST /api/linkedin/publish/{postId}
POST /api/linkedin/sync-status/{postId}
```

Expected result:

- No real LinkedIn publishing happens
- Response points user toward manual copy/publish flow

## Common Issues

### Database Connection Fails

Check Docker:

```powershell
docker compose ps postgres
```

Check that `backend/.env` `DATABASE_URL` matches `.docker/.env`.

### Gemini Request Fails

Check:

- `GEMINI_API_KEY` exists in `backend/.env`
- `GEMINI_MODEL=gemini-2.5-flash`
- Gemini quota has not been exhausted
- Internet access is available

### Swagger Opens But Endpoint Fails

Check backend terminal logs. Validation errors usually mean the JSON body has an invalid enum, missing required field, or extra field that is not allowed.

## Completion Criteria

The backend passes Phase 1 manual testing when:

- Health check returns `ok`
- Brand profile can be updated
- Knowledge source can be created and processed
- Gemini can generate at least one post variation
- Draft post can be created and updated
- Draft can be scheduled
- Calendar shows scheduled post
- Post can be marked manually published
- Manual metrics can be saved
- Analytics summary returns totals
