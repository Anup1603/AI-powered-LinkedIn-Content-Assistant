import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AiSettingsService } from './ai-settings.service';
import { UpdateAiSettingsDto } from './dto/update-ai-settings.dto';

@ApiTags('AI Settings')
@Controller('ai-settings')
export class AiSettingsController {
  constructor(private readonly aiSettingsService: AiSettingsService) {}

  @Get()
  @ApiOkResponse({
    description:
      'Returns the active AI provider/model settings and the provider catalog (with a configured flag per provider).',
  })
  get() {
    return this.aiSettingsService.get();
  }

  @Put()
  @ApiOkResponse({
    description: 'Updates the active AI provider/model and optional fallback.',
  })
  update(@Body() dto: UpdateAiSettingsDto) {
    return this.aiSettingsService.update(dto);
  }
}
