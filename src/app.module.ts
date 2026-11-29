import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { LoggerMiddleware } from './common/middleware/logger.middleware';
import { AuthModule } from './auth/auth.module';
import { TasksModule } from './tasks/tasks.module';
import { HealthModule } from './health/health.module';
import { CacheDemoModule } from './cache-demo/cache-demo.module';
import { ConfigDemoModule } from './config-demo/config-demo.module';

// Modules: the unit of organisation. Each feature lives in its own module.
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // env vars via ConfigService
    TypeOrmModule.forRoot({ type: 'sqljs', entities: [__dirname + '/**/*.entity{.ts,.js}'], synchronize: true }), // in-memory SQLite (sql.js, no native build)
    CacheModule.register({ ttl: 5000, max: 100, isGlobal: true }),
    EventEmitterModule.forRoot(),
    AuthModule,
    TasksModule,
    HealthModule,
    CacheDemoModule,
    ConfigDemoModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule implements NestModule {
  // Middleware: runs before controllers, here for every /v1/tasks route.
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('v1/tasks');
  }
}
