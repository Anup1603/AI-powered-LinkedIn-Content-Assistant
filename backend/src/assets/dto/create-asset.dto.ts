import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AssetKind } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

export class CreateAssetDto {
  @ApiProperty({ enum: AssetKind })
  @IsEnum(AssetKind)
  kind: AssetKind;

  @ApiPropertyOptional({ example: 'Quote card' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Attach to a post' })
  @IsOptional()
  @IsString()
  postId?: string;

  @ApiPropertyOptional({ description: 'JSON-encoded editable spec (cards/carousels)' })
  @IsOptional()
  @IsString()
  config?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pageCount?: number;
}
