import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  Logger,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import {
  hashPassword,
  comparePassword,
  IJwtPayload,
  ITokenResponse,
  IOAuthUser,
} from '@fintech/common';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Register a new user with email and password.
   */
  async register(dto: RegisterDto): Promise<ITokenResponse> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await hashPassword(dto.password);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName,
        lastName: dto.lastName,
        role: 'USER',
        status: 'ACTIVE',
        provider: 'local',
      },
    });

    this.logger.log(`New user registered: ${user.id} (${user.email})`);

    return this.generateTokens(user.id, user.email, user.role);
  }

  /**
   * Validate user credentials for local strategy login.
   */
  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      return null;
    }

    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return null;
    }

    if (user.status === 'SUSPENDED') {
      throw new ForbiddenException('Account has been suspended');
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { passwordHash: _, ...result } = user;
    return result;
  }

  /**
   * Login with validated user credentials — returns JWT tokens.
   */
  async login(user: any): Promise<ITokenResponse> {
    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        resource: 'auth',
        metadata: { email: user.email, provider: user.provider || 'local' },
      },
    });

    return this.generateTokens(user.id, user.email, user.role);
  }

  /**
   * Authenticate or create a user via OAuth2 provider (Google / GitHub).
   */
  async oauthLogin(oauthUser: IOAuthUser): Promise<ITokenResponse> {
    let user = await this.prisma.user.findUnique({
      where: { email: oauthUser.email },
      include: { oauthAccounts: true },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          email: oauthUser.email,
          passwordHash: await hashPassword(this.generateRandomPassword()),
          firstName: oauthUser.firstName,
          lastName: oauthUser.lastName,
          avatarUrl: oauthUser.avatarUrl,
          role: 'USER',
          status: 'ACTIVE',
          provider: oauthUser.provider,
          providerId: oauthUser.providerId,
          emailVerified: true,
          oauthAccounts: {
            create: {
              provider: oauthUser.provider,
              providerId: oauthUser.providerId,
            },
          },
        },
      });

      this.logger.log(`New OAuth user registered: ${user.id} via ${oauthUser.provider}`);
    } else {
      // Link OAuth account if not already linked
      const existingAccount = user.oauthAccounts.find(
        (a) => a.provider === oauthUser.provider,
      );
      if (!existingAccount) {
        await this.prisma.oAuthAccount.create({
          data: {
            userId: user.id,
            provider: oauthUser.provider,
            providerId: oauthUser.providerId,
          },
        });
      }
    }

    await this.prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'OAUTH_LOGIN',
        resource: 'auth',
        metadata: { provider: oauthUser.provider, providerId: oauthUser.providerId },
      },
    });

    return this.generateTokens(user.id, user.email, user.role);
  }

  /**
   * Refresh access token using a valid refresh token.
   */
  async refreshToken(refreshToken: string): Promise<ITokenResponse> {
    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked) {
      throw new UnauthorizedException('Invalid or revoked refresh token');
    }

    if (new Date() > storedToken.expiresAt) {
      await this.prisma.refreshToken.update({
        where: { id: storedToken.id },
        data: { isRevoked: true },
      });
      throw new UnauthorizedException('Refresh token has expired');
    }

    // Revoke the old refresh token (rotation)
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    return this.generateTokens(
      storedToken.user.id,
      storedToken.user.email,
      storedToken.user.role,
    );
  }

  /**
   * Logout — revoke all refresh tokens for the user.
   */
  async logout(userId: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: { userId, isRevoked: false },
      data: { isRevoked: true },
    });

    this.logger.log(`User logged out: ${userId}`);
  }

  /**
   * Get user profile by ID.
   */
  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        status: true,
        avatarUrl: true,
        phoneNumber: true,
        emailVerified: true,
        provider: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  /**
   * List all users (admin only).
   */
  async listUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          status: true,
          avatarUrl: true,
          emailVerified: true,
          provider: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data: users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  // ─── Private Helpers ───

  private async generateTokens(userId: string, email: string, role: string): Promise<ITokenResponse> {
    const accessPayload: IJwtPayload = { sub: userId, email, role };
    const refreshPayload: IJwtPayload = { sub: userId, email, role };

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET', 'default-access-secret'),
      expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRATION', '15m'),
    });

    const refreshToken = await this.jwtService.signAsync(refreshPayload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'default-refresh-secret'),
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
    });

    // Store refresh token in database
    const refreshExpiration = this.parseExpiration(
      this.configService.get<string>('JWT_REFRESH_EXPIRATION', '7d'),
    );

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId,
        expiresAt: refreshExpiration,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: this.parseSeconds(
        this.configService.get<string>('JWT_ACCESS_EXPIRATION', '15m'),
      ),
      tokenType: 'Bearer',
    };
  }

  private parseExpiration(expiration: string): Date {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) return new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // default 7d

    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { s: 1000, m: 60000, h: 3600000, d: 86400000 };
    return new Date(Date.now() + value * (multipliers[unit] || 60000));
  }

  private parseSeconds(expiration: string): number {
    const match = expiration.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // 15m default

    const value = parseInt(match[1], 10);
    const unit = match[2];
    const multipliers: Record<string, number> = { s: 1, m: 60, h: 3600, d: 86400 };
    return value * (multipliers[unit] || 60);
  }

  private generateRandomPassword(): string {
    return Math.random().toString(36).substring(2, 14) + Math.random().toString(36).substring(2, 14);
  }
}
