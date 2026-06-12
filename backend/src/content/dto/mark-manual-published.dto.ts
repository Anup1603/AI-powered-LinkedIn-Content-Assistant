import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString, IsUrl } from 'class-validator';

export class MarkManualPublishedDto {
  @ApiPropertyOptional({ example: 'https://www.linkedin.com/feed/update/urn:li:activity:123' })
  @IsOptional()
  @IsUrl()
  manualPostUrl?: string;

  @ApiPropertyOptional({ example: '2026-06-10T09:30:00.000Z' })
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  publishedAt?: Date;

  @ApiPropertyOptional({ example: 'Published manually from copy button.' })
  @IsOptional()
  @IsString()
  notes?: string;
}
