import { BadRequestException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { KnowledgeService } from '../knowledge/knowledge.service';
import { GeneratePostDto } from './dto/generate-post.dto';
import { RewriteDto } from './dto/rewrite.dto';
import { SuggestTopicsDto } from './dto/suggest-topics.dto';
import { VisualContentDto } from './dto/visual-content.dto';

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

@Injectable()
export class AiService {
  constructor(
    private readonly configService: ConfigService,
    private readonly knowledgeService: KnowledgeService,
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async generatePost(dto: GeneratePostDto) {
    const variationCount = dto.variationCount ?? 3;
    const context = dto.useKnowledgeBase ? await this.knowledgeService.getContextSnippets(5) : [];
    const prompt = [
      'You are an expert LinkedIn ghostwriter.',
      'Generate JSON only. No markdown fences.',
      `Create ${variationCount} LinkedIn post variations.`,
      `Format: ${dto.format}. Tone: ${dto.tone}.`,
      'Each variation must have label, content, hook, cta, and hashtags fields.',
      'Do not invent personal achievements, clients, metrics, or employers.',
      context.length ? `Knowledge context:\n${context.map((item, index) => `[${index + 1}] ${item}`).join('\n\n')}` : '',
      `User input:\n${dto.input}`,
      'Return shape: {"variations":[{"label":"Direct","content":"...","hook":"...","cta":"...","hashtags":["#AI"]}]}',
    ]
      .filter(Boolean)
      .join('\n\n');

    const result = await this.callGemini(prompt, 'generate-post');
    const parsed = this.parseJson(result.text);

    return {
      variations: Array.isArray(parsed?.variations)
        ? parsed.variations
        : [
            {
              label: 'Generated',
              content: result.text,
            },
          ],
      usage: result.usage,
    };
  }

  async rewrite(dto: RewriteDto) {
    const prompt = [
      'You are editing a LinkedIn post.',
      `Action: ${dto.action}.`,
      dto.tone ? `Target tone: ${dto.tone}.` : '',
      'Return JSON only with rewrittenText and notes.',
      `Text:\n${dto.text}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const result = await this.callGemini(prompt, 'rewrite');
    const parsed = this.parseJson(result.text);

    return {
      rewrittenText: parsed?.rewrittenText ?? result.text,
      notes: parsed?.notes ?? [],
      usage: result.usage,
    };
  }

  async suggestTopics(dto: SuggestTopicsDto) {
    const count = dto.count ?? 10;
    const context = await this.knowledgeService.getContextSnippets(5);
    const prompt = [
      'Suggest LinkedIn content topics for the owner.',
      `Return JSON only with a topics array of ${count} items.`,
      'Each topic must include title, angle, format, and whyItWorks.',
      dto.theme ? `Theme: ${dto.theme}.` : '',
      context.length ? `Knowledge context:\n${context.join('\n\n')}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

    const result = await this.callGemini(prompt, 'suggest-topics');
    const parsed = this.parseJson(result.text);

    return {
      topics: Array.isArray(parsed?.topics) ? parsed.topics : [],
      rawText: Array.isArray(parsed?.topics) ? undefined : result.text,
      usage: result.usage,
    };
  }

  async generateVisualContent(dto: VisualContentDto) {
    const context = await this.knowledgeService.getContextSnippets(5);
    const prompt = [
      'You write concise, professional copy for LinkedIn branded visuals.',
      'Return JSON only. No markdown fences.',
      dto.topic
        ? `Topic: ${dto.topic}.`
        : 'Choose a strong, relevant professional topic.',
      dto.template === 'carousel'
        ? `Create exactly ${dto.slideCount ?? 5} short slides; each slide heading <= 6 words, body <= 18 words.`
        : 'Keep every field short enough to fit on a card.',
      context.length
        ? `Use this background where relevant:\n${context.join('\n\n')}`
        : '',
      `Return shape: ${this.visualShape(dto.template)}`,
      'No hashtags inside slide/card text.',
    ]
      .filter(Boolean)
      .join('\n\n');

    const result = await this.callGemini(prompt, 'visual-content');
    const parsed = this.parseJson(result.text);

    return {
      content: parsed ?? {},
      rawText: parsed ? undefined : result.text,
      usage: result.usage,
    };
  }

  private visualShape(template: VisualContentDto['template']) {
    switch (template) {
      case 'quote':
        return '{"quote":"...","attribution":"..."}';
      case 'banner':
        return '{"title":"...","subtitle":"..."}';
      case 'announcement':
        return '{"headline":"...","body":"...","cta":"..."}';
      case 'carousel':
      default:
        return '{"slides":[{"heading":"...","body":"..."}],"caption":"..."}';
    }
  }

  private async callGemini(prompt: string, feature: string) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    const model = this.configService.get<string>('GEMINI_MODEL') ?? 'gemini-2.5-flash';

    if (!apiKey) {
      throw new BadRequestException('GEMINI_API_KEY is not configured.');
    }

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
    const text = data.candidates?.[0]?.content?.parts?.map((part) => part.text ?? '').join('\n').trim() ?? '';
    const owner = await this.ownerService.getOwner();
    const usage = {
      provider: 'gemini',
      model,
      inputTokens: data.usageMetadata?.promptTokenCount,
      outputTokens: data.usageMetadata?.candidatesTokenCount,
      totalTokens: data.usageMetadata?.totalTokenCount,
    };

    await this.prisma.aIUsage.create({
      data: {
        userId: owner.id,
        provider: usage.provider,
        model: usage.model,
        feature,
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        metadata: usage,
      },
    });

    return {
      text,
      usage,
    };
  }

  private parseJson(text: string): any {
    const cleaned = text
      .replace(/^```json/i, '')
      .replace(/^```/i, '')
      .replace(/```$/i, '')
      .trim();

    try {
      return JSON.parse(cleaned);
    } catch {
      return null;
    }
  }
}
