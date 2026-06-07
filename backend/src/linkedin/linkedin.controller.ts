import { Controller, Delete, Get, Param, Post } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { LinkedinService } from './linkedin.service';

@ApiTags('LinkedIn')
@Controller('linkedin')
export class LinkedinController {
  constructor(private readonly linkedinService: LinkedinService) {}

  @Get('auth-url')
  @ApiOkResponse({ description: 'Returns OAuth URL when LinkedIn API is enabled. Phase 1 returns disabled state.' })
  getAuthUrl() {
    return this.linkedinService.getAuthUrl();
  }

  @Get('callback')
  @ApiOkResponse({ description: 'LinkedIn OAuth callback placeholder.' })
  callback() {
    return this.linkedinService.callback();
  }

  @Get('account')
  @ApiOkResponse({ description: 'Returns connected LinkedIn account status.' })
  getAccount() {
    return this.linkedinService.getAccount();
  }

  @Delete('account')
  @ApiOkResponse({ description: 'Disconnects LinkedIn account when enabled.' })
  disconnect() {
    return this.linkedinService.disconnect();
  }

  @Post('publish/:postId')
  @ApiOkResponse({ description: 'Publishing placeholder. Use manual copy flow in Phase 1.' })
  publish(@Param('postId') postId: string) {
    return this.linkedinService.publish(postId);
  }

  @Post('sync-status/:postId')
  @ApiOkResponse({ description: 'Status sync placeholder for later LinkedIn API phase.' })
  syncStatus(@Param('postId') postId: string) {
    return this.linkedinService.syncStatus(postId);
  }
}
