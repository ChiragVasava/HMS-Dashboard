# HMS 360 frontend

The existing Figma-based Next.js dashboard is integrated with the NestJS API. Mock mode is disabled by default. See the [root README](../README.md) for database/backend setup and demo credentials.

From this directory on a new checkout:

```powershell
npm ci
Copy-Item .env.example .env.local
npm run build
npm start
```

Do not overwrite a configured local environment file. API origin: http://localhost:3001. Set NEXT_PUBLIC_USE_MOCK_DATA=false and rebuild if public environment variables change. Development command: `npm run dev`.

The application is at http://localhost:3000. Login uses a real JWT, dashboard access is client-gated, all data requests are backend-authorized, and logout/account switches clear cached hospital data.

## Checks

```powershell
npm run typecheck
npm run build
npm run test:e2e
npm audit
```

Browser tests require both applications running, a current-day synthetic database seed, and installed Microsoft Edge. Run them after backend integration tests. Tests save real-data screenshots to [verification](../docs/verification).

See [verification results](../docs/FRONTEND_VERIFICATION.md), [API handoff](../docs/FRONTEND_HANDOFF.md), and [technical decisions](../docs/TECHNICAL_DECISIONS.md). No pixel-perfect measurement, production deployment or medical document download is claimed.
