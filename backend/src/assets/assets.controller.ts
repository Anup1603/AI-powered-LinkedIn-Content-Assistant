import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiConsumes, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AssetKind } from '@prisma/client';
import type { Response } from 'express';
import { createReadStream } from 'fs';
import { AssetsService } from './assets.service';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { ASSET_DIR, MAX_UPLOAD_BYTES, type UploadedFileLike } from './assets.config';

@ApiTags('Assets')
@Controller('assets')
export class AssetsController {
  constructor(private readonly assetsService: AssetsService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @ApiOkResponse({ description: 'Uploads a file (image/PDF/PPTX/card) to local storage.' })
  @UseInterceptors(
    FileInterceptor('file', {
      dest: ASSET_DIR,
      limits: { fileSize: MAX_UPLOAD_BYTES },
    }),
  )
  create(@UploadedFile() file: UploadedFileLike, @Body() dto: CreateAssetDto) {
    return this.assetsService.create(file, dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Lists assets (optionally by post or kind).' })
  findAll(
    @Query('postId') postId?: string,
    @Query('kind') kind?: AssetKind,
  ) {
    return this.assetsService.findAll(postId, kind);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.assetsService.findOne(id);
  }

  @Get(':id/file')
  async file(@Param('id') id: string, @Res() res: Response) {
    const { path, mimeType, name } = await this.assetsService.getFile(id);
    res.setHeader('Content-Type', mimeType);
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${encodeURIComponent(name)}"`,
    );
    createReadStream(path).pipe(res);
  }

  @Put(':id')
  @ApiConsumes('application/json', 'multipart/form-data')
  @ApiOkResponse({
    description:
      'Updates an asset. Send multipart with a "file" to replace the rendered file in place (keeps the same id).',
  })
  @UseInterceptors(
    FileInterceptor('file', {
      dest: ASSET_DIR,
      limits: { fileSize: MAX_UPLOAD_BYTES },
    }),
  )
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAssetDto,
    @UploadedFile() file?: UploadedFileLike,
  ) {
    return this.assetsService.update(id, dto, file);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.assetsService.remove(id);
  }
}
