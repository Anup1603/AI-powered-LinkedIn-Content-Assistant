import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateBrandProfileDto {
  @ApiPropertyOptional({ example: 'Founder building practical AI tools' })
  @IsOptional()
  @IsString()
  headline?: string;

  @ApiPropertyOptional({ example: 'I write about AI products, LinkedIn growth, and founder lessons.' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiPropertyOptional({ example: 'Founders and professionals who want better content workflows' })
  @IsOptional()
  @IsString()
  audience?: string;

  @ApiPropertyOptional({ example: ['AI tools', 'LinkedIn growth', 'Founder lessons'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  contentPillars?: string[];

  @ApiPropertyOptional({ example: 'Clear, practical, specific, not hype-heavy.' })
  @IsOptional()
  @IsString()
  voiceRules?: string;

  @ApiPropertyOptional({ example: 'Avoid fake metrics, exaggerated claims, and engagement bait.' })
  @IsOptional()
  @IsString()
  avoidRules?: string;

  @ApiPropertyOptional({ example: ['#0A66C2', '#111827', '#F8FAFC'], type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  brandColors?: string[];

  @ApiPropertyOptional({ example: 'https://example.com/logo.png' })
  @IsOptional()
  @IsUrl()
  logoUrl?: string;
}
