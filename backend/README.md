# HMS 360 backend

Backend preparation for the HMS 360 assignment. The backend owns authentication, PostgreSQL persistence, Prisma models, tenant isolation helpers, deterministic demo data, and reusable date/percentage calculations. Dashboard response contracts remain intentionally unspecified until `docs/FRONTEND_HANDOFF.md` is provided.

## Setup

1. Install Node.js 20+ and PostgreSQL 14+ (or run PostgreSQL with Docker).
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and a strong `JWT_SECRET`.
3. From this directory run `npm install`.
4. Run `npx prisma generate`.
5. Create/apply the development migration with `npx prisma migrate dev --name init_hms360`.
6. Seed both independent hospitals with `npm run prisma:seed`.
7. Start the API with `npm run start:dev`.

## Verification

- `npm test` runs calculation and hospital-isolation tests.
- `npm run build` compiles the NestJS application.
- `npx prisma migrate status` checks migration state.
- `npm run prisma:seed` is idempotent and prints the two hospital codes.

The seed credentials are `admin.a@hms360.local` and `admin.b@hms360.local`; both use the password printed by the seed command. Change these values before any non-development use.

## Verification recorded 2026-11-30

- `npm install`: completed; npm reported 7 audit vulnerabilities (3 moderate, 4 high) in the dependency tree. No forced audit fix was applied.
- `npx prisma generate`: passed.
- `npx prisma migrate dev --name init_hms360`: passed against local PostgreSQL 18.4; migration `20261130072428_init_hms360` applied.
- `npm run prisma:seed`: passed and printed `Seeded HMS-A and HMS-B`; each hospital has 5 patients and 5 appointments.
- `npx prisma migrate status`: passed; database schema is up to date.
- `npm test`: passed, 2 suites / 6 tests.
- `npm run build`: passed.
- API smoke test on port 3001: `/api/v1/auth/login` issued a JWT and an authenticated `/api/v1/dashboard/summary` request returned the expected handoff shape.

### Environment notes / blockers

- Port 3000 was already occupied by another local process, so the backend smoke test used port 3001, which matches the frontend handoff default. The other process was not stopped.
- Docker Desktop's Linux engine was unavailable, but the installed PostgreSQL 18 Windows service was running and was used successfully.
- The dashboard response surface is limited to the endpoints currently defined in `docs/FRONTEND_HANDOFF.md`; doctors/reports remain data-model-ready but are not exposed as new endpoints because that handoff marks them as mock/static.
