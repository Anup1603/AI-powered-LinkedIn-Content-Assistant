import { ApiPropertyOptional } from '@nestjs/swagger';
import { AssetKind } from '@prisma/client';
import { Type } from 'class-transformer';
import { Allow, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';

export class UpdateAssetDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Attach/detach a post (empty string detaches)' })
  @IsOptional()
  @IsString()
  postId?: string;

  // Editable spec — an object on JSON requests, a JSON string on multipart.
  // Normalised in the service (mirrors CreateAssetDto handling).
  @ApiPropertyOptional({ description: 'Editable spec (cards/carousels)' })
  @Allow()
  config?: Record<string, unknown> | string;

  @ApiPropertyOptional({
    enum: AssetKind,
    description: 'Set when replacing the rendered file (multipart).',
  })
  @IsOptional()
  @IsEnum(AssetKind)
  kind?: AssetKind;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pageCount?: number;
}
