import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';

// Providers + lifecycle hooks: OnApplicationBootstrap runs once the app is up.
@Injectable()
export class AppService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AppService.name);
  onApplicationBootstrap() {
    this.logger.log('App booted — try GET /health, GET /v1/tasks, Swagger at /docs');
  }
  info() {
    return { app: 'nestjs-features-study', docs: '/docs', health: '/health' };
  }
}
