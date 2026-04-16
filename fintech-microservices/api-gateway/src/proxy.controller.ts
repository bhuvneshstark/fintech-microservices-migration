import {
  Controller,
  All,
  Req,
  Res,
  HttpService,
  Logger,
  HttpStatus,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request, Response } from 'express';
import { firstValueFrom } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ApiTags, ApiExcludeEndpoint } from '@nestjs/swagger';

interface ServiceRoute {
  path: string;
  serviceUrl: string;
}

@ApiTags('Proxy')
@Controller()
export class ProxyController {
  private readonly logger = new Logger(ProxyController.name);

  private readonly serviceRoutes: ServiceRoute[] = [
    {
      path: 'auth',
      serviceUrl:
        this.configService.get<string>('AUTH_SERVICE_URL') ||
        'http://localhost:3001',
    },
    {
      path: 'payments',
      serviceUrl:
        this.configService.get<string>('PAYMENT_SERVICE_URL') ||
        'http://localhost:3002',
    },
    {
      path: 'users',
      serviceUrl:
        this.configService.get<string>('USER_SERVICE_URL') ||
        'http://localhost:3003',
    },
  ];

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Dynamic proxy — routes all sub-paths to the appropriate microservice.
   * Matches the first segment of the URL path to determine the target service.
   */
  @All('auth/*path')
  @ApiExcludeEndpoint()
  async proxyAuth(@Req() req: Request, @Res() res: Response) {
    await this.proxyRequest(req, res, 'auth');
  }

  @All('payments/*path')
  @ApiExcludeEndpoint()
  async proxyPayments(@Req() req: Request, @Res() res: Response) {
    await this.proxyRequest(req, res, 'payments');
  }

  @All('users/*path')
  @ApiExcludeEndpoint()
  async proxyUsers(@Req() req: Request, @Res() res: Response) {
    await this.proxyRequest(req, res, 'users');
  }

  /**
   * Core proxy method — forwards the request to the target microservice.
   */
  private async proxyRequest(
    req: Request,
    res: Response,
    servicePath: string,
  ): Promise<void> {
    const route = this.serviceRoutes.find((r) => r.path === servicePath);
    if (!route) {
      res.status(HttpStatus.NOT_FOUND).json({
        statusCode: 404,
        message: `Service '${servicePath}' not found`,
        error: 'Not Found',
      });
      return;
    }

    // Extract the sub-path after the service prefix
    const pathSegment = req.path.replace(`/api/${servicePath}`, '') || '/';
    const targetUrl = `${route.serviceUrl}/${servicePath}${pathSegment}`;

    const startTime = Date.now();

    this.logger.log(
      `Proxying ${req.method} ${req.path} → ${targetUrl}`,
    );

    try {
      const { data, headers, status } = await firstValueFrom(
        this.httpService.request({
          method: req.method as any,
          url: targetUrl,
          data: req.body,
          headers: {
            ...req.headers,
            host: new URL(route.serviceUrl).host,
            'X-Forwarded-For': req.ip,
            'X-Forwarded-Proto': req.protocol,
            'X-Request-Id': req.headers['x-request-id'] ||
              this.generateRequestId(),
          },
          params: req.query,
        }).pipe(
          map((response) => ({
            data: response.data,
            headers: response.headers,
            status: response.status,
          })),
          catchError((error) => {
            const errorResponse = error.response?.data || {
              statusCode: 500,
              message: 'Service unavailable',
              error: 'Bad Gateway',
            };
            const errorStatus = error.response?.status || 502;
            return [
              {
                data: errorResponse,
                headers: error.response?.headers || {},
                status: errorStatus,
              },
            ];
          }),
        ),
      );

      const responseTime = Date.now() - startTime;
      this.logger.log(
        `Proxy response: ${status} in ${responseTime}ms for ${req.method} ${req.path}`,
      );

      // Forward relevant headers
      if (headers['content-type']) {
        res.setHeader('Content-Type', headers['content-type']);
      }
      if (headers['x-request-id']) {
        res.setHeader('X-Request-Id', headers['x-request-id']);
      }
      res.setHeader('X-Response-Time', `${responseTime}ms`);

      res.status(status).json(data);
    } catch (error) {
      const responseTime = Date.now() - startTime;
      this.logger.error(
        `Proxy error for ${req.method} ${req.path}: ${error} (${responseTime}ms)`,
      );

      res.status(HttpStatus.BAD_GATEWAY).json({
        statusCode: 502,
        message: `Failed to reach ${servicePath} service`,
        error: 'Bad Gateway',
        path: req.path,
        timestamp: new Date().toISOString(),
      });
    }
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }
}
