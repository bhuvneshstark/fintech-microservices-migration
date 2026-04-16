import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { ConfigService } from '@nestjs/config';
import { IOAuthUser } from '@fintech/common';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(private readonly configService: ConfigService) {
    super({
      clientID: configService.get<string>('GITHUB_CLIENT_ID', ''),
      clientSecret: configService.get<string>('GITHUB_CLIENT_SECRET', ''),
      callbackURL: configService.get<string>(
        'GITHUB_CALLBACK_URL',
        'http://localhost:3001/auth/github/callback',
      ),
      scope: ['user:email'],
    });
  }

  async validate(
    _accessToken: string,
    _refreshToken: string,
    profile: any,
  ): Promise<IOAuthUser> {
    const { displayName, emails, photos } = profile;
    const nameParts = displayName.split(' ');

    return {
      provider: 'github',
      providerId: profile.id.toString(),
      email: emails[0]?.value || `${profile.username}@github.com`,
      firstName: nameParts[0] || profile.username,
      lastName: nameParts[1] || '',
      avatarUrl: photos[0]?.value,
    };
  }
}
