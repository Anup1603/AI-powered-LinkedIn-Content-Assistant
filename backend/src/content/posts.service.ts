import { Injectable, NotFoundException } from '@nestjs/common';
import { PostStatus, Prisma, ScheduleStatus } from '@prisma/client';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { CreatePostVersionDto } from './dto/create-post-version.dto';
import { CreatePostDto } from './dto/create-post.dto';
import { MarkManualPublishedDto } from './dto/mark-manual-published.dto';
import { PostQueryDto } from './dto/post-query.dto';
import { SchedulePostDto } from './dto/schedule-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async create(dto: CreatePostDto) {
    const owner = await this.ownerService.getOwner();

    return this.prisma.post.create({
      data: {
        ...dto,
        userId: owner.id,
        versions: {
          create: {
            content: dto.content,
            reason: 'Initial draft',
          },
        },
      },
      include: this.include,
    });
  }

  async findAll(query: PostQueryDto) {
    const owner = await this.ownerService.getOwner();
    const where: Prisma.PostWhereInput = {
      userId: owner.id,
      status: query.status,
      format: query.format,
      scheduledFor:
        query.from || query.to
          ? {
              gte: query.from ? new Date(query.from) : undefined,
              lte: query.to ? new Date(query.to) : undefined,
            }
          : undefined,
    };

    return this.prisma.post.findMany({
      where,
      include: this.include,
      orderBy: [{ scheduledFor: 'asc' }, { updatedAt: 'desc' }],
    });
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: this.include,
    });

    if (!post) {
      throw new NotFoundException(`Post ${id} was not found.`);
    }

    return post;
  }

  async update(id: string, dto: UpdatePostDto) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: {
        ...dto,
        versions: dto.content
          ? {
              create: {
                content: dto.content,
                reason: 'Manual update',
              },
            }
          : undefined,
      },
      include: this.include,
    });
  }

  async createVersion(id: string, dto: CreatePostVersionDto) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: {
        content: dto.content,
        versions: {
          create: {
            content: dto.content,
            reason: dto.reason,
          },
        },
      },
      include: this.include,
    });
  }

  async schedule(id: string, dto: SchedulePostDto) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: {
        status: PostStatus.SCHEDULED,
        scheduledFor: dto.scheduledFor,
        schedule: {
          upsert: {
            create: {
              scheduledFor: dto.scheduledFor,
              timezone: dto.timezone,
            },
            update: {
              scheduledFor: dto.scheduledFor,
              timezone: dto.timezone,
              status: ScheduleStatus.PENDING,
            },
          },
        },
      },
      include: this.include,
    });
  }

  async archive(id: string) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: {
        status: PostStatus.ARCHIVED,
        archivedAt: new Date(),
      },
      include: this.include,
    });
  }

  async markManualPublished(id: string, dto: MarkManualPublishedDto) {
    await this.findOne(id);

    return this.prisma.post.update({
      where: { id },
      data: {
        status: PostStatus.PUBLISHED,
        publishedAt: dto.publishedAt ?? new Date(),
        manualPostUrl: dto.manualPostUrl,
        schedule: {
          upsert: {
            create: {
              scheduledFor: dto.publishedAt ?? new Date(),
              status: ScheduleStatus.COMPLETED,
            },
            update: {
              status: ScheduleStatus.COMPLETED,
            },
          },
        },
        publishAttempts: {
          create: {
            provider: 'manual',
            status: 'SUCCESS',
            responseBody: {
              manualPostUrl: dto.manualPostUrl,
              notes: dto.notes,
            },
          },
        },
      },
      include: this.include,
    });
  }

  private readonly include = {
    variations: true,
    versions: {
      orderBy: {
        createdAt: 'desc' as const,
      },
    },
    schedule: true,
    publishAttempts: {
      orderBy: {
        createdAt: 'desc' as const,
      },
    },
    visualAssets: true,
    metrics: {
      orderBy: {
        capturedAt: 'desc' as const,
      },
    },
  };
}
