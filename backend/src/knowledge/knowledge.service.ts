import { Injectable, NotFoundException } from '@nestjs/common';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { CreateKnowledgeSourceDto } from './dto/create-knowledge-source.dto';

@Injectable()
export class KnowledgeService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreateKnowledgeSourceDto) {
    const owner = await this.ownerService.getOwner();

    return this.prisma.knowledgeSource.create({
      data: {
        ...dto,
        userId: owner.id,
      },
      include: { chunks: true },
    });
  }

  async findAll() {
    const owner = await this.ownerService.getOwner();

    return this.prisma.knowledgeSource.findMany({
      where: {
        userId: owner.id,
        deletedAt: null,
      },
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const source = await this.prisma.knowledgeSource.findFirst({
      where: {
        id,
        deletedAt: null,
      },
      include: {
        chunks: {
          orderBy: { chunkIndex: 'asc' },
        },
      },
    });

    if (!source) {
      throw new NotFoundException(`Knowledge source ${id} was not found.`);
    }

    return source;
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.knowledgeSource.update({
      where: { id },
      data: { deletedAt: new Date() },
    });
  }

  async process(id: string) {
    const source = await this.findOne(id);
    const text = source.rawText ?? source.summary ?? '';
    const chunks = this.chunkText(text);

    await this.prisma.knowledgeChunk.deleteMany({
      where: { sourceId: id },
    });

    if (chunks.length > 0) {
      await this.prisma.knowledgeChunk.createMany({
        data: chunks.map((content, chunkIndex) => ({
          sourceId: id,
          chunkIndex,
          content,
          metadata: { strategy: 'plain-text-1000-char-chunks' },
        })),
      });
    }

    return this.findOne(id);
  }

  async getContextSnippets(limit = 5) {
    const owner = await this.ownerService.getOwner();
    const chunks = await this.prisma.knowledgeChunk.findMany({
      where: {
        source: {
          userId: owner.id,
          deletedAt: null,
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    return chunks.map((chunk) => chunk.content);
  }

  private chunkText(text: string) {
    const normalized = text.trim();
    if (!normalized) {
      return [];
    }

    const chunks: string[] = [];
    for (let index = 0; index < normalized.length; index += 1000) {
      chunks.push(normalized.slice(index, index + 1000));
    }

    return chunks;
  }
}
