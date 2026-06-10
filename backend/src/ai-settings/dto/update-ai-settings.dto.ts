import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { PROVIDER_IDS } from '../../ai/providers/provider-registry';

export class UpdateAiSettingsDto {
  @ApiPropertyOptional({ enum: PROVIDER_IDS, example: 'gemini' })
  @IsOptional()
  @IsIn(PROVIDER_IDS)
  activeProvider?: string;

  @ApiPropertyOptional({ example: 'gemini-2.5-flash' })
  @IsOptional()
  @IsString()
  activeModel?: string;

  @ApiPropertyOptional({
    description: "A provider id, or 'none' to disable the fallback.",
    enum: [...PROVIDER_IDS, 'none'],
    example: 'groq',
  })
  @IsOptional()
  @IsIn([...PROVIDER_IDS, 'none'])
  fallbackProvider?: string;

  @ApiPropertyOptional({ example: 'llama-3.3-70b-versatile' })
  @IsOptional()
  @IsString()
  fallbackModel?: string;
}
