# LinkedIn Integration Plan

LinkedIn integration should use official APIs and OAuth only. Do not scrape LinkedIn or automate browser posting.

## Official References

- LinkedIn API access overview: https://learn.microsoft.com/en-us/linkedin/shared/authentication/getting-access
- LinkedIn Marketing API permissions: https://learn.microsoft.com/en-us/linkedin/marketing/increasing-access
- LinkedIn Posts API: https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api

## MVP Publishing Strategy

Use a two-path strategy:

1. Official LinkedIn API publishing when app permissions allow it.
2. Manual copy/export fallback when API permissions are unavailable.

This prevents the whole product from being blocked by LinkedIn approval.

## OAuth Flow

```mermaid
sequenceDiagram
  participant User
  participant Frontend
  participant Backend
  participant LinkedIn
  participant DB

  User->>Frontend: Click Connect LinkedIn
  Frontend->>Backend: GET /linkedin/auth-url
  Backend-->>Frontend: Authorization URL
  Frontend->>LinkedIn: Redirect user
  LinkedIn->>Backend: OAuth callback with code
  Backend->>LinkedIn: Exchange code for token
  LinkedIn-->>Backend: Access token
  Backend->>DB: Store encrypted token
  Backend-->>Frontend: Connected status
```

## Required Capabilities

### Personal Profile Publishing

Likely required:

- OAuth app
- Member authorization
- Write permission such as `w_member_social`, subject to LinkedIn policy and product access

### Organization/Page Publishing

May require additional LinkedIn product access and approval.

### Analytics

May require additional permissions such as member or organization analytics access.

## Publishing Flow

```mermaid
flowchart TD
  A["User clicks Publish"] --> B["Validate post content"]
  B --> C["Check LinkedIn account connected"]
  C --> D["Check required permission"]
  D --> E["Send publish request"]
  E --> F{"Success?"}
  F -->|Yes| G["Store LinkedIn post URN and mark PUBLISHED"]
  F -->|No| H["Store failed publish attempt"]
  H --> I["Show copy/export fallback"]
```

## Scheduling Flow

1. User schedules a post.
2. Post status becomes SCHEDULED.
3. Scheduler finds due posts.
4. Scheduler locks post.
5. Backend publishes through LinkedIn API.
6. Post becomes PUBLISHED or FAILED.
7. User sees result in calendar.

## Token Security

- Encrypt access tokens at rest.
- Never expose tokens to frontend.
- Store scopes and expiry.
- Delete tokens when user disconnects.
- Log publish attempts without logging raw tokens.

## MVP Fallback

If publishing is blocked:

- Show final post in editor.
- Provide copy button.
- Provide image download for generated visual.
- Allow user to mark post as manually published.
- Store LinkedIn post URL manually after publishing.

## Integration Risks

- LinkedIn API approval may take time.
- Some APIs may be limited to approved partner programs.
- Permissions may differ for personal profile, organization page, analytics, and comments.
- Rate limits and API versions may change.

## Implementation Recommendation

Build the content workflow first. Add LinkedIn OAuth after draft/edit/schedule works. Keep manual copy/export in the MVP permanently as a resilience feature.
