import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PostFormat, Tone } from '@prisma/client';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class GeneratePostDto {
  @ApiProperty({ example: 'I want to write about building AI tools for LinkedIn creators.' })
  @IsString()
  @MinLength(3)
  input: string;

  @ApiProperty({ enum: PostFormat, example: PostFormat.THOUGHT_LEADERSHIP })
  @IsEnum(PostFormat)
  format: PostFormat;

  @ApiProperty({ enum: Tone, example: Tone.FOUNDER })
  @IsEnum(Tone)
  tone: Tone;

  @ApiPropertyOptional({ example: 3, minimum: 1, maximum: 5 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  variationCount?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  useKnowledgeBase?: boolean;
}
