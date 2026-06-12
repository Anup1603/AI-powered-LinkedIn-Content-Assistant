import { Body, Controller, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiTags } from '@nestjs/swagger';
import { CreateAiImageDto, CreateBannerDto, CreateQuoteCardDto } from './dto/create-visual-asset.dto';
import { VisualAssetsService } from './visual-assets.service';

@ApiTags('Visual Assets')
@Controller('visual-assets')
export class VisualAssetsController {
  constructor(private readonly visualAssetsService: VisualAssetsService) {}

  @Post('quote-card')
  @ApiCreatedResponse({ description: 'Creates metadata for a template-based quote card.' })
  createQuoteCard(@Body() dto: CreateQuoteCardDto) {
    return this.visualAssetsService.createQuoteCard(dto);
  }

  @Post('banner')
  @ApiCreatedResponse({ description: 'Creates metadata for a template-based banner.' })
  createBanner(@Body() dto: CreateBannerDto) {
    return this.visualAssetsService.createBanner(dto);
  }

  @Post('ai-image')
  @ApiCreatedResponse({ description: 'Stores an AI image placeholder. Real image generation is disabled for Phase 1.' })
  createAiImage(@Body() dto: CreateAiImageDto) {
    return this.visualAssetsService.createAiImage(dto);
  }
}
