import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { CalendarQueryDto } from './dto/calendar-query.dto';

@Injectable()
export class CalendarService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async findAll(query: CalendarQueryDto) {
    const owner = await this.ownerService.getOwner();
    const where: Prisma.PostWhereInput = {
      userId: owner.id,
      status: query.status,
      scheduledFor:
        query.from || query.to
          ? {
              gte: query.from ? new Date(query.from) : undefined,
              lte: query.to ? new Date(query.to) : undefined,
            }
          : { not: null },
    };

    const posts = await this.prisma.post.findMany({
      where,
      include: { schedule: true },
      orderBy: { scheduledFor: 'asc' },
    });

    return {
      items: posts,
      groupedByDate: posts.reduce<Record<string, typeof posts>>((groups, post) => {
        const key = (post.scheduledFor ?? post.createdAt).toISOString().slice(0, 10);
        groups[key] = groups[key] ?? [];
        groups[key].push(post);
        return groups;
      }, {}),
    };
  }
}
