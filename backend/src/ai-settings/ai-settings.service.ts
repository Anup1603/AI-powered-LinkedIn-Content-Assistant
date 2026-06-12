import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { buildCatalog } from '../ai/providers/provider-registry';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { UpdateAiSettingsDto } from './dto/update-ai-settings.dto';

interface AiSettingsWrite {
  activeProvider?: string;
  activeModel?: string;
  fallbackProvider?: string | null;
  fallbackModel?: string | null;
}

@Injectable()
export class AiSettingsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ownerService: OwnerService,
    private readonly config: ConfigService,
  ) {}

  async get() {
    const owner = await this.ownerService.getOwner();
    const settings = await this.prisma.aISettings.upsert({
      where: { userId: owner.id },
      update: {},
      create: { userId: owner.id },
    });
    return { settings, catalog: buildCatalog(this.config) };
  }

  async update(dto: UpdateAiSettingsDto) {
    const owner = await this.ownerService.getOwner();
    const data = this.normalize(dto);
    const settings = await this.prisma.aISettings.upsert({
      where: { userId: owner.id },
      update: data,
      create: { userId: owner.id, ...data },
    });
    return { settings, catalog: buildCatalog(this.config) };
  }

  /** Treat a 'none' fallback selection as clearing both fallback fields. */
  private normalize(dto: UpdateAiSettingsDto): AiSettingsWrite {
    const data: AiSettingsWrite = { ...dto };
    if (dto.fallbackProvider === 'none') {
      data.fallbackProvider = null;
      data.fallbackModel = null;
    }
    return data;
  }
}
