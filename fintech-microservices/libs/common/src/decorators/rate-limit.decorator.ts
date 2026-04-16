import { SetMetadata } from '@nestjs/common';

export const RATE_LIMIT_KEY = 'rate_limit';

export interface RateLimitOptions {
  ttl: number;
  max: number;
}

/**
 * Custom rate limit decorator.
 * Applies per-endpoint rate limiting configuration.
 *
 * @example
 * ```typescript
 * @RateLimit({ ttl: 60, max: 10 })
 * @Post('login')
 * async login() { ... }
 * ```
 */
export const RateLimit = (options: RateLimitOptions) =>
  SetMetadata(RATE_LIMIT_KEY, options);
