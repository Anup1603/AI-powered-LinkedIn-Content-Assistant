import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AssetKind, Prisma } from '@prisma/client';
import { existsSync } from 'fs';
import { unlink } from 'fs/promises';
import { join } from 'path';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { ASSET_DIR, APP_BASE_URL, type UploadedFileLike } from './assets.config';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';

@Injectable()
export class AssetsService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async create(file: UploadedFileLike | undefined, dto: CreateAssetDto) {
    if (!file) {
      throw new BadRequestException('No file was uploaded (field "file").');
    }
    const owner = await this.ownerService.getOwner();

    let config: Prisma.InputJsonValue | undefined;
    if (dto.config) {
      try {
        config = JSON.parse(dto.config) as Prisma.InputJsonValue;
      } catch {
        config = undefined;
      }
    }

    const created = await this.prisma.asset.create({
      data: {
        userId: owner.id,
        postId: dto.postId || null,
        kind: dto.kind,
        name: dto.name?.trim() || file.originalname,
        mimeType: file.mimetype,
        storageKey: file.filename,
        url: '',
        config,
        pageCount: dto.pageCount ?? null,
        sizeBytes: file.size,
      },
    });

    // The served URL is stored in the DB (per requirement).
    return this.prisma.asset.update({
      where: { id: created.id },
      data: { url: `${APP_BASE_URL}/api/assets/${created.id}/file` },
    });
  }

  async findAll(postId?: string, kind?: AssetKind) {
    const owner = await this.ownerService.getOwner();
    return this.prisma.asset.findMany({
      where: {
        userId: owner.id,
        postId: postId ?? undefined,
        kind: kind ?? undefined,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException(`Asset ${id} was not found.`);
    }
    return asset;
  }

  async getFile(id: string) {
    const asset = await this.findOne(id);
    const path = join(ASSET_DIR, asset.storageKey);
    if (!existsSync(path)) {
      throw new NotFoundException('Asset file is missing on disk.');
    }
    return { path, mimeType: asset.mimeType, name: asset.name };
  }

  async update(id: string, dto: UpdateAssetDto) {
    await this.findOne(id);
    return this.prisma.asset.update({
      where: { id },
      data: {
        name: dto.name,
        postId: dto.postId === undefined ? undefined : dto.postId || null,
        config:
          dto.config === undefined
            ? undefined
            : (dto.config as Prisma.InputJsonValue),
      },
    });
  }

  async remove(id: string) {
    const asset = await this.findOne(id);
    await unlink(join(ASSET_DIR, asset.storageKey)).catch(() => undefined);
    await this.prisma.asset.delete({ where: { id } });
    return { id, deleted: true };
  }
}
