# Reserver

A pnpm workspace for a soccer field reservation platform. This scaffold includes infrastructure and system status only. There are no business models, migrations, payment integrations or account flows.

## Local setup

Use Node.js 24, pnpm 10.28.0 and Docker with Compose. Run these commands from the repository root on a fresh checkout. Keep an existing API environment file if you already have one.

```sh
corepack enable
cp apps/api/.env.example apps/api/.env
pnpm install
docker compose up -d --wait
pnpm db:validate
pnpm db:generate
pnpm dev
```

The root manifest pins pnpm. If Corepack is unavailable, install pnpm 10.28.0 separately. Commit the lockfile produced by the first install. Generate Prisma Client before compiling, testing or starting the API and after any schema change.

Open the Vite URL (normally http://localhost:5173). The status page checks both endpoints on load. Use **Check again** to refresh.

```sh
curl -i http://127.0.0.1:3000/api/health
curl -i http://127.0.0.1:3000/api/health/ready
```

Liveness returns 200 while the API is running. Readiness runs `SELECT 1` through Prisma and returns 200 on success or 503 when the database cannot be queried. To exercise the failure case, stop PostgreSQL with `docker compose stop postgres` and repeat both requests. Restore it with `docker compose up -d --wait`.

Stop the apps with Ctrl+C. Run `docker compose down` to stop PostgreSQL while keeping the named volume.

## Configuration

- Compose runs PostgreSQL 17 on loopback port 5432. The fixed credentials match the example file and are for local development only. PostgreSQL initializes them when the volume is first created.
- The API validates a required PostgreSQL DATABASE_URL and an optional PORT (1–65535, default 3000) with Zod before listening on loopback. Prisma CLI reads the same API environment file.
- Vite validates the optional API_TARGET in apps/web/.env (default http://127.0.0.1:3000). Update it if the API port changes. Vite proxies /api during development. In deployment, route /api to Nest on the same origin. Keep credentials out of the web app.

## Architecture

The two applications compile independently and share strict TypeScript defaults and root lint and formatting rules. Keep feature-specific code in each app's src/features directory.

- **apps/web** uses React, Vite and Tailwind via PostCSS. The health feature composes a local shadcn/ui Card. Shared primitives live in src/components/ui, with aliases configured in components.json, TypeScript and Vite.
- **apps/api** uses Nest modules to scope dependencies. AppModule composes HealthModule, which imports DatabaseModule. A single injectable Prisma client owns the PostgreSQL adapter and disconnects during shutdown. Lazy connections let liveness work during database outages.
- **apps/api/prisma** contains only the datasource and generator. Generated client code stays out of version control. Better Auth is a declared API dependency. Its adapter, secrets, routes and tables are deferred until the approved schema and authentication requirements arrive.

## Verification

After setup, run the following from the root. API tests cover environment rejection, probe results and Nest initialization with an unreachable database. They do not need a running database.

```sh
docker compose config -q
pnpm db:validate
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

Use `pnpm format` to apply Prettier. Production builds go to each application's dist directory.
