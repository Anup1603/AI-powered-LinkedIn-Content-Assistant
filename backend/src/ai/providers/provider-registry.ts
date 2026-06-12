import { ConfigService } from '@nestjs/config';

/** How a provider is called: Gemini's native endpoint vs an OpenAI-compatible one. */
export type ProviderKind = 'gemini' | 'openai';

export interface ProviderModel {
  id: string;
  label: string;
}

export interface ProviderDef {
  id: string;
  label: string;
  kind: ProviderKind;
  /** Base URL for OpenAI-compatible providers (omit for Gemini native). */
  baseUrl?: string;
  /** Env var that holds this provider's API key. */
  apiKeyEnv: string;
  defaultModel: string;
  models: ProviderModel[];
}

/**
 * Known providers (scoped to the 3 free tiers in use). Add an entry + its
 * env key to support more — nothing else needs to change.
 */
export const PROVIDER_REGISTRY: ProviderDef[] = [
  {
    id: 'gemini',
    label: 'Google Gemini',
    kind: 'gemini',
    apiKeyEnv: 'GEMINI_API_KEY',
    defaultModel: 'gemini-2.5-flash',
    models: [
      { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash' },
      { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite' },
    ],
  },
  {
    id: 'groq',
    label: 'Groq',
    kind: 'openai',
    baseUrl: 'https://api.groq.com/openai/v1',
    apiKeyEnv: 'GROQ_API_KEY',
    defaultModel: 'llama-3.3-70b-versatile',
    models: [
      { id: 'llama-3.3-70b-versatile', label: 'Llama 3.3 70B Versatile' },
      { id: 'llama-3.1-8b-instant', label: 'Llama 3.1 8B Instant' },
    ],
  },
  {
    id: 'cerebras',
    label: 'Cerebras',
    kind: 'openai',
    baseUrl: 'https://api.cerebras.ai/v1',
    apiKeyEnv: 'CEREBRAS_API_KEY',
    defaultModel: 'llama-3.3-70b',
    models: [
      { id: 'llama-3.3-70b', label: 'Llama 3.3 70B' },
      { id: 'llama3.1-8b', label: 'Llama 3.1 8B' },
    ],
  },
];

export const PROVIDER_IDS = PROVIDER_REGISTRY.map((p) => p.id);

export function getProviderDef(id: string): ProviderDef | undefined {
  return PROVIDER_REGISTRY.find((p) => p.id === id);
}

/** A provider with whether its API key is present (safe to send to the UI). */
export interface CatalogEntry extends Omit<ProviderDef, 'apiKeyEnv'> {
  configured: boolean;
}

/** Build the UI catalog: each provider + a `configured` flag (never exposes keys). */
export function buildCatalog(config: ConfigService): CatalogEntry[] {
  return PROVIDER_REGISTRY.map(({ apiKeyEnv, ...rest }) => ({
    ...rest,
    configured: Boolean(config.get<string>(apiKeyEnv)),
  }));
}
