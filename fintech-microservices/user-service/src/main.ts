import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from '@fintech/common';

async function bootstrap() {
  const logger = new Logger('UserService');
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  app.enableCors({
    origin: true,
    credentials: true,
  });

  app.setGlobalPrefix('users');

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
    .setTitle('FineTech User Service')
    .description(
      'User management microservice — Profiles, addresses, KYC verification',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Users', 'User profile management')
    .addTag('Addresses', 'User address management')
    .addTag('KYC', 'Know Your Customer verification')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('users/docs', app, document);

  const port = process.env.PORT || 3003;
  await app.listen(port);

  logger.log(`👤 User Service running on http://localhost:${port}`);
  logger.log(`📚 User Swagger at http://localhost:${port}/users/docs`);
}

bootstrap();
