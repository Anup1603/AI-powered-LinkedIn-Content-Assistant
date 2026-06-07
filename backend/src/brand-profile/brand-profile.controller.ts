import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { BrandProfileService } from './brand-profile.service';
import { UpdateBrandProfileDto } from './dto/update-brand-profile.dto';

@ApiTags('Brand Profile')
@Controller('brand-profile')
export class BrandProfileController {
  constructor(private readonly brandProfileService: BrandProfileService) {}

  @Get()
  @ApiOkResponse({ description: 'Returns the owner brand profile.' })
  get() {
    return this.brandProfileService.get();
  }

  @Put()
  @ApiOkResponse({ description: 'Updates brand profile details used by AI generation.' })
  update(@Body() dto: UpdateBrandProfileDto) {
    return this.brandProfileService.update(dto);
  }
}
