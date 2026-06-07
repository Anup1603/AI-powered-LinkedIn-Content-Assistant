# Testing Strategy

## Testing Goals

- Ensure content workflows do not lose user work.
- Ensure AI features return structured, usable outputs.
- Ensure scheduling and publishing are safe.
- Ensure LinkedIn failures are handled gracefully.
- Keep MVP testing focused but meaningful.

## Backend Tests

### Unit Tests

- ContentService post creation and status changes
- AIService prompt construction
- KnowledgeService chunking and retrieval
- LinkedInService request building
- SchedulerService due-post selection

### Integration Tests

- Post CRUD with database
- Generate and save variation
- Schedule post
- Manual publish fallback
- LinkedIn publish failure handling

## Frontend Tests

### Component Tests

- Editor toolbar actions
- Generate form validation
- Calendar event display
- Knowledge source list
- Settings connection status

### E2E Tests

Critical flows:

1. Create draft manually.
2. Generate AI draft and save.
3. Rewrite selected text.
4. Schedule a post.
5. Copy/export final post.
6. Mark post as manually published.

## AI Evaluation

Use a small test set of prompts:

- Founder story
- Educational post
- Hiring post
- Announcement
- Engagement post
- Personal brand post from resume context

Evaluate:

- Relevance
- Specificity
- Voice match
- Hallucination risk
- LinkedIn readability
- CTA quality

## Manual QA Checklist

- App loads without console errors.
- User can save work without losing editor content.
- Long posts do not break layout.
- Calendar handles rescheduling.
- Failed LinkedIn publish does not delete the post.
- AI errors show useful recovery options.
- Copy/export works even without LinkedIn connection.

## Pre-Launch MVP Checklist

- Backend test suite passes.
- Frontend build passes.
- E2E smoke flow passes.
- Environment variables documented.
- LinkedIn fallback tested.
- AI provider missing-key state tested.
- Database migration tested from empty database.
