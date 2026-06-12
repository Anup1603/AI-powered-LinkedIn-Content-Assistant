import { Body, Controller, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { GeneratePostDto } from './dto/generate-post.dto';
import { RewriteDto } from './dto/rewrite.dto';
import { SuggestTopicsDto } from './dto/suggest-topics.dto';
import { VisualContentDto } from './dto/visual-content.dto';

@ApiTags('AI')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('generate-post')
  @ApiOkResponse({ description: 'Generates LinkedIn post variations using Gemini.' })
  generatePost(@Body() dto: GeneratePostDto) {
    return this.aiService.generatePost(dto);
  }

  @Post('rewrite')
  @ApiOkResponse({ description: 'Rewrites selected text using Gemini.' })
  rewrite(@Body() dto: RewriteDto) {
    return this.aiService.rewrite(dto);
  }

  @Post('suggest-topics')
  @ApiOkResponse({ description: 'Suggests content topics using brand and knowledge context.' })
  suggestTopics(@Body() dto: SuggestTopicsDto) {
    return this.aiService.suggestTopics(dto);
  }

  @Post('visual-content')
  @ApiOkResponse({ description: 'Generates copy for a branded visual template.' })
  generateVisualContent(@Body() dto: VisualContentDto) {
    return this.aiService.generateVisualContent(dto);
  }
}
