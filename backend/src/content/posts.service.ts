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
    await this.sweepDueScheduled(owner.id);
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
    await this.sweepOneIfDue(id);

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

    // Moving a post back to Draft clears its schedule/publish state so it does
    // not linger on the calendar or get re-published by the due sweep.
    const revertToDraft = dto.status === PostStatus.DRAFT;
    if (revertToDraft) {
      await this.prisma.schedule.deleteMany({ where: { postId: id } });
    }

    return this.prisma.post.update({
      where: { id },
      data: {
        ...dto,
        ...(revertToDraft ? { scheduledFor: null, publishedAt: null } : {}),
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

  // Flip every owner post whose scheduled time has passed to PUBLISHED. Phase 1
  // has no publishing cron, so this runs lazily whenever posts are listed.
  private async sweepDueScheduled(userId: string) {
    const now = new Date();
    const due = await this.prisma.post.findMany({
      where: {
        userId,
        status: PostStatus.SCHEDULED,
        scheduledFor: { lte: now },
      },
      select: { id: true, scheduledFor: true },
    });

    if (due.length === 0) {
      return;
    }

    await this.prisma.$transaction(
      due.flatMap((post) => [
        this.prisma.post.update({
          where: { id: post.id },
          data: {
            status: PostStatus.PUBLISHED,
            publishedAt: post.scheduledFor ?? now,
          },
        }),
        this.prisma.schedule.updateMany({
          where: { postId: post.id },
          data: { status: ScheduleStatus.COMPLETED },
        }),
      ]),
    );
  }

  // Single-post variant used when loading one post directly (e.g. the editor).
  private async sweepOneIfDue(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      select: { status: true, scheduledFor: true },
    });

    if (
      !post ||
      post.status !== PostStatus.SCHEDULED ||
      !post.scheduledFor ||
      post.scheduledFor > new Date()
    ) {
      return;
    }

    await this.prisma.$transaction([
      this.prisma.post.update({
        where: { id },
        data: {
          status: PostStatus.PUBLISHED,
          publishedAt: post.scheduledFor,
        },
      }),
      this.prisma.schedule.updateMany({
        where: { postId: id },
        data: { status: ScheduleStatus.COMPLETED },
      }),
    ]);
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
