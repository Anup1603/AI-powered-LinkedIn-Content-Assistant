import { Controller, Get, Query } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { CalendarService } from './calendar.service';
import { CalendarQueryDto } from './dto/calendar-query.dto';

@ApiTags('Calendar')
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get()
  @ApiOkResponse({ description: 'Returns scheduled posts grouped by date.' })
  findAll(@Query() query: CalendarQueryDto) {
    return this.calendarService.findAll(query);
  }
}
