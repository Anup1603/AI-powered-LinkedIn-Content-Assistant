import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateAiImageDto, CreateBannerDto, CreateQuoteCardDto } from './dto/create-visual-asset.dto';

@Injectable()
export class VisualAssetsService {
  constructor(private readonly prisma: PrismaService) {}

  createQuoteCard(dto: CreateQuoteCardDto) {
    return this.prisma.visualAsset.create({
      data: {
        postId: dto.postId,
        type: 'QUOTE_CARD',
        url: this.templateUrl('quote-card', dto.quote),
        metadata: {
          quote: dto.quote,
          attribution: dto.attribution,
          accentColor: dto.accentColor,
          ...dto.metadata,
        },
      },
    });
  }

  createBanner(dto: CreateBannerDto) {
    return this.prisma.visualAsset.create({
      data: {
        postId: dto.postId,
        type: 'BANNER',
        url: this.templateUrl('banner', dto.title),
        metadata: {
          title: dto.title,
          subtitle: dto.subtitle,
          accentColor: dto.accentColor,
          ...dto.metadata,
        },
      },
    });
  }

  createAiImage(dto: CreateAiImageDto) {
    return this.prisma.visualAsset.create({
      data: {
        postId: dto.postId,
        type: 'AI_IMAGE_PLACEHOLDER',
        url: dto.url ?? this.templateUrl('ai-image-placeholder', dto.prompt),
        metadata: {
          prompt: dto.prompt,
          enabled: false,
          note: 'AI image generation is disabled for Phase 1. Store a generated URL here later if enabled.',
        },
      },
    });
  }

  private templateUrl(type: string, seed: string) {
    const slug = seed
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 48);

    return `local-template://${type}/${slug || 'asset'}`;
  }
}
