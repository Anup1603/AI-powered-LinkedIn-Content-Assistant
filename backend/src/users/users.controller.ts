import { Body, Controller, Get, Put } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  @ApiOkResponse({ description: 'Returns the current owner profile.' })
  getMe() {
    return this.usersService.getMe();
  }

  @Put('me')
  @ApiOkResponse({ description: 'Updates the current owner profile (name).' })
  updateMe(@Body() dto: UpdateUserDto) {
    return this.usersService.updateMe(dto);
  }
}
