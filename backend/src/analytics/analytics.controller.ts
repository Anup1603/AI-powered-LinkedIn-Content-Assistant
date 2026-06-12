import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { CreateManualMetricDto } from './dto/create-manual-metric.dto';

@ApiTags('Analytics')
@Controller()
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Post('posts/:id/manual-metrics')
  @ApiCreatedResponse({ description: 'Stores manually copied LinkedIn metrics for a post.' })
  createManualMetric(@Param('id') id: string, @Body() dto: CreateManualMetricDto) {
    return this.analyticsService.createManualMetric(id, dto);
  }

  @Get('analytics/summary')
  @ApiOkResponse({ description: 'Returns a basic performance and AI usage summary.' })
  summary() {
    return this.analyticsService.summary();
  }
}
