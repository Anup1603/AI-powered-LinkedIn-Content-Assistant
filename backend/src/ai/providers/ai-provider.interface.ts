/**
 * Pluggable AI provider abstraction.
 *
 * A provider does ONE thing: take a prompt + a resolved config (key/model/baseUrl),
 * call its upstream model, and return normalized text + token usage. It does NOT
 * read env, log usage, or touch the database — selection/resolution lives in the
 * ProviderResolverService and logging stays in AiService (one place, provider-agnostic).
 */

export interface AiUsage {
  /** Provider label written to AIUsage.provider, e.g. 'gemini' | 'groq' | 'cerebras'. */
  provider: string;
  /** Resolved model id actually used. */
  model: string;
  inputTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
}

export interface AiCompletion {
  text: string;
  usage: AiUsage;
}

/** Per-request, fully-resolved provider config (from registry + env + saved settings). */
export interface ProviderCallConfig {
  /** Provider id used as the usage label, e.g. 'groq'. */
  label: string;
  apiKey: string;
  model: string;
  /** Base URL for OpenAI-compatible providers (unused by Gemini native). */
  baseUrl?: string;
}

export interface AiProvider {
  complete(
    prompt: string,
    feature: string,
    config: ProviderCallConfig,
  ): Promise<AiCompletion>;
}
