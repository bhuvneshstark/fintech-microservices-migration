import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Local Authentication Guard.
 * Validates credentials using Passport's local strategy.
 */
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  handleRequest(err: Error | null, user: any) {
    if (err || !user) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return user;
  }
}
