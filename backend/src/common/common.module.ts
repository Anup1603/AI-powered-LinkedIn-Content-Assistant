import { Global, Module } from '@nestjs/common';
import { OwnerService } from './owner.service';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService, OwnerService],
  exports: [PrismaService, OwnerService],
})
export class CommonModule {}
