import { Logger, ValidationPipe, VersioningType } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

// Bootstrap = lifecycle start: everything global is wired here.
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  app.enableCors(); // CORS: allow browsers on other origins to call the API
  app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' }); // /v1/...
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true })); // DTO validation
  app.useGlobalFilters(new AllExceptionsFilter()); // one error shape for all errors
  app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());

  const swagger = new DocumentBuilder()
    .setTitle('NestJS Features Study')
    .setDescription('One working example for each major NestJS feature.')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swagger));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  logger.log(`Listening on http://localhost:${port} — Swagger at /docs`);
}
bootstrap();
