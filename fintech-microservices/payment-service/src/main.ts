import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from '@fintech/common';

async function bootstrap() {
  const logger = new Logger('PaymentService');
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.setGlobalPrefix('payments');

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

  app.useGlobalFilters(new HttpExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('FineTech Payment Service')
    .description(
      'Payment processing microservice — Stripe integration, payment methods, refunds',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Payments', 'Payment processing endpoints')
    .addTag('Transactions', 'Transaction history endpoints')
    .addTag('Payment Methods', 'Saved payment method management')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('payments/docs', app, document);

  const port = process.env.PORT || 3002;
  await app.listen(port);

  logger.log(`💳 Payment Service running on http://localhost:${port}`);
  logger.log(`📚 Payment Swagger at http://localhost:${port}/payments/docs`);
}

bootstrap();
