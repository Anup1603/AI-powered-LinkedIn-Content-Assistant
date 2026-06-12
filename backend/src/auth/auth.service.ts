import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OwnerService } from '../common/owner.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly ownerService: OwnerService,
  ) {}

  async login(email: string, password: string) {
    const expectedEmail = this.configService.get<string>('OWNER_EMAIL') ?? 'owner@example.com';
    const expectedPassword = this.configService.get<string>('OWNER_PASSWORD') ?? 'local-dev-password';

    if (email !== expectedEmail || password !== expectedPassword) {
      throw new UnauthorizedException('Invalid owner credentials.');
    }

    const user = await this.ownerService.getOwner();

    return {
      accessToken: 'phase-1-local-owner-token',
      tokenType: 'development-placeholder',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    };
  }
}
