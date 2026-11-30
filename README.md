# HMS 360

A two-hospital admin dashboard built from the original practical assignment and existing Figma-based frontend. Real PostgreSQL data powers all nine dashboard feeds; mock mode is off by default.

## Architecture

- [Frontend](./frontend): Next.js 16, React 19, TypeScript, Tailwind, TanStack Query, Recharts.
- [Backend](./backend): NestJS 11, TypeScript, Prisma 6, PostgreSQL, bcrypt and JWT.
- Browser → Bearer-authenticated NestJS API → hospital-scoped Prisma queries → PostgreSQL composite tenant foreign keys.
- Existing design and initial migration are preserved. The incremental migration strengthens tenant relationships and adds department revenue attribution.

## Prerequisites

Verified on Windows PowerShell with Node **24.15.0**, npm **11.12.1**, PostgreSQL **18.4**, and Microsoft Edge. Use Node 24 LTS and a running local PostgreSQL installation. Docker is optional and was not used.

Create a development database once if it does not exist (PostgreSQL tools must be on PATH):

```powershell
createdb -U postgres hms360
```

Do not run that command against the already-created database. Do not reset or drop an existing database.

## Backend setup

From the repository root:

```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copy the generated random value into `JWT_SECRET` in the local environment file. Set `DATABASE_URL` to your own PostgreSQL credentials. Never commit that file. Do not overwrite an already-configured environment file when continuing this checkout.

| Variable | Purpose |
|---|---|
| DATABASE_URL | PostgreSQL connection URL; database must exist |
| JWT_SECRET | Random secret, minimum 32 characters; placeholders are rejected |
| JWT_TTL_SECONDS | 60–86400 seconds; default 28800 (8 hours) |
| PORT | Backend port, 3001 |
| CORS_ORIGINS | Comma-separated browser origins; localhost:3000 by default |
| NODE_ENV | development for the synthetic seed |
| SEED_DATE | Optional YYYY-MM-DD UTC anchor; omit for today's rolling dataset |

Then:

```powershell
npx prisma generate
npx prisma migrate deploy
npm run prisma:seed
npm run build
npm start
```

This applies the two existing migrations; do not recreate the initial migration. API: http://localhost:3001/api/v1. Interactive Swagger: http://localhost:3001/api/docs; OpenAPI JSON: http://localhost:3001/api/docs-json.

For active backend development, use `npm run start:dev` instead of `npm start`.

## Frontend setup

In a second terminal, from the repository root:

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run build
npm start
```

Open http://localhost:3000. Keep `NEXT_PUBLIC_API_URL=http://localhost:3001` and `NEXT_PUBLIC_USE_MOCK_DATA=false`. Public environment variables are baked into the Next.js build: rebuild after changing them. For development, use `npm run dev` instead.

### Development-only accounts

| Hospital | Email | Password |
|---|---|---|
| HMS-A | admin.a@hms360.local | HMS360-Demo-Password! |
| HMS-B | admin.b@hms360.local | HMS360-Demo-Password! |

These are public synthetic demonstration credentials, not production credentials. Seeding is disabled under NODE_ENV=production. Re-seeding updates the demo records, including appointment decisions, and should never be used on clinical data.

## Database and features

Nine models: Hospital, User, Department, Patient, Doctor, Appointment, Visit, PatientReport, Transaction. Verified per hospital after repeated seeding: **150 patients, 15 doctors, 16 users (one admin), 6 departments, 300 appointments, 300 visits, 60 report metadata entries, 300 transactions**. Both hospitals have independent synthetic data across the latest 60 UTC dates, including today.

Features include real login/logout, live-user JWT validation, all six mandatory APIs, three supplementary dashboard feeds, persistent request approval/rejection, date/status filtering, stable pagination, real sparklines, error/retry/loading/empty states, and mobile layout fixes.

## Isolation and calculation definitions

- JWT signature/expiry and the current user's active status, hospital and role are validated. Data routes require an administrator. A client-supplied hospital ID cannot override authorization.
- Every resource query is scoped to the authenticated hospital. Composite foreign keys reject cross-hospital relationships even for direct database writes. This is application scoping plus relational integrity, **not PostgreSQL row-level security**.
- Dates are inclusive UTC calendar dates, queried as start-inclusive/end-exclusive. Both dates are required together, maximum 366 days; omitted dates default to the last seven days.
- Patients and doctors are distinct participants in non-cancelled appointments in the selected period. Appointment totals include all statuses.
- New patients are classified by their first-ever non-cancelled appointment, not registration or filtered history. Patients count once per UTC day; missing days are zero.
- Revenue is paid USD transactions by payment timestamp, aggregated separately from appointment counts. No exchange rates or fabricated department revenue.
- Comparison period has the same number of immediately preceding days. Percentage change is `(current - previous) / abs(previous) * 100`. Zero→zero is 0%; zero→nonzero is null, displayed as “New.”
- Gender shares use distinct qualifying patients; the gauge shows patient count, not invented occupancy. Doctor availability is current, not historical.

See [technical decisions](./docs/TECHNICAL_DECISIONS.md) and [API handoff](./docs/FRONTEND_HANDOFF.md) for exact contracts and tradeoffs.

## Verification commands

Backend, from its directory:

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

Integration tests require the current-day synthetic seed in a **development/test database**. They start an ephemeral HTTP server, temporarily change a synthetic admin and appointment, and restore those fixtures in finally blocks. Run them sequentially, not during another person's demo; an interrupted process may require re-seeding demo records. They do not reset/drop the database.

Frontend, with both applications running:

```powershell
npm run typecheck
npm run build
npm run test:e2e
npm audit
```

Browser tests use installed Microsoft Edge (`channel: msedge`) and produce screenshots under [verification](./docs/verification). If Edge is unavailable, install Edge or adjust the Playwright channel for an installed browser. Run browser tests after backend integration tests, not concurrently.

See [actual verification results](./docs/FULL_STACK_VERIFICATION.md), [audit](./docs/IMPLEMENTATION_AUDIT.md), and [progress checkpoint](./docs/BACKEND_PROGRESS.md).

## Screenshots

- [Hospital A desktop](./docs/verification/hospital-a-desktop.png)
- [Hospital B desktop](./docs/verification/hospital-b-desktop.png)
- [Hospital B mobile](./docs/verification/hospital-b-mobile.png)
- [Empty date range](./docs/verification/empty-range.png)

The original Figma-based layout is retained. Visual review was performed against the existing design reference; pixel-perfect accuracy was not measured.

## Limitations and submission status

Core assignment functionality is implemented and tested locally. This is a synthetic assessment application, not a production medical system.

- Backend audit remains **6 findings (3 high, 3 moderate)**; `--omit=dev` still reports **3 high** through Prisma's optional peer dependency tree. Frontend audit: **0**. Compatible Effect patch applied; remaining npm-proposed fixes require major upgrades and further verification.
- Reports expose synthetic metadata only, not medical downloads. Other hospital-management/sidebar pages, global search, notification management and general appointment editing are outside scope.
- Session storage is client-readable; production should use a hardened session/cookie architecture, TLS, rate-limit backing store, audit logging and a restricted database role.
- No load test, hosted deployment, Docker runtime verification, clean-machine installation, or automated pixel-diff certification was performed.
- No repository push or publication was performed. Review the security caveats and approve publication separately.

