# NestJS Study — each feature, in simple language

How to use this: read one section, then open the file it names and try the curl command.
Start the app with `npm install && npm run start:dev`. Swagger UI: http://localhost:3000/docs.
Quick map: [STUDY-MAP.md](STUDY-MAP.md).

## 1. Modules — the boxes everything lives in

**What:** A module groups one feature: its controller + service (+ anything else it needs).
**Why:** Without modules a big app becomes one tangled file. With them, you can find, test and reuse a feature by looking at one folder.
**Where:** `src/app.module.ts` (the root module) imports `TasksModule`, `AuthModule`, `HealthModule`, `CacheDemoModule`, `ConfigDemoModule`.

```ts
@Module({ imports: [AuthModule, TasksModule, HealthModule], controllers: [AppController], providers: [AppService] })
export class AppModule {}
```

## 2. Controllers — the front door (HTTP in, HTTP out)

**What:** A class with `@Controller()` whose methods are routes. It should be thin: parse the request, call the service, return the result.
**Where:** `src/tasks/tasks.controller.ts`.

```ts
@Get(':id')
findOne(@Param('id', ParseIntPipe) id: number) { return this.tasks.findOne(id); }
```

```bash
curl http://localhost:3000/v1/tasks/1
```

## 3. Providers / Services — where the real work happens

**What:** A class with `@Injectable()`. Business logic lives here, not in the controller, so it can be tested without HTTP.
**Where:** `src/tasks/tasks.service.ts` — `findAll`, `findOne`, `create`, `update`, `remove`.

## 4. Dependency Injection (DI) — Nest hands you what you need

**What:** Instead of `new TasksService(...)`, you list what you need in the constructor and Nest builds it for you.
**Why:** Easy to swap (e.g. a fake repository in tests) and nothing is hidden.
**Where:** `src/tasks/tasks.service.ts`:

```ts
constructor(
  @InjectRepository(Task) private readonly repo: Repository<Task>,
  private readonly events: EventEmitter2,
) {}
```

## 5. DTOs + class-validator — the shape of a request

**What:** A DTO (Data Transfer Object) is a class describing a request body. Decorators like `@IsString()` and `@MinLength(3)` state the rules; the global `ValidationPipe` enforces them and rejects bad input with 400.
**Where:** `src/tasks/dto/create-task.dto.ts`.

```bash
# title too short -> 400 with a clear message
curl -X POST http://localhost:3000/v1/tasks -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"title":"x"}'
```

## 6. Pipes — check or convert one value

**What:** A pipe runs on a single parameter before the handler. `ParseIntPipe` turns `"1"` into `1` and rejects `"abc"` with 400. `ValidationPipe` (global, in `main.ts`) does the same for whole bodies.
**Where:** `src/tasks/tasks.controller.ts` (`@Param('id', ParseIntPipe)`), `src/main.ts`.

```bash
curl http://localhost:3000/v1/tasks/abc   # 400
```

## 7. Middleware — runs before everything else

**What:** A plain function-style layer that sees every request first. Classic uses: logging, request IDs, raw body parsing.
**Where:** `src/common/middleware/logger.middleware.ts`, wired in `src/app.module.ts` for `v1/tasks` routes. Watch the server log when you curl tasks.

## 8. Exception Filters — one error shape for the whole API

**What:** When anything throws, the filter catches it and returns the same JSON: `{ success: false, statusCode, message, timestamp }`. Clients never have to guess the error format.
**Where:** `src/common/filters/http-exception.filter.ts`, registered globally in `main.ts`.

```bash
curl http://localhost:3000/v1/tasks/9999   # 404, same shape
```

## 9. Interceptors — wrap the request and the response

**What:** Code that runs around the handler. Two examples here: `LoggingInterceptor` (method, URL, milliseconds) and `TransformInterceptor` (wraps success into `{ success: true, data }`).
**Where:** `src/common/interceptors/`, registered globally in `main.ts`. Health and Swagger responses are left unwrapped on purpose.

## 10. Custom Decorators — your own shortcuts

**What:** `@Roles('admin')` stores metadata on a route; `@CurrentUser()` pulls `req.user` out of the request. Both are a few lines each.
**Where:** `src/common/decorators/roles.decorator.ts`, `current-user.decorator.ts`.

## 11. Guards — the bouncers

**What:** A guard returns true/false for a route. `JwtAuthGuard` (is there a valid token?) runs first; `RolesGuard` (does this user have the right role?) runs after.
**Where:** `src/auth/jwt-auth.guard.ts`, `src/common/guards/roles.guard.ts`.

```bash
curl http://localhost:3000/v1/auth/profile            # 401, no token
curl http://localhost:3000/v1/auth/profile -H "Authorization: Bearer $TOKEN"   # 200
```

## 12. Authentication — JWT + Passport

**What:** `POST /v1/auth/login` checks the username/password and returns a signed JWT (a token that proves who you are). Every later request sends it as `Authorization: Bearer <token>`. `JwtStrategy` verifies the signature and turns the token back into `req.user`.
**Why JWT:** No server session to store — the token carries the identity, and any server can verify it.
**Where:** `src/auth/` — `auth.service.ts`, `jwt.strategy.ts`, `auth.controller.ts`.
**Demo users:** `admin`/`admin123` (role admin), `user`/`user123` (role user). Hardcoded for the demo only — a real app uses a database + hashed passwords.

```bash
curl -X POST http://localhost:3000/v1/auth/login -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"admin123"}'
```

## 13. REST CRUD — the tasks example

**What:** The standard five routes: list, get one, create, update, delete. Reads are public; writes need a login; delete needs the admin role.
**Where:** `src/tasks/` — controller + service + entity.

```bash
curl -X POST http://localhost:3000/v1/tasks -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"title":"Learn interceptors"}'
curl -X PATCH http://localhost:3000/v1/tasks/3 -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' -d '{"done":true}'
curl -X DELETE http://localhost:3000/v1/tasks/3 -H "Authorization: Bearer $TOKEN"
```

## 14. Database — TypeORM + SQLite (no server)

**What:** An `@Entity()` class is a table; the injected `Repository<Task>` does the queries (`find`, `findOneBy`, `save`, `remove`). The `sql.js` driver is SQLite compiled to JavaScript — the whole database lives in memory, so nothing needs installing.
**Where:** `src/tasks/task.entity.ts`; connection in `src/app.module.ts` (`synchronize: true` creates the table automatically).
**Note:** In-memory means data resets on restart — fine for a study app; a real app would use Postgres and migrations.

## 15. ConfigModule — settings in one place

**What:** Reads `.env` + environment variables, available everywhere as `ConfigService.get('PORT')`. No `process.env` scattered through the code.
**Where:** `src/config-demo/config-demo.controller.ts`.

```bash
curl http://localhost:3000/v1/config-demo
```

## 16. Logging — Nest's Logger

**What:** `new Logger('Name')` gives timestamped, leveled logs (`log`, `error`). Used in services, the middleware, the interceptor and the filter.
**Where:** e.g. `src/tasks/tasks.service.ts`. Watch the terminal while you curl.

## 17. Caching — don't recompute the same answer

**What:** `CacheInterceptor` stores a GET response; repeats within the TTL (5s here) return the stored copy without running the handler.
**Where:** `src/cache-demo/cache-demo.controller.ts` (`@CacheTTL(5000)`), `CacheModule` in `app.module.ts`.

```bash
curl http://localhost:3000/v1/cache-demo/time
curl http://localhost:3000/v1/cache-demo/time   # same "now" — served from cache
```

## 18. Health Checks — is the app alive?

**What:** `/health` answers `{ "status": "ok", ... }` so a monitor or load balancer can tell if the app is healthy. Built with `@nestjs/terminus`; this demo checks the Node heap stays under 300 MB.
**Where:** `src/health/health.controller.ts`.

```bash
curl http://localhost:3000/health
```

## 19. API Versioning — `/v1/` today, `/v2/` tomorrow

**What:** `app.enableVersioning({ type: VersioningType.URI })` puts the version in the URL. Old clients keep calling `/v1/…` while you build v2.
**Where:** `src/main.ts`; controllers declare `version: '1'`. Health and the root route are `VERSION_NEUTRAL` (no prefix).

## 20. CORS + Swagger — browsers and docs

**What:** `enableCors()` lets browser apps on other origins call the API. Swagger reads the decorators (`@ApiTags`, `@ApiProperty`, `@ApiBearerAuth`) and builds interactive docs at `/docs` — try the endpoints from the browser.
**Where:** `src/main.ts`.

## 21. Events — loose coupling with EventEmitter

**What:** The service emits `task.created` and doesn't care who listens. `TasksListener` hears it and logs. Add a listener later (email, webhook) without touching the service.
**Where:** `src/tasks/tasks.listener.ts` (`@OnEvent('task.created')`), `EventEmitterModule` in `app.module.ts`.

## 22. Lifecycle Hooks — code that runs at start and shutdown

**What:** `onModuleInit` runs when the module starts (here: seed 2 demo tasks if the table is empty). `onModuleDestroy` runs at shutdown. `onApplicationBootstrap` runs once the whole app is up.
**Where:** `src/tasks/tasks.service.ts`, `src/app.service.ts`.

## 23. Testing — unit + e2e

**What:** Unit tests check one class (controller with a mocked service; service against a real in-memory DB). E2E tests boot the whole app and make real HTTP calls with Supertest — including the 400/401/403/404 paths.
**Where:** `src/tasks/tasks.service.spec.ts`, `src/tasks/tasks.controller.spec.ts`, `src/auth/auth.service.spec.ts`, `test/app.e2e-spec.ts`.

```bash
npm test          # 8 unit tests
npm run test:e2e  # 7 e2e tests
```

## Request flow — what happens when you call POST /v1/tasks

```
curl → CORS → Middleware (log) → Guards (JWT, then Roles)
  → Interceptors (log start) → Pipes (ValidationPipe checks the DTO)
  → Controller → Service → Repository → SQLite (sql.js)
  → Interceptor (wrap in {success, data}) → Exception filter (only on error)
  → JSON response
```
