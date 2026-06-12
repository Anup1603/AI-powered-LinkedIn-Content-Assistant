import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Tone } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

export enum RewriteAction {
  REWRITE = 'REWRITE',
  SHORTEN = 'SHORTEN',
  EXPAND = 'EXPAND',
  IMPROVE = 'IMPROVE',
  REPHRASE = 'REPHRASE',
  CHANGE_TONE = 'CHANGE_TONE',
}

export class RewriteDto {
  @ApiProperty({ example: 'Selected text to improve.' })
  @IsString()
  @MinLength(1)
  text: string;

  @ApiProperty({ enum: RewriteAction, example: RewriteAction.SHORTEN })
  @IsEnum(RewriteAction)
  action: RewriteAction;

  @ApiPropertyOptional({ enum: Tone, example: Tone.PROFESSIONAL })
  @IsOptional()
  @IsEnum(Tone)
  tone?: Tone;
}
