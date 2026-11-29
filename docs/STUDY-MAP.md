# Study Map — NestJS in one page

Learn in this order. Each row: what it is → the file → the one command to try it.
Start the app first: `npm install && npm run start:dev` (Swagger UI at http://localhost:3000/docs).

Get a token once for the 🔒 rows:
```bash
TOKEN=$(curl -s -X POST http://localhost:3000/v1/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin123"}' | python3 -c "import json,sys; print(json.load(sys.stdin)['data']['access_token'])")
```

| # | Feature | What it does (one line) | Example file | Try it |
|---|---------|------------------------|--------------|--------|
| 1 | Modules | Boxes that group one feature's controller + service. | `src/app.module.ts` | `curl http://localhost:3000/` |
| 2 | Controllers | Map HTTP routes to code. | `src/tasks/tasks.controller.ts` | `curl http://localhost:3000/v1/tasks` |
| 3 | Providers / Services | The business logic, plain classes Nest manages. | `src/tasks/tasks.service.ts` | `curl http://localhost:3000/v1/tasks/1` |
| 4 | Dependency Injection | Nest hands a service its dependencies — no `new` anywhere. | `src/tasks/tasks.service.ts` (constructor) | Same as #3 — note the injected `Repository` + `EventEmitter2` |
| 5 | DTOs + Validation | The shape of a request body, checked automatically. | `src/tasks/dto/create-task.dto.ts` | `curl -X POST http://localhost:3000/v1/tasks -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"title":"x"}'` → 400 |
| 6 | Pipes | Transform/validate one value (e.g. `:id` must be a number). | `ParseIntPipe` in `src/tasks/tasks.controller.ts` | `curl http://localhost:3000/v1/tasks/abc` → 400 |
| 7 | Middleware | Runs before everything — request logging here. | `src/common/middleware/logger.middleware.ts` | `curl http://localhost:3000/v1/tasks` then check the server log |
| 8 | Exception Filters | One consistent error shape for every failure. | `src/common/filters/http-exception.filter.ts` | `curl http://localhost:3000/v1/tasks/9999` → `{"success":false,...}` |
| 9 | Interceptors | Wrap request/response — logging + `{success, data}` shape. | `src/common/interceptors/` | Any `curl` above — responses are wrapped, logs show timing |
| 10 | Custom Decorators | Your own `@Something()` shortcuts, e.g. `@Roles('admin')`. | `src/common/decorators/roles.decorator.ts` | See #12 |
| 11 | Guards — Auth (JWT) | A valid Bearer token is required to pass. | `src/auth/jwt-auth.guard.ts`, `src/auth/jwt.strategy.ts` | `curl http://localhost:3000/v1/auth/profile` → 401; then with `-H "Authorization: Bearer $TOKEN"` → 200 |
| 12 | Guards — Roles | Logged in isn't enough — the role must match too. | `src/common/guards/roles.guard.ts` | `curl http://localhost:3000/v1/auth/admin -H "Authorization: Bearer $TOKEN"` → 200 (login as `user`/`user123` → 403) |
| 13 | Authentication (JWT + Passport) | Login gives a signed token; the strategy verifies it. | `src/auth/` | `curl -X POST http://localhost:3000/v1/auth/login -H 'Content-Type: application/json' -d '{"username":"admin","password":"admin123"}'` |
| 14 | REST CRUD | Full create/read/update/delete over HTTP. | `src/tasks/` | `curl -X POST http://localhost:3000/v1/tasks -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' -d '{"title":"My task"}'` |
| 15 | Database (TypeORM + SQLite) | Entity = table; repository = queries; no DB server needed. | `src/tasks/task.entity.ts`, `TypeOrmModule` in `src/app.module.ts` | Create a task (#14), restart the app — data resets (in-memory demo) |
| 16 | ConfigModule | Env vars (`PORT`, `JWT_SECRET`) in one typed place. | `src/config-demo/config-demo.controller.ts` | `curl http://localhost:3000/v1/config-demo` |
| 17 | Logging | Nest `Logger` in services, middleware, interceptors. | Any `Logger` call, e.g. `src/tasks/tasks.service.ts` | Watch the terminal while you curl |
| 18 | Caching | Repeat calls within 5s return the stored answer. | `src/cache-demo/cache-demo.controller.ts` | `curl http://localhost:3000/v1/cache-demo/time` twice — same `now` |
| 19 | Health Checks | `/health` tells a monitor the app is alive. | `src/health/health.controller.ts` | `curl http://localhost:3000/health` |
| 20 | API Versioning | `/v1/...` in the URL, so v2 can exist later without breaking v1. | `src/main.ts` (`enableVersioning`) | `curl http://localhost:3000/v1/tasks` vs `curl http://localhost:3000/tasks` → 404 |
| 21 | CORS + Swagger | Browsers on other origins may call it; `/docs` is the interactive API page. | `src/main.ts` | Open http://localhost:3000/docs |
| 22 | Events | One part emits `task.created`, another reacts — no coupling. | `src/tasks/tasks.listener.ts` | Create a task (#14) and watch the server log for `task.created` |
| 23 | Lifecycle Hooks | Code that runs at start/shutdown (seeding, cleanup). | `onModuleInit` in `src/tasks/tasks.service.ts` | Restart the app — 2 demo tasks are seeded again |
| 24 | Testing | Unit tests (mocked service) + e2e tests (real HTTP via Supertest). | `src/tasks/*.spec.ts`, `test/app.e2e-spec.ts` | `npm test && npm run test:e2e` |

## Mind-map in words

```
main.ts (bootstrap: CORS, versioning, pipes, filters, interceptors, Swagger)
  └─ AppModule
       ├─ ConfigModule · TypeORM (sql.js) · CacheModule · EventEmitterModule
       ├─ TasksModule ── Controller → Service → Repository (Task entity)
       │     └─ emits task.created → TasksListener
       ├─ AuthModule ── login → JWT → JwtStrategy → Guards (JwtAuthGuard, RolesGuard)
       ├─ HealthModule (Terminus) · CacheDemo · ConfigDemo
       └─ Common: Middleware, Interceptors, Filters, Decorators, Guards
```

Deeper notes for every row: [nestjs-study.md](nestjs-study.md).
