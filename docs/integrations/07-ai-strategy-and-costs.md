# AI Strategy and Cost Plan

Pricing and model availability change frequently. Confirm official pricing before production launch. This document reflects the planning approach as of 2026-06-05.

## AI Principles

- Use AI to assist, not auto-publish without review.
- Keep provider selection configurable.
- Track token usage and estimated cost from day one.
- Use personal knowledge retrieval to reduce generic output.
- Prefer reusable visual templates over paid AI image generation.

## Recommended Provider Strategy

### MVP

Use Gemini API first because it has a free tier and low paid pricing. Good for ideation, drafts, variations, rewrites, and topic suggestions.

Official source: https://ai.google.dev/gemini-api/docs/pricing

### Quality Upgrade

Use OpenAI or Anthropic for final polish, premium rewrite, or difficult long-form transformation.

Official sources:

- OpenAI pricing: https://openai.com/api/pricing/
- Anthropic pricing: https://platform.claude.com/docs/en/about-claude/pricing

### Local/Free Experimentation

Use Ollama with local open-source models for brainstorming and low-risk experiments. This can reduce API cost but requires local hardware and may produce lower-quality LinkedIn writing.

## Provider Abstraction

The backend should expose one internal interface:

```ts
interface AIProvider {
  generatePost(input: GeneratePostInput): Promise<GeneratePostResult>;
  rewrite(input: RewriteInput): Promise<RewriteResult>;
  summarize(input: SummarizeInput): Promise<SummarizeResult>;
  embed(input: EmbedInput): Promise<EmbedResult>;
}
```

Provider implementations:

- GeminiProvider
- OpenAIProvider
- AnthropicProvider
- OllamaProvider

## AI Features

### Generation

Inputs:

- Topic
- Idea
- Notes
- URL/reference text
- Uploaded document text
- Content format
- Tone
- Target audience
- Personal knowledge context

Outputs:

- Multiple post variations
- Hook alternatives
- CTA suggestions
- Hashtag suggestions

### Editing

Actions:

- Rewrite
- Shorten
- Expand
- Improve
- Rephrase
- Change tone
- Make more specific
- Make less salesy

### Recommendations

Suggestions:

- Weekly topic ideas
- Content pillars
- Industry-specific prompts
- Repurposing ideas from knowledge base

## Knowledge Base and RAG

Use retrieval-augmented generation instead of fine-tuning.

Process:

1. Upload or paste source.
2. Extract text.
3. Split into chunks.
4. Create embeddings.
5. Retrieve top relevant chunks for each generation.
6. Include citations/internal source labels in the AI prompt.

MVP can store chunks in PostgreSQL and use a local/simple vector store. Later, move to pgvector.

## Cost Controls

- Limit variation count.
- Use cheaper model for initial drafts.
- Use expensive model only for final polish.
- Cache summaries of uploaded documents.
- Summarize long documents once.
- Track cost per feature and per post.
- Add daily/monthly generation limits.
- Keep image generation off by default.

## Estimated Personal MVP Cost

For personal use, text generation can often stay near zero on a free tier or under a few dollars monthly on low-cost paid APIs.

Example:

- 100 to 500 content generations per month
- Mostly text generation
- Template-based visuals
- Minimal AI image generation

Expected range:

- Local/Ollama: no API cost, hardware/electricity only
- Gemini free tier: potentially free within quota
- Paid low-cost model: often under USD 5/month for personal text-heavy use
- AI images: can increase cost quickly if used often

## Prompt Template Categories

- Thought leadership
- Storytelling
- Educational
- Hiring
- Announcement
- Engagement
- Founder lesson
- Product update
- Case study
- Personal reflection

## Safety Rules

- Do not invent personal achievements, employers, clients, or metrics.
- Do not claim experience unless present in the knowledge base or user input.
- Avoid fake testimonials.
- Avoid engagement bait that violates platform norms.
- Always require user review before publishing.

## First AI Milestone

Build one reliable text flow:

Input idea -> retrieve context -> generate three variations -> edit -> save draft.
