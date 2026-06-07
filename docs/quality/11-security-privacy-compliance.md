# Security, Privacy, and Compliance

## Security Goals

- Protect LinkedIn tokens.
- Protect personal knowledge base documents.
- Avoid accidental publishing.
- Avoid leaking private user data to AI providers without user awareness.
- Prepare for future SaaS compliance needs.

## MVP Security Requirements

- Store secrets only in environment variables.
- Encrypt LinkedIn access tokens before database storage.
- Never send LinkedIn tokens to the frontend.
- Validate all API inputs.
- Require explicit user confirmation before publishing.
- Log AI usage without storing unnecessary sensitive prompt data.
- Allow deletion of knowledge sources.

## AI Privacy

The app may send user content, notes, documents, and brand profile data to AI providers.

Required controls:

- Show which provider is active.
- Allow AI provider to be changed.
- Avoid sending full documents when only relevant chunks are needed.
- Keep local/Ollama option for sensitive content experiments.
- Document whether free-tier providers may use data for product improvement.

## LinkedIn Compliance

- Use official LinkedIn APIs.
- Do not scrape LinkedIn.
- Do not automate browser posting.
- Do not auto-comment or auto-engage without user review.
- Respect API rate limits and permission boundaries.
- Keep manual publishing fallback.

## Data Retention

MVP:

- Allow user to delete drafts.
- Allow user to delete uploaded knowledge sources.
- Allow user to disconnect LinkedIn.

Future SaaS:

- Account deletion
- Workspace deletion
- Export data
- Data retention settings
- Audit logs

## Threats and Mitigations

| Threat | Mitigation |
|---|---|
| Token theft | Encrypt tokens, restrict logs, backend-only access |
| Prompt injection from uploaded docs | Treat knowledge sources as untrusted context |
| Hallucinated claims | Require review, prompt AI not to invent facts |
| Accidental publishing | Confirmation step and status checks |
| Cost spike | Usage limits and cost tracking |
| API abuse | Rate limiting and auth |

## Future Production Requirements

- HTTPS everywhere
- Secure cookies/session handling
- Rate limiting
- Centralized logging
- Backups
- Role-based access control
- Billing and quota enforcement
- Privacy policy
- Terms of service
- Incident response process
