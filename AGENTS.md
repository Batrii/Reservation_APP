# Working on Reserver

Reserver is a soccer field reservation platform. The current implementation covers infrastructure and a system status page. There are no reservation models, migrations, account flows or payments yet. Better Auth is installed. Wait for approved schema and authentication requirements before adding its adapter, secrets, routes or tables.

## Picking up work

1. Read the current task and README.md. Check the relevant source, tests and working tree for changes since the last session. Preserve unrelated edits.
2. Use the health feature as a reference for how to organize a feature across the two apps. Keep changes focused on the requested behavior.
3. Verify the affected paths. Report what changed, checks run and any outstanding decisions. Update this guide when the project baseline changes and README.md when setup or user-facing behavior changes.

## Where to work

- Both apps compile independently with strict TypeScript. Keep feature code under each app's `src/features/<feature>`.
- **Web** uses React, Vite and Tailwind via PostCSS. Start with `apps/web/src/main.tsx` and `apps/web/src/features/health/health-page.tsx`. Reuse shadcn/ui primitives in `apps/web/src/components/ui`. Call relative `/api` URLs. Keep credentials on the server.
- **API** uses NestJS. Register feature modules in `apps/api/src/app.module.ts`. Validate environment changes in `apps/api/src/config/env.ts`. Reuse the injectable Prisma client from `apps/api/src/database/database.module.ts`. Preserve lazy connections and shutdown cleanup.
- **Database** uses PostgreSQL 17. Edit `apps/api/prisma/schema.prisma` and regenerate the client. Never hand-edit or commit `apps/api/src/generated/`.

## Local development

Run commands from the workspace root with Node.js 24, pnpm 10.28.0 and Docker Compose. Preserve existing environment files. If `apps/api/.env` is missing, copy `apps/api/.env.example` if available or supply a local PostgreSQL `DATABASE_URL` matching compose.yaml. Never commit secrets.

```sh
pnpm install
docker compose up -d --wait
pnpm db:validate
pnpm db:generate
pnpm dev
```

Generate Prisma Client before compiling, testing or starting the API and after schema changes. Include the lockfile from the first install in version control. If API `PORT` changes from 3000, update `API_TARGET` in `apps/web/.env` to match. Vite normally serves on port 5173.

## Verification

Run relevant checks for the change. The full baseline after setup is below.

```sh
docker compose config -q
pnpm db:validate
pnpm lint
pnpm format:check
pnpm typecheck
pnpm test
pnpm build
```

`pnpm test` runs API tests only. They work without a live database. For web changes, open the Vite page and exercise the changed interaction. For health changes, verify initial load and **Check again** against these expectations.

- `GET /api/health` returns 200 while the API runs, including during database outages.
- `GET /api/health/ready` runs `SELECT 1` through Prisma and returns 200 on success or 503 on failure.

If testing an outage on a dedicated local stack, restore PostgreSQL afterward with `docker compose up -d --wait`.
