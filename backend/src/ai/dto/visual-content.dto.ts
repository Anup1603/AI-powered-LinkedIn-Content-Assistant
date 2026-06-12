import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export type VisualTemplate = 'quote' | 'banner' | 'announcement' | 'carousel';

export class VisualContentDto {
  @ApiProperty({ enum: ['quote', 'banner', 'announcement', 'carousel'] })
  @IsIn(['quote', 'banner', 'announcement', 'carousel'])
  template: VisualTemplate;

  @ApiPropertyOptional({ example: 'Lessons from scaling a startup' })
  @IsOptional()
  @IsString()
  topic?: string;

  @ApiPropertyOptional({
    description:
      'Existing post body to base the visual on (used when no explicit topic is given).',
  })
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  content?: string;

  @ApiPropertyOptional({ minimum: 3, maximum: 10, example: 5 })
  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(10)
  slideCount?: number;
}
