import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import {
  AiCompletion,
  AiProvider,
  ProviderCallConfig,
} from './ai-provider.interface';

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  usageMetadata?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
};

/**
 * Google Gemini via its native generateContent endpoint. Stateless — the key and
 * model come from the resolved ProviderCallConfig, not env.
 */
@Injectable()
export class GeminiProvider implements AiProvider {
  async complete(
    prompt: string,
    _feature: string,
    config: ProviderCallConfig,
  ): Promise<AiCompletion> {
    const { apiKey, model } = config;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature: 0.7,
          },
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      throw new ServiceUnavailableException({
        code: 'GEMINI_REQUEST_FAILED',
        message: 'Gemini API request failed.',
        details: errorText,
      });
    }

    const data = (await response.json()) as GeminiResponse;
    const text =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text ?? '')
        .join('\n')
        .trim() ?? '';

    return {
      text,
      usage: {
        provider: config.label,
        model,
        inputTokens: data.usageMetadata?.promptTokenCount,
        outputTokens: data.usageMetadata?.candidatesTokenCount,
        totalTokens: data.usageMetadata?.totalTokenCount,
      },
    };
  }
}
