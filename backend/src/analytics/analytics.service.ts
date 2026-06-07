import { Injectable, NotFoundException } from '@nestjs/common';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { CreateManualMetricDto } from './dto/create-manual-metric.dto';

@Injectable()
export class AnalyticsService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async createManualMetric(postId: string, dto: CreateManualMetricDto) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException(`Post ${postId} was not found.`);
    }

    return this.prisma.manualMetric.create({
      data: {
        ...dto,
        capturedAt: dto.capturedAt ?? new Date(),
        postId,
      },
    });
  }

  async summary() {
    const owner = await this.ownerService.getOwner();
    const [postCounts, latestMetrics, aiUsage] = await Promise.all([
      this.prisma.post.groupBy({
        by: ['status'],
        where: { userId: owner.id },
        _count: true,
      }),
      this.prisma.manualMetric.findMany({
        where: {
          post: {
            userId: owner.id,
          },
        },
        orderBy: { capturedAt: 'desc' },
        take: 25,
      }),
      this.prisma.aIUsage.findMany({
        where: { userId: owner.id },
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
    ]);

    return {
      postCounts,
      latestMetrics,
      aiUsage,
      totals: latestMetrics.reduce(
        (acc, metric) => ({
          impressions: acc.impressions + (metric.impressions ?? 0),
          likes: acc.likes + (metric.likes ?? 0),
          comments: acc.comments + (metric.comments ?? 0),
          reposts: acc.reposts + (metric.reposts ?? 0),
        }),
        { impressions: 0, likes: 0, comments: 0, reposts: 0 },
      ),
    };
  }
}
