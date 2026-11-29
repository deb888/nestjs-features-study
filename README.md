# NestJS Features Study — a working tour of NestJS + Node.js

> **Start here: [Study Map](docs/STUDY-MAP.md)** — one page, every feature in learning order, with the file and the curl command to try it.

A small, runnable NestJS (TypeScript, Node.js) backend where **each major NestJS feature has its own working example**. No external database, no paid services — clone, install, run, and poke every endpoint.

## Run it

```bash
npm install
npm run start:dev        # http://localhost:3000, Swagger at /docs
npm run build            # compile to dist/
npm test                 # 8 unit tests
npm run test:e2e         # 7 end-to-end tests (health, CRUD, auth, guards, cache)
```

Copy `.env.example` to `.env` to change `PORT`, `JWT_SECRET` or `JWT_EXPIRES_IN`. Defaults work out of the box.

## Demo logins (demo only — hardcoded users, never do this in production)

| Username | Password | Role |
|----------|----------|------|
| `admin`  | `admin123` | admin |
| `user`   | `user123`  | user |

## Endpoints

| Method | Path | What it shows |
|--------|------|---------------|
| GET | `/` | App info |
| GET | `/health` | Terminus health check (heap) |
| GET | `/docs` | Swagger / OpenAPI UI |
| GET | `/v1/tasks` | List tasks (seeded with 2) |
| GET | `/v1/tasks/:id` | One task (`ParseIntPipe` — `/v1/tasks/abc` → 400) |
| POST | `/v1/tasks` 🔒 | Create task (DTO validation — short title → 400) |
| PATCH | `/v1/tasks/:id` 🔒 | Update task |
| DELETE | `/v1/tasks/:id` 🔒 admin | Delete task (role `user` → 403) |
| POST | `/v1/auth/login` | Login → JWT |
| GET | `/v1/auth/profile` 🔒 | Current user (via `@CurrentUser()`) |
| GET | `/v1/auth/admin` 🔒 admin | RolesGuard demo |
| GET | `/v1/cache-demo/time` | Cached for 5s — call twice, same value |
| GET | `/v1/config-demo` | Values from `ConfigService` |

🔒 = needs `Authorization: Bearer <token>` from `/v1/auth/login`.

## Feature → code map

| Feature | Where to look |
|---------|---------------|
| Modules | `src/app.module.ts`, `src/tasks/tasks.module.ts` |
| Controllers | `src/tasks/tasks.controller.ts` |
| Providers / Services + DI | `src/tasks/tasks.service.ts` (`@InjectRepository`, `EventEmitter2` injected) |
| Middleware | `src/common/middleware/logger.middleware.ts` (wired in `app.module.ts`) |
| Guards | `src/auth/jwt-auth.guard.ts`, `src/common/guards/roles.guard.ts` |
| Interceptors | `src/common/interceptors/logging.interceptor.ts`, `transform.interceptor.ts` |
| Pipes | Global `ValidationPipe` in `src/main.ts`; `ParseIntPipe` in tasks controller |
| Exception filters | `src/common/filters/http-exception.filter.ts` |
| Custom decorators | `src/common/decorators/roles.decorator.ts`, `current-user.decorator.ts` |
| DTOs + validation | `src/tasks/dto/*.ts`, `src/auth/dto/login.dto.ts` |
| Config | `ConfigModule` in `app.module.ts`, `src/config-demo/` |
| Logging | `Logger` in services/interceptors/middleware |
| REST CRUD | `src/tasks/` (TypeORM entity + service + controller) |
| Auth (JWT + Passport) | `src/auth/` |
| Database | TypeORM + `sql.js` (in-memory SQLite, no server) in `app.module.ts` |
| Caching | `src/cache-demo/` (`CacheInterceptor` + `@CacheTTL(5000)`) |
| Health checks | `src/health/` (`@nestjs/terminus`) |
| API versioning | `app.enableVersioning(...)` in `main.ts` — all routes are `/v1/...` |
| CORS | `app.enableCors()` in `main.ts` |
| Swagger | `SwaggerModule` in `main.ts` → `/docs` |
| Events | `src/tasks/tasks.listener.ts` (`task.created`) |
| Lifecycle hooks | `onModuleInit`/`onModuleDestroy` in `tasks.service.ts`, `onApplicationBootstrap` in `app.service.ts` |
| Testing | `src/**/*.spec.ts` (unit) + `test/app.e2e-spec.ts` (Supertest) |

Full explanations, in simple language: [docs/nestjs-study.md](docs/nestjs-study.md).
One-page quick map: [docs/STUDY-MAP.md](docs/STUDY-MAP.md).
