import { Injectable, Logger } from '@nestjs/common';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { KnowledgeService } from '../knowledge/knowledge.service';
import { GeneratePostDto } from './dto/generate-post.dto';
import { RewriteDto } from './dto/rewrite.dto';
import { SuggestTopicsDto } from './dto/suggest-topics.dto';
import { VisualContentDto } from './dto/visual-content.dto';
import { AiCompletion } from './providers/ai-provider.interface';
import { ProviderResolverService } from './providers/provider-resolver.service';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);

  constructor(
    private readonly resolver: ProviderResolverService,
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

    const result = await this.complete(prompt, 'generate-post');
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

    const result = await this.complete(prompt, 'rewrite');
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

    const result = await this.complete(prompt, 'suggest-topics');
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
        : dto.content?.trim()
          ? `Base the visual on this LinkedIn post; capture its core message:\n"""\n${dto.content.trim()}\n"""`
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

    const result = await this.complete(prompt, 'visual-content');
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

  /**
   * Run the prompt through the configured AI provider, with an optional free
   * fallback (e.g. Groq/Cerebras) when the primary fails — then log usage once,
   * provider-agnostically.
   */
  private async complete(
    prompt: string,
    feature: string,
  ): Promise<AiCompletion> {
    const { active, fallback } = await this.resolver.resolve();
    let result: AiCompletion;
    try {
      result = await active.provider.complete(prompt, feature, active.config);
    } catch (error) {
      if (fallback) {
        this.logger.warn(
          `Primary AI provider '${active.config.label}' failed for '${feature}'; retrying with fallback '${fallback.config.label}'.`,
        );
        result = await fallback.provider.complete(
          prompt,
          feature,
          fallback.config,
        );
      } else {
        throw error;
      }
    }

    await this.logUsage(result, feature);
    return result;
  }

  private async logUsage(
    result: AiCompletion,
    feature: string,
  ): Promise<void> {
    const owner = await this.ownerService.getOwner();
    await this.prisma.aIUsage.create({
      data: {
        userId: owner.id,
        provider: result.usage.provider,
        model: result.usage.model,
        feature,
        inputTokens: result.usage.inputTokens,
        outputTokens: result.usage.outputTokens,
        metadata: {
          provider: result.usage.provider,
          model: result.usage.model,
          inputTokens: result.usage.inputTokens,
          outputTokens: result.usage.outputTokens,
          totalTokens: result.usage.totalTokens,
        },
      },
    });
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
