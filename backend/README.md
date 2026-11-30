# HMS 360 backend

NestJS 11 / TypeScript / Prisma 6 / PostgreSQL. This is the completed real-data API, not the earlier preparation-only snapshot. The frontend handoff is available and implemented.

## Setup

See the [root setup guide](../README.md) for prerequisites, database creation, environment configuration and both applications.

From this directory, on a new checkout:

```powershell
npm ci
Copy-Item .env.example .env
# Edit DATABASE_URL and replace JWT_SECRET with a random secret (at least 32 characters).
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run build
npm start
```

Do not overwrite an existing configured environment file. Generate a secret with `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` and place it only in the ignored local environment file.

Development watch command: `npm run start:dev`. API binds to 127.0.0.1:3001. Swagger is at http://localhost:3001/api/docs; JSON at /api/docs-json. Allowed frontend origin defaults to http://localhost:3000.

Use existing migrations, not a new initial migration. The original [initial migration](./prisma/migrations/20261130072428_init_hms360/migration.sql) is unchanged; the [incremental migration](./prisma/migrations/20261130090000_tenant_foreign_keys_and_department_revenue/migration.sql) adds tenant-safe relations and department revenue attribution. Never reset/drop the working database.

## Seed and models

[Schema](./prisma/schema.prisma) models: Hospital, User, Department, Patient, Doctor, Appointment, Visit, PatientReport, Transaction.

[Seed](./prisma/seed.ts) upserts two hospitals independently, preserves existing natural keys, and uses a rolling 60-day UTC dataset (today included). Optional SEED_DATE fixes the anchor. Per hospital, verified twice:

| Model | Count |
|---|---:|
| User | 16 (1 administrator + 15 doctors) |
| Patient | 150 |
| Doctor | 15 |
| Department | 6 |
| Appointment | 300 |
| Visit | 300 |
| PatientReport | 60 |
| Transaction | 300 |

Development admin emails: admin.a@hms360.local and admin.b@hms360.local. Password for both: HMS360-Demo-Password! The seed does **not** print passwords or hashes. Never use these public accounts outside synthetic development. Seed refuses NODE_ENV=production, updates existing demo records, and does not remove unrelated rows.

## API and behavior

See [frontend/API handoff](../docs/FRONTEND_HANDOFF.md) for the full inventory and response fields. All nine list/dashboard feeds accept from/to; all hospital data routes require administrator JWT. The hospital comes from a live validated user, not request parameters.

[Technical decisions](../docs/TECHNICAL_DECISIONS.md) defines UTC dates, first-ever appointment classification, cancellation treatment, independent Decimal revenue, nullable zero-baseline change and current doctor availability.

## Verification

```powershell
npx prisma validate
npx prisma migrate status
npm test
npm run test:e2e
npm run typecheck
npm run build
npm audit
npm audit --omit=dev
```

Results on 2026-11-30: **17 unit tests / 3 suites**, **52 PostgreSQL HTTP integration tests / 1 suite**, typecheck/build/schema validation passed, two migrations up to date. Tests cover real cross-tenant IDs, query overrides, forged claims, database foreign keys, disabled users, doctor-role denial, historical SQL oracle, calculations, pagination, decisions and Swagger.

Integration tests use the configured synthetic database and ephemeral HTTP port, not mocked repositories. Seed with today's date first. Temporary demo-user/appointment changes are restored with finally blocks; FK violation test rolls back. Use a development/test database only and run sequentially, not during an active demo. If interrupted, re-seed synthetic fixtures before rerunning.

## Security and environment caveats

Current backend audit: **6 findings (3 high, 3 moderate)**. The production-only audit still reports **3 high** via Prisma's optional peer tree. Effect was pinned to compatible patched 3.22.5; remaining proposed remediations require major Prisma/Nest CLI upgrades. No forced update was applied.

Local PostgreSQL 18.4 worked; Docker was unnecessary and not verified. Prisma's package.json seed setting emits a deprecation warning for a future Prisma 7 migration; it works on the pinned Prisma 6 installation. This is not a production medical system.

See [full-stack verification](../docs/FULL_STACK_VERIFICATION.md) and [progress checkpoint](../docs/BACKEND_PROGRESS.md) for exact results, failed attempts and outstanding limitations.
