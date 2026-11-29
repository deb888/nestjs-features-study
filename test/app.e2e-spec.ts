import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe, VersioningType } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { AllExceptionsFilter } from '../src/common/filters/http-exception.filter';
import { LoggingInterceptor } from '../src/common/interceptors/logging.interceptor';
import { TransformInterceptor } from '../src/common/interceptors/transform.interceptor';

describe('App (e2e)', () => {
  let app: INestApplication;
  let adminToken: string;
  let userToken: string;

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    app.enableVersioning({ type: VersioningType.URI, defaultVersion: '1' });
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalInterceptors(new LoggingInterceptor(), new TransformInterceptor());
    await app.init();

    adminToken = (await request(app.getHttpServer()).post('/v1/auth/login').send({ username: 'admin', password: 'admin123' })).body.data.access_token;
    userToken = (await request(app.getHttpServer()).post('/v1/auth/login').send({ username: 'user', password: 'user123' })).body.data.access_token;
  });
  afterAll(async () => app.close());

  it('GET /health returns ok', () =>
    request(app.getHttpServer()).get('/health').expect(200).expect((r) => expect(r.body.status).toBe('ok')));

  it('GET /v1/tasks lists seeded tasks', () =>
    request(app.getHttpServer()).get('/v1/tasks').expect(200).expect((r) => expect(r.body.data.length).toBeGreaterThanOrEqual(2)));

  it('POST /v1/tasks validates input (title too short = 400)', () =>
    request(app.getHttpServer()).post('/v1/tasks').set('Authorization', `Bearer ${adminToken}`).send({ title: 'x' }).expect(400));

  it('CRUD: create, read, update, delete a task as admin', async () => {
    const created = await request(app.getHttpServer()).post('/v1/tasks').set('Authorization', `Bearer ${adminToken}`).send({ title: 'E2E task' }).expect(201);
    const id = created.body.data.id;
    await request(app.getHttpServer()).get(`/v1/tasks/${id}`).expect(200);
    await request(app.getHttpServer()).patch(`/v1/tasks/${id}`).set('Authorization', `Bearer ${adminToken}`).send({ done: true }).expect(200);
    await request(app.getHttpServer()).delete(`/v1/tasks/${id}`).set('Authorization', `Bearer ${adminToken}`).expect(200);
    await request(app.getHttpServer()).get(`/v1/tasks/${id}`).expect(404);
  });

  it('GET /v1/auth/profile needs a token (401 without, 200 with)', async () => {
    await request(app.getHttpServer()).get('/v1/auth/profile').expect(401);
    await request(app.getHttpServer()).get('/v1/auth/profile').set('Authorization', `Bearer ${userToken}`).expect(200);
  });

  it('DELETE /v1/tasks/:id is admin-only (403 for role user)', async () => {
    const created = await request(app.getHttpServer()).post('/v1/tasks').set('Authorization', `Bearer ${adminToken}`).send({ title: 'Guard test' }).expect(201);
    await request(app.getHttpServer()).delete(`/v1/tasks/${created.body.data.id}`).set('Authorization', `Bearer ${userToken}`).expect(403);
  });

  it('GET /v1/cache-demo/time is cached (same value twice in a row)', async () => {
    const first = await request(app.getHttpServer()).get('/v1/cache-demo/time').expect(200);
    const second = await request(app.getHttpServer()).get('/v1/cache-demo/time').expect(200);
    expect(second.body.data.now).toBe(first.body.data.now);
  });
});
