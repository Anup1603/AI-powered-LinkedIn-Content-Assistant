import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class SuggestTopicsDto {
  @ApiPropertyOptional({ example: 'AI productivity for founders' })
  @IsOptional()
  @IsString()
  theme?: string;

  @ApiPropertyOptional({ example: 10, minimum: 3, maximum: 20 })
  @IsOptional()
  @IsInt()
  @Min(3)
  @Max(20)
  count?: number;
}
