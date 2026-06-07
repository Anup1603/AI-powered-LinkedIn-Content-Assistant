import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PostFormat, Tone } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreatePostDto {
  @ApiPropertyOptional({ example: 'Post about building AI tools' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  title?: string;

  @ApiProperty({ enum: PostFormat, example: PostFormat.THOUGHT_LEADERSHIP })
  @IsEnum(PostFormat)
  format: PostFormat;

  @ApiProperty({ enum: Tone, example: Tone.FOUNDER })
  @IsEnum(Tone)
  tone: Tone;

  @ApiProperty({ example: 'Your LinkedIn post draft content.' })
  @IsString()
  @MinLength(1)
  content: string;
}
