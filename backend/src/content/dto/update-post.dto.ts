import { ApiPropertyOptional } from '@nestjs/swagger';
import { PostFormat, PostStatus, Tone } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdatePostDto {
  @ApiPropertyOptional({ example: 'Updated post title' })
  @IsOptional()
  @IsString()
  @MaxLength(160)
  title?: string;

  @ApiPropertyOptional({ enum: PostFormat })
  @IsOptional()
  @IsEnum(PostFormat)
  format?: PostFormat;

  @ApiPropertyOptional({ enum: Tone })
  @IsOptional()
  @IsEnum(Tone)
  tone?: Tone;

  @ApiPropertyOptional({ enum: PostStatus })
  @IsOptional()
  @IsEnum(PostStatus)
  status?: PostStatus;

  @ApiPropertyOptional({ example: 'Updated LinkedIn post draft content.' })
  @IsOptional()
  @IsString()
  @MinLength(1)
  content?: string;
}
