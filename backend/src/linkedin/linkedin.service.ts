import { Injectable } from '@nestjs/common';

@Injectable()
export class LinkedinService {
  getAuthUrl() {
    return {
      enabled: false,
      authUrl: null,
      message: 'LinkedIn OAuth is not enabled in Phase 1. Use manual copy/publish flow.',
    };
  }

  callback() {
    return {
      connected: false,
      message: 'LinkedIn OAuth callback is reserved for a later phase.',
    };
  }

  getAccount() {
    return {
      connected: false,
      provider: 'linkedin',
      message: 'No LinkedIn account connection is required for Phase 1.',
    };
  }

  disconnect() {
    return {
      connected: false,
      message: 'No LinkedIn account was connected.',
    };
  }

  publish(postId: string) {
    return {
      postId,
      published: false,
      fallback: 'manual-copy',
      message: 'Direct LinkedIn publishing is not enabled. Copy the post manually and mark it published.',
    };
  }

  syncStatus(postId: string) {
    return {
      postId,
      synced: false,
      message: 'LinkedIn status sync is not enabled in Phase 1.',
    };
  }
}
