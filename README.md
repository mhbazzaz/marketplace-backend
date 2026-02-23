# Mini Marketplace Backend

Backend API for a mini e‑commerce marketplace built with NestJS, TypeScript, PostgreSQL, and Redis. The service exposes a REST API with JWT authentication and ships with Docker for a one‑command local setup.

## Tech Stack

- NestJS 10, TypeScript
- PostgreSQL (data), Redis (cache/idempotency)
- TypeORM, class‑validator/transformer
- pnpm, Docker, Docker Compose

## Quick Start (Docker)

1. Create a `.env` file (example below):

```dotenv
NODE_ENV=development
APP_PORT=3020
SWAGGER_USERNAME=admin
SWAGGER_PASSWORD=admin
SEED_USER_PASSWORD=Password123

# Database
DATABASE_TYPE=postgres
DATABASE_HOST=marketplace-db
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=changeme123
DATABASE_NAME=marketplace_db
DATABASE_SYNCHRONIZE=false
DATABASE_LOGGING=false

# Redis
REDIS_HOST=marketplace-redis
REDIS_PORT=6379
REDIS_PASSWORD=redispass123
REDIS_DB=0

# JWT
JWT_SECRET=dev_secret_key_change_in_prod
JWT_EXPIRES_IN=604800
SALT=10

# Seeder (dev)
SEED_USERS=10
SEED_PRODUCTS=20
SEED_ORDERS=30
SEED_REVIEWS=30
```

2. Build and start services (Postgres, Redis, migrations, API):

```bash
docker compose up -d --build
```

3. Optional: seed development data (profile-based, dev only):

```bash
docker compose --profile seed up -d --build marketplace-seed
```

4. Endpoints:

- Base URL: http://localhost:3020/api/v1
- Swagger: http://localhost:3020/doc (basic auth with SWAGGER_USERNAME / SWAGGER_PASSWORD)

> Note: Compose healthcheck expects GET /health. Add a simple health controller or change the healthcheck path if needed.

## Local Development (without Docker)

1. Install dependencies:

```bash
pnpm install
```

2. Ensure PostgreSQL and Redis are running locally. Configure `.env` with:

- DATABASE_HOST=localhost
- REDIS_HOST=localhost

3. Run migrations and start the app:

```bash
# run migrations (dev, ts-node)
pnpm run migration:run:dev

# dev watch
pnpm run start:dev

# or build and run production locally
pnpm run build && pnpm run start:prod
```

4. Seeding (local):

```bash
# fresh seed in dev
pnpm run seed:fresh
```

## Scripts

- start: start, start:dev, start:prod (prod registers tsconfig-paths)
- migrations: migration:run, migration:run:dev, migration:run:prod
- seeds: seed:run, seed:fresh, seed:run:prod, seed:fresh:prod
- quality: lint
- tests: test, test:e2e, test:cov

## Architectural Decisions

- Modular monolith for clear domain boundaries and simpler operations.
- NestJS for DI, structure, and module organization.
- TypeORM for flexible transactions and custom repositories.
- PostgreSQL for ACID guarantees and advanced indexing.
- Redis for cache‑aside and idempotency keys.
- Docker for consistent environments; Compose orchestrates DB, cache, migrations, and app.

## Performance Considerations

- Connection pooling with tunable limits.
- Optimized queries with explicit column selection and appropriate indexes.
- Transaction boundaries at the service layer to keep transactions short.
- Denormalized aggregates (e.g., rating, counts) maintained atomically for fast reads.

## Database Design Decisions

- Normalized schema for transactional integrity; denormalized read‑heavy aggregates.
- TypeORM migrations for versioned, reversible schema changes across environments.
- Use of pessimistic row‑level locking for inventory to prevent oversell.

## Caching Strategy

- Cache‑aside pattern with Redis to offload read traffic.
- Targeted invalidation of entity‑specific keys; TTL for list caches.
- Idempotency keys stored with short TTLs to prevent duplicate orders.

## Trade‑offs

- Consistency over availability for critical order flows.
- Synchronous processing for simplicity in early versions; asynchronous queues planned later.
- Extra storage for aggregates to reduce compute on reads.

## Assumptions

- Read traffic dominates writes, justifying caching investment.
- App and DB reside in the same AZ/region to keep latency low.
- Concurrency on the same product remains moderate; pessimistic locks acceptable.
- Single‑region deployment initially; DR achieved via backups/replication.

## Troubleshooting

- Docker daemon not running: ensure Docker Desktop/Colima is started.
- Migration failures: rebuild the image to generate dist, then `docker compose up marketplace-migrate`.
- Seeder ENOENT (ts-node): container runs compiled JS seeder; ensure image rebuilt.
- Healthcheck failing: add a `/health` controller or adjust docker‑compose healthcheck path.

## File Pointers

- Compose: [docker-compose.yml](file:///Users/mspanadgoo-sadad/Projects/personal/marketplace-backend/docker-compose.yml)
- Dockerfile: [Dockerfile](file:///Users/mspanadgoo-sadad/Projects/personal/marketplace-backend/Dockerfile)
- App entry: [main.ts](file:///Users/mspanadgoo-sadad/Projects/personal/marketplace-backend/src/main.ts)
- Env loader: [dotenv.ts](file:///Users/mspanadgoo-sadad/Projects/personal/marketplace-backend/src/config/dotenv.ts)
- TypeORM config (dist source): [typeorm-connection-source.ts](file:///Users/mspanadgoo-sadad/Projects/personal/marketplace-backend/src/config/typeorm-connection-source.ts)

## License

MIT
