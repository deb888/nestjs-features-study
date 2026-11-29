import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable, map } from 'rxjs';

// Interceptor: reshapes every successful response into { success, data }.
// Health + Swagger are left untouched so their standard shapes survive.
@Injectable()
export class TransformInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const url = context.switchToHttp().getRequest().url as string;
    if (url.startsWith('/health') || url.startsWith('/docs')) return next.handle();
    return next.handle().pipe(map((data) => ({ success: true, data })));
  }
}
