import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsOptional, IsString } from 'class-validator';

export class SchedulePostDto {
  @ApiProperty({ example: '2026-06-10T09:30:00.000Z' })
  @Type(() => Date)
  @IsDate()
  scheduledFor: Date;

  @ApiPropertyOptional({ example: 'Asia/Calcutta' })
  @IsOptional()
  @IsString()
  timezone?: string;
}
