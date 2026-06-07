# API Specification

Base path: `/api`

This API spec assumes a NestJS backend and Axios-based Next.js frontend.

## Auth

### POST /auth/login

Personal MVP can use a simple owner login.

Request:

```json
{
  "email": "user@example.com",
  "password": "password"
}
```

Response:

```json
{
  "accessToken": "jwt",
  "user": {
    "id": "user-id",
    "email": "user@example.com"
  }
}
```

## Brand Profile

### GET /brand-profile

Returns the user's personal brand profile.

### PUT /brand-profile

Updates brand profile, content pillars, tone rules, brand colors, and logo.

## Knowledge Base

### POST /knowledge-sources

Creates a source from pasted text, URL text, or uploaded document metadata.

### GET /knowledge-sources

Lists all sources.

### GET /knowledge-sources/:id

Returns source detail and processing status.

### DELETE /knowledge-sources/:id

Soft deletes a source.

### POST /knowledge-sources/:id/process

Extracts text, chunks content, and creates embeddings.

## AI

### POST /ai/generate-post

Generates LinkedIn post variations.

Request:

```json
{
  "input": "I want to write about building AI tools for LinkedIn creators.",
  "format": "THOUGHT_LEADERSHIP",
  "tone": "FOUNDER",
  "variationCount": 3,
  "useKnowledgeBase": true
}
```

Response:

```json
{
  "variations": [
    {
      "label": "Direct",
      "content": "..."
    }
  ],
  "usage": {
    "provider": "gemini",
    "model": "gemini-flash",
    "inputTokens": 1200,
    "outputTokens": 800,
    "estimatedCostUsd": 0.01
  }
}
```

### POST /ai/rewrite

Rewrites selected text.

Request:

```json
{
  "text": "Selected text",
  "action": "SHORTEN",
  "tone": "PROFESSIONAL"
}
```

Allowed actions:

- REWRITE
- SHORTEN
- EXPAND
- IMPROVE
- REPHRASE
- CHANGE_TONE

### POST /ai/suggest-topics

Suggests content ideas from brand profile and knowledge base.

## Posts

### POST /posts

Creates a draft post.

### GET /posts

Query parameters:

- status
- format
- from
- to

### GET /posts/:id

Returns post detail.

### PUT /posts/:id

Updates post content and metadata.

### POST /posts/:id/versions

Stores a manual or AI-assisted version.

### POST /posts/:id/schedule

Schedules a post.

Request:

```json
{
  "scheduledFor": "2026-06-10T09:30:00.000Z"
}
```

### POST /posts/:id/archive

Archives a post.

## Calendar

### GET /calendar

Returns posts grouped by date.

Query parameters:

- from
- to
- status

## Visual Assets

### POST /visual-assets/quote-card

Creates a quote card from template settings.

### POST /visual-assets/banner

Creates a banner from template settings.

### POST /visual-assets/ai-image

Generates an AI image only when enabled.

## LinkedIn

### GET /linkedin/auth-url

Returns OAuth authorization URL.

### GET /linkedin/callback

Handles LinkedIn OAuth callback.

### GET /linkedin/account

Returns connected LinkedIn account status.

### DELETE /linkedin/account

Disconnects LinkedIn and deletes stored tokens.

### POST /linkedin/publish/:postId

Publishes a post immediately.

### POST /linkedin/sync-status/:postId

Checks or refreshes publish status where possible.

## Analytics

### POST /posts/:id/manual-metrics

Stores manually entered LinkedIn metrics.

### GET /analytics/summary

Returns basic content performance summary.

## Error Format

```json
{
  "error": {
    "code": "LINKEDIN_PERMISSION_DENIED",
    "message": "LinkedIn API permission is not available for this action.",
    "details": {}
  }
}
```
