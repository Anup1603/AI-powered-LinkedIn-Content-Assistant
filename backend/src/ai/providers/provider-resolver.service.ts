import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OwnerService } from '../../common/owner.service';
import { PrismaService } from '../../common/prisma.service';
import {
  AiProvider,
  ProviderCallConfig,
} from './ai-provider.interface';
import { GeminiProvider } from './gemini.provider';
import { OpenAiCompatibleProvider } from './openai-compatible.provider';
import { getProviderDef, ProviderDef } from './provider-registry';

export interface ResolvedProvider {
  provider: AiProvider;
  config: ProviderCallConfig;
}

/**
 * Picks the AI provider per request from the owner's saved AISettings, reading
 * keys from env via the provider registry. Replaces the old boot-time factory.
 */
@Injectable()
export class ProviderResolverService {
  private readonly logger = new Logger(ProviderResolverService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
    private readonly gemini: GeminiProvider,
    private readonly openaiCompatible: OpenAiCompatibleProvider,
  ) {}

  async resolve(): Promise<{
    active: ResolvedProvider;
    fallback: ResolvedProvider | null;
  }> {
    const owner = await this.ownerService.getOwner();
    const settings = await this.prisma.aISettings.upsert({
      where: { userId: owner.id },
      update: {},
      create: { userId: owner.id },
    });

    const active = this.build(
      settings.activeProvider,
      settings.activeModel,
      true,
    );

    let fallback: ResolvedProvider | null = null;
    if (settings.fallbackProvider) {
      if (settings.fallbackProvider === settings.activeProvider) {
        this.logger.warn(
          `Fallback provider matches the active provider ('${settings.activeProvider}'); fallback disabled.`,
        );
      } else {
        fallback = this.build(
          settings.fallbackProvider,
          settings.fallbackModel ?? undefined,
          false,
        );
        if (!fallback) {
          this.logger.warn(
            `Fallback provider '${settings.fallbackProvider}' is not configured; fallback disabled.`,
          );
        }
      }
    }

    return { active, fallback };
  }

  /**
   * Resolve one provider selection into a runnable provider + config.
   * For the active provider a missing key throws; for the fallback it returns null.
   */
  private build(
    providerId: string,
    model: string | undefined,
    isActive: true,
  ): ResolvedProvider;
  private build(
    providerId: string,
    model: string | undefined,
    isActive: false,
  ): ResolvedProvider | null;
  private build(
    providerId: string,
    model: string | undefined,
    isActive: boolean,
  ): ResolvedProvider | null {
    const def = getProviderDef(providerId);
    if (!def) {
      if (isActive) {
        throw new BadRequestException(`Unknown AI provider '${providerId}'.`);
      }
      return null;
    }

    const apiKey = this.config.get<string>(def.apiKeyEnv);
    if (!apiKey) {
      if (isActive) {
        throw new BadRequestException(
          `Provider '${def.label}' is not configured — add ${def.apiKeyEnv} to backend/.env.`,
        );
      }
      return null;
    }

    return {
      provider: this.providerFor(def),
      config: {
        label: def.id,
        apiKey,
        model: model || def.defaultModel,
        baseUrl: def.baseUrl,
      },
    };
  }

  private providerFor(def: ProviderDef): AiProvider {
    return def.kind === 'gemini' ? this.gemini : this.openaiCompatible;
  }
}
