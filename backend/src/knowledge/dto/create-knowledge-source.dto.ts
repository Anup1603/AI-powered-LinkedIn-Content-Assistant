import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { KnowledgeSourceType } from '@prisma/client';
import { IsEnum, IsOptional, IsString, IsUrl, MinLength } from 'class-validator';

export class CreateKnowledgeSourceDto {
  @ApiProperty({ enum: KnowledgeSourceType, example: KnowledgeSourceType.NOTES })
  @IsEnum(KnowledgeSourceType)
  type: KnowledgeSourceType;

  @ApiProperty({ example: 'Founder notes for LinkedIn posts' })
  @IsString()
  @MinLength(1)
  title: string;

  @ApiPropertyOptional({ example: 'https://example.com/source-article' })
  @IsOptional()
  @IsUrl()
  originalUrl?: string;

  @ApiPropertyOptional({ example: 'uploads/resume.pdf' })
  @IsOptional()
  @IsString()
  fileUrl?: string;

  @ApiPropertyOptional({ example: 'Raw pasted notes, resume text, or article content.' })
  @IsOptional()
  @IsString()
  rawText?: string;

  @ApiPropertyOptional({ example: 'Short summary of the source.' })
  @IsOptional()
  @IsString()
  summary?: string;
}
