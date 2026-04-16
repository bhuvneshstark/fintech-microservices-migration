import {
  Controller,
  Get,
  Post,
  UseGuards,
  Request,
  Body,
  HttpCode,
  HttpStatus,
  Query,
  Logger,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { Public, JwtAuthGuard, RolesGuard, RateLimit, ROLES_KEY, UserRole } from '@fintech/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { GoogleStrategy } from './strategies/google.strategy';
import { GithubStrategy } from './strategies/github.strategy';

@ApiTags('Auth')
@Controller()
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private readonly authService: AuthService) {}

  // ─── Registration ───

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @RateLimit({ ttl: 300, max: 5 })
  @ApiOperation({
    summary: 'Register a new user',
    description: 'Creates a new user account with email and password. Returns JWT access and refresh tokens.',
  })
  @ApiResponse({ status: 201, description: 'User registered successfully' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  @ApiResponse({ status: 429, description: 'Too many registration attempts' })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  // ─── Login ───

  @Post('login')
  @Public()
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  @RateLimit({ ttl: 60, max: 10 })
  @ApiOperation({
    summary: 'Login with email and password',
    description: 'Authenticates user credentials and returns JWT access and refresh tokens.',
  })
  @ApiResponse({ status: 200, description: 'Login successful' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  @ApiResponse({ status: 429, description: 'Too many login attempts' })
  async login(@Request() req: any) {
    return this.authService.login(req.user);
  }

  // ─── Refresh Token ───

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description: 'Exchanges a valid refresh token for new access and refresh tokens. Implements token rotation.',
  })
  @ApiResponse({ status: 200, description: 'Token refreshed successfully' })
  @ApiResponse({ status: 401, description: 'Invalid or expired refresh token' })
  async refreshToken(@Body() dto: RefreshTokenDto) {
    return this.authService.refreshToken(dto.refreshToken);
  }

  // ─── Logout ───

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Logout user',
    description: 'Revokes all refresh tokens for the authenticated user.',
  })
  @ApiResponse({ status: 200, description: 'Logged out successfully' })
  async logout(@Request() req: any) {
    await this.authService.logout(req.user.id);
    return { message: 'Logged out successfully' };
  }

  // ─── Profile ───

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Returns the profile of the currently authenticated user.',
  })
  @ApiResponse({ status: 200, description: 'User profile' })
  @ApiResponse({ status: 401, description: 'Not authenticated' })
  async getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user.id);
  }

  // ─── OAuth2 — Google ───

  @Get('google')
  @Public()
  @UseGuards(AuthGuard('google'))
  @ApiOperation({
    summary: 'Google OAuth2 login',
    description: 'Redirects to Google for authentication. Callback URL: /auth/google/callback',
  })
  @ApiExcludeEndpoint()
  googleAuth() {
    // Passport handles the redirect
  }

  @Get('google/callback')
  @Public()
  @UseGuards(AuthGuard('google'))
  @ApiOperation({
    summary: 'Google OAuth2 callback',
    description: 'Handles the callback from Google OAuth2 after successful authentication.',
  })
  @ApiExcludeEndpoint()
  googleAuthCallback(@Request() req: any) {
    return this.authService.oauthLogin(req.user);
  }

  // ─── OAuth2 — GitHub ───

  @Get('github')
  @Public()
  @UseGuards(AuthGuard('github'))
  @ApiOperation({
    summary: 'GitHub OAuth2 login',
    description: 'Redirects to GitHub for authentication. Callback URL: /auth/github/callback',
  })
  @ApiExcludeEndpoint()
  githubAuth() {
    // Passport handles the redirect
  }

  @Get('github/callback')
  @Public()
  @UseGuards(AuthGuard('github'))
  @ApiOperation({
    summary: 'GitHub OAuth2 callback',
    description: 'Handles the callback from GitHub OAuth2 after successful authentication.',
  })
  @ApiExcludeEndpoint()
  githubAuthCallback(@Request() req: any) {
    return this.authService.oauthLogin(req.user);
  }

  // ─── Admin: List Users ───

  @Get('users')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth()
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number (default: 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page (default: 20)' })
  @ApiOperation({
    summary: 'List all users (Admin only)',
    description: 'Returns a paginated list of all registered users. Requires ADMIN role.',
  })
  @ApiResponse({ status: 200, description: 'List of users' })
  @ApiResponse({ status: 403, description: 'Forbidden — requires ADMIN role' })
  async listUsers(
    @Request() req: any,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.authService.listUsers(
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
    );
  }
}

// Import ApiExcludeEndpoint separately (needed for OAuth callback decorators)
import { ApiExcludeEndpoint } from '@nestjs/swagger';
