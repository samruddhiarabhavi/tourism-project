// ============================================================
// main.ts — Application Entry Point (Render Ready)
// ============================================================

import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app    = await NestFactory.create(AppModule);

  const cfg     = app.get(ConfigService);
  const port    = cfg.get<number>('PORT', 3000);
  const prefix  = cfg.get<string>('API_PREFIX', 'api/v1');
  const origins = cfg.get<string>('CORS_ORIGINS', '*').split(',');

  app.setGlobalPrefix(prefix);

  app.enableCors({
    origin: origins,
    methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
    allowedHeaders: ['Content-Type','Authorization','X-Requested-With'],
    credentials: true,
  });

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  //  IMPORTANT: Listen on 0.0.0.0 for Render deployment
  await app.listen(port, '0.0.0.0');
  logger.log(` Travel API running on port ${port}/${prefix}`);
  logger.log(` Environment: ${cfg.get('NODE_ENV', 'development')}`);
}

bootstrap();