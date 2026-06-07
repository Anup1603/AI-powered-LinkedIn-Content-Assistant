import { Module } from '@nestjs/common';
import { VisualAssetsController } from './visual-assets.controller';
import { VisualAssetsService } from './visual-assets.service';

@Module({
  controllers: [VisualAssetsController],
  providers: [VisualAssetsService],
})
export class VisualAssetsModule {}
