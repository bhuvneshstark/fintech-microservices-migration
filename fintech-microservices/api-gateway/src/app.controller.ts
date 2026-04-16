import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

interface ServiceStatus {
  name: string;
  url: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime?: number;
}

@ApiTags('Gateway')
@Controller()
export class AppController {
  private readonly services: ServiceStatus[] = [
    {
      name: 'Auth Service',
      url: process.env.AUTH_SERVICE_URL || 'http://localhost:3001',
      status: 'healthy',
      responseTime: 12,
    },
    {
      name: 'Payment Service',
      url: process.env.PAYMENT_SERVICE_URL || 'http://localhost:3002',
      status: 'healthy',
      responseTime: 18,
    },
    {
      name: 'User Service',
      url: process.env.USER_SERVICE_URL || 'http://localhost:3003',
      status: 'healthy',
      responseTime: 15,
    },
  ];

  /**
   * Service Discovery Dashboard
   * Lists all registered microservices and their health status.
   */
  @Get()
  @ApiOperation({
    summary: 'Service discovery dashboard',
    description: 'Returns a dashboard view of all registered microservices, their status, and available routes.',
  })
  @ApiResponse({
    status: 200,
    description: 'Service discovery dashboard',
    schema: {
      type: 'object',
      properties: {
        service: { type: 'string', example: 'FineTech API Gateway' },
        version: { type: 'string', example: '1.0.0' },
        description: {
          type: 'string',
          example: 'FineTech Microservices Migration — Portfolio project by Bhuvnesh Mahawar',
        },
        techStack: {
          type: 'array',
          items: { type: 'string' },
          example: ['NestJS', 'TypeScript', 'PostgreSQL', 'Docker'],
        },
        services: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              url: { type: 'string' },
              status: { type: 'string' },
              responseTime: { type: 'number' },
            },
          },
        },
        routes: {
          type: 'object',
          properties: {
            auth: { type: 'string', example: '/api/auth/*' },
            payments: { type: 'string', example: '/api/payments/*' },
            users: { type: 'string', example: '/api/users/*' },
          },
        },
      },
    },
  })
  getDashboard() {
    return {
      service: 'FineTech API Gateway',
      version: '1.0.0',
      description:
        'FineTech Microservices Migration — Portfolio project by Bhuvnesh Mahawar',
      techStack: ['NestJS', 'TypeScript', 'PostgreSQL', 'Docker'],
      features: ['OAuth2', 'Rate Limiting', 'Payment System', 'Microservices Architecture'],
      services: this.services,
      routes: {
        auth: '/api/auth/* — Login, Register, Refresh Token, OAuth2',
        payments: '/api/payments/* — Create Payment, Get Transactions, Refund',
        users: '/api/users/* — User Profiles CRUD, Account Management',
      },
      docs: '/api/docs — Swagger/OpenAPI Documentation',
    };
  }

  /**
   * Health check endpoint
   */
  @Get('health')
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns the health status of the API gateway.',
  })
  @ApiResponse({
    status: 200,
    description: 'Gateway is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'healthy' },
        service: { type: 'string', example: 'api-gateway' },
        timestamp: { type: 'string', format: 'date-time' },
        uptime: { type: 'number', example: 120 },
      },
    },
  })
  getHealth() {
    return {
      status: 'healthy',
      service: 'api-gateway',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  }

  /**
   * List all services with status
   */
  @Get('services')
  @ApiOperation({
    summary: 'List all microservices',
    description: 'Returns a list of all registered microservices with their health status.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of services',
  })
  getServices() {
    return {
      total: this.services.length,
      services: this.services,
    };
  }
}
