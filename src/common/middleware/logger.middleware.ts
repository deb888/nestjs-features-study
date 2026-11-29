import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

// Middleware: plain function-style layer, runs before guards/interceptors.
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger(LoggerMiddleware.name);
  use(req: Request, _res: Response, next: NextFunction) {
    this.logger.log(`[middleware] ${req.method} ${req.originalUrl}`);
    next();
  }
}
