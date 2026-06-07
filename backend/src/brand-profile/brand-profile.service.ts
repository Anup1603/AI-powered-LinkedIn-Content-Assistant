import { Injectable } from '@nestjs/common';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { UpdateBrandProfileDto } from './dto/update-brand-profile.dto';

@Injectable()
export class BrandProfileService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async get() {
    const owner = await this.ownerService.getOwner();

    return this.prisma.brandProfile.upsert({
      where: { userId: owner.id },
      update: {},
      create: {
        userId: owner.id,
        contentPillars: [],
        brandColors: [],
      },
    });
  }

  async update(dto: UpdateBrandProfileDto) {
    const owner = await this.ownerService.getOwner();

    return this.prisma.brandProfile.upsert({
      where: { userId: owner.id },
      update: dto,
      create: {
        userId: owner.id,
        contentPillars: dto.contentPillars ?? [],
        brandColors: dto.brandColors ?? [],
        ...dto,
      },
    });
  }
}
