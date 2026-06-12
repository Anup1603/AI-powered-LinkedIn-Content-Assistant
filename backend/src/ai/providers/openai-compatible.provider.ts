import {
  BadRequestException,
  Injectable,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  AiCompletion,
  AiProvider,
  ProviderCallConfig,
} from './ai-provider.interface';

type OpenAiChatResponse = {
  model?: string;
  choices?: Array<{
    message?: { content?: string };
  }>;
  usage?: {
    prompt_tokens?: number;
    completion_tokens?: number;
    total_tokens?: number;
  };
};

/**
 * Generic client for any OpenAI-compatible /chat/completions endpoint
 * (Groq, Cerebras, OpenRouter, DeepSeek, ...). Stateless — base URL, key, and
 * model come from the resolved ProviderCallConfig.
 */
@Injectable()
export class OpenAiCompatibleProvider implements AiProvider {
  async complete(
    prompt: string,
    _feature: string,
    config: ProviderCallConfig,
  ): Promise<AiCompletion> {
    const { apiKey, model, baseUrl, label } = config;

    if (!baseUrl) {
      throw new BadRequestException(
        `Provider '${label}' has no base URL configured.`,
      );
    }

    const url = `${baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new ServiceUnavailableException({
        code: 'AI_REQUEST_FAILED',
        message: 'AI provider request failed.',
        details: errorText,
      });
    }

    const data = (await response.json()) as OpenAiChatResponse;
    const text = (data.choices?.[0]?.message?.content ?? '').trim();

    return {
      text,
      usage: {
        provider: label,
        model: data.model ?? model,
        inputTokens: data.usage?.prompt_tokens,
        outputTokens: data.usage?.completion_tokens,
        totalTokens: data.usage?.total_tokens,
      },
    };
  }
}
