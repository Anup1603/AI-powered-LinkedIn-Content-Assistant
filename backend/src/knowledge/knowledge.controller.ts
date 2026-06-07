import { Body, Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CreateKnowledgeSourceDto } from './dto/create-knowledge-source.dto';
import { KnowledgeService } from './knowledge.service';

@ApiTags('Knowledge Sources')
@Controller('knowledge-sources')
export class KnowledgeController {
  constructor(private readonly knowledgeService: KnowledgeService) {}

  @Post()
  @ApiCreatedResponse({ description: 'Creates a knowledge source from pasted text or metadata.' })
  create(@Body() dto: CreateKnowledgeSourceDto) {
    return this.knowledgeService.create(dto);
  }

  @Get()
  @ApiOkResponse({ description: 'Lists active knowledge sources.' })
  findAll() {
    return this.knowledgeService.findAll();
  }

  @Get(':id')
  @ApiOkResponse({ description: 'Returns one knowledge source and its chunks.' })
  findOne(@Param('id') id: string) {
    return this.knowledgeService.findOne(id);
  }

  @Delete(':id')
  @ApiOkResponse({ description: 'Soft deletes a knowledge source.' })
  remove(@Param('id') id: string) {
    return this.knowledgeService.remove(id);
  }

  @Post(':id/process')
  @ApiOkResponse({ description: 'Chunks source text for lightweight MVP retrieval.' })
  process(@Param('id') id: string) {
    return this.knowledgeService.process(id);
  }
}
