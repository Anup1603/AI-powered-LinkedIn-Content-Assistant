import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') ?? 5000;

  app.setGlobalPrefix('api');
  app.enableCors({
    origin: [/^http:\/\/localhost:\d+$/],
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('LinkedIn AI Content Assistant API')
    .setDescription('Backend API for draft generation, editing, scheduling, and manual LinkedIn publishing workflows.')
    .setVersion('0.1.0')
    .addTag('Auth')
    .addTag('Health')
    .addTag('Brand Profile')
    .addTag('Knowledge Sources')
    .addTag('AI')
    .addTag('Posts')
    .addTag('Calendar')
    .addTag('Visual Assets')
    .addTag('LinkedIn')
    .addTag('Analytics')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(port);

  const baseUrl = `http://localhost:${port}`;
  logger.log(`Backend API: ${baseUrl}/api`);
  logger.log(`Swagger Docs: ${baseUrl}/docs`);
  logger.log(`Swagger JSON: ${baseUrl}/docs-json`);
  logger.log(`Health Check: ${baseUrl}/api/health`);
}

void bootstrap();
