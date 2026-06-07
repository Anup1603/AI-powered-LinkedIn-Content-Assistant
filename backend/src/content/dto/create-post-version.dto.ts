import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MinLength } from 'class-validator';

export class CreatePostVersionDto {
  @ApiProperty({ example: 'Version content after editing.' })
  @IsString()
  @MinLength(1)
  content: string;

  @ApiPropertyOptional({ example: 'Manual edit' })
  @IsOptional()
  @IsString()
  reason?: string;
}
