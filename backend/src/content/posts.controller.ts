import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreatePostVersionDto } from './dto/create-post-version.dto';
import { CreatePostDto } from './dto/create-post.dto';
import { MarkManualPublishedDto } from './dto/mark-manual-published.dto';
import { PostQueryDto } from './dto/post-query.dto';
import { SchedulePostDto } from './dto/schedule-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsService } from './posts.service';

@ApiTags('Posts')
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Creates a new draft post.' })
  create(@Body() dto: CreatePostDto) {
    return this.postsService.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Lists posts with optional filters.' })
  findAll(@Query() query: PostQueryDto) {
    return this.postsService.findAll(query);
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Returns a post with versions, schedule, assets, and metrics.' })
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Put(':id')
  @ApiOkResponse({ description: 'Updates post content and metadata.' })
  update(@Param('id') id: string, @Body() dto: UpdatePostDto) {
    return this.postsService.update(id, dto);
  }

  @Post(':id/versions')
  @ApiOkResponse({ description: 'Creates a new version and updates current post content.' })
  createVersion(@Param('id') id: string, @Body() dto: CreatePostVersionDto) {
    return this.postsService.createVersion(id, dto);
  }

  @Post(':id/schedule')
  @ApiOkResponse({ description: 'Schedules a post for future manual or API publishing.' })
  schedule(@Param('id') id: string, @Body() dto: SchedulePostDto) {
    return this.postsService.schedule(id, dto);
  }

  @Post(':id/archive')
  @ApiOkResponse({ description: 'Archives a post.' })
  archive(@Param('id') id: string) {
    return this.postsService.archive(id);
  }

  @Post(':id/mark-manual-published')
  @ApiOkResponse({ description: 'Marks a manually copied LinkedIn post as published.' })
  markManualPublished(@Param('id') id: string, @Body() dto: MarkManualPublishedDto) {
    return this.postsService.markManualPublished(id, dto);
  }
}
