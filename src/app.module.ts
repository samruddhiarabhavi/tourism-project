import { CacheModule } from '@nestjs/cache-manager';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';

import { HttpExceptionFilter, LoggingMiddleware, ResponseInterceptor } from './common';
import { databaseConfig, redisConfig } from './config';

import { ActivitiesModule } from './activities';
import { AdminModule } from './admin';
import { AuthModule } from './auth';
import { CartModule } from './cart';
import { DestinationsModule } from './destinations';
import { DriverCarsModule } from './driver-cars';
import { HotelsModule } from './hotels';
import { PaymentModule } from './payment';
import { VehiclesModule } from './vehicles';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: databaseConfig,
    }),
    ThrottlerModule.forRoot([
      { name: 'short', ttl: 1000,  limit: 20  },
      { name: 'long',  ttl: 60000, limit: 200 },
    ]),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: redisConfig,
      isGlobal: true,
    }),
    AuthModule,
    DestinationsModule,
    HotelsModule,
    VehiclesModule,
    DriverCarsModule,
    ActivitiesModule,
    CartModule,
    PaymentModule,
    AdminModule,
  ],
  providers: [
    { provide: APP_FILTER,      useClass: HttpExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggingMiddleware).forRoutes('*');
  }
}