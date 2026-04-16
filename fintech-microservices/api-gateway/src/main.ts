import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from '@fintech/common';

async function bootstrap() {
  const logger = new Logger('ApiGateway');
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // ─── CORS ───
  app.enableCors({
    origin: process.env.CORS_ORIGINS?.split(',') || [
      'http://localhost:3000',
      'http://localhost:5173',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
  });

  // ─── Global Prefix ───
  app.setGlobalPrefix('api');

  // ─── Global Pipes ───
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ─── Global Filters ───
  app.useGlobalFilters(new HttpExceptionFilter());

  // ─── Swagger Documentation ───
  const config = new DocumentBuilder()
    .setTitle('FineTech API Gateway')
    .setDescription(
      'FineTech Microservices API Gateway — Routes requests to auth, payment, and user microservices',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Gateway', 'API Gateway endpoints and service discovery')
    .addTag('Auth', 'Authentication and authorization (proxied to auth-service)')
    .addTag('Payments', 'Payment processing (proxied to payment-service)')
    .addTag('Users', 'User management (proxied to user-service)')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = process.env.GATEWAY_PORT || 3000;
  await app.listen(port);

  logger.log(`🚀 API Gateway running on http://localhost:${port}`);
  logger.log(`📚 Swagger docs at http://localhost:${port}/api/docs`);
  logger.log(`🔍 Service discovery at http://localhost:${port}/api`);
}

bootstrap();
