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
