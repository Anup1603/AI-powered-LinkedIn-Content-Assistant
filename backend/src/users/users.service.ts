import { Injectable } from '@nestjs/common';
import type { User } from '@prisma/client';
import { OwnerService } from '../common/owner.service';
import { PrismaService } from '../common/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly ownerService: OwnerService,
    private readonly prisma: PrismaService,
  ) {}

  async getMe() {
    const owner = await this.ownerService.getOwner();
    return this.toProfile(owner);
  }

  async updateMe(dto: UpdateUserDto) {
    const owner = await this.ownerService.getOwner();
    const updated = await this.prisma.user.update({
      where: { id: owner.id },
      data: { name: dto.name },
    });
    return this.toProfile(updated);
  }

  // Email is intentionally read-only in Phase 1 (changing it implies auth +
  // verification). Never expose sensitive/credential fields.
  private toProfile(user: User) {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
