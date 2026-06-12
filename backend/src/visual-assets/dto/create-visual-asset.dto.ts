import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsHexColor, IsObject, IsOptional, IsString, IsUrl } from 'class-validator';

export class CreateQuoteCardDto {
  @ApiPropertyOptional({ example: 'post-id' })
  @IsOptional()
  @IsString()
  postId?: string;

  @ApiProperty({ example: 'Useful content starts with one honest point of view.' })
  @IsString()
  quote: string;

  @ApiPropertyOptional({ example: 'LinkedIn Content Assistant' })
  @IsOptional()
  @IsString()
  attribution?: string;

  @ApiPropertyOptional({ example: '#0A66C2' })
  @IsOptional()
  @IsHexColor()
  accentColor?: string;

  @ApiPropertyOptional({ example: { template: 'clean-blue' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class CreateBannerDto {
  @ApiPropertyOptional({ example: 'post-id' })
  @IsOptional()
  @IsString()
  postId?: string;

  @ApiProperty({ example: 'AI-powered LinkedIn workflow' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Draft, edit, schedule, publish manually.' })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiPropertyOptional({ example: '#0A66C2' })
  @IsOptional()
  @IsHexColor()
  accentColor?: string;

  @ApiPropertyOptional({ example: { template: 'simple-banner' } })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

export class CreateAiImageDto {
  @ApiPropertyOptional({ example: 'post-id' })
  @IsOptional()
  @IsString()
  postId?: string;

  @ApiProperty({ example: 'A clean desk setup for writing LinkedIn content.' })
  @IsString()
  prompt: string;

  @ApiPropertyOptional({ example: 'https://example.com/generated-image.png' })
  @IsOptional()
  @IsUrl()
  url?: string;
}
