# Frontend verification

Updated 2026-11-30. This replaces the previous mock-only verification snapshot. Tests now use **real NestJS/PostgreSQL**, NEXT_PUBLIC_USE_MOCK_DATA=false, and the production Next.js build.

## Executed

- npm run typecheck / tsc --noEmit: passed.
- npm run build: passed.
- npm start: listening on localhost:3000.
- npm run test:e2e: **4 Playwright tests passed** using installed Microsoft Edge.
- npm audit: **0 vulnerabilities**.

## Verified workflows

1. Unauthenticated redirect, incorrect-login error, Hospital A login and all nine real data feeds.
2. Last 7D/30D/60D, custom today, empty historical dates. All nine feeds observed across five complete date ranges.
3. Appointment status filtering, nonoverlapping pagination, page/status reset on date change, sidebar toggle.
4. Logout clears token/cache; Hospital B shows its own records, with no Hospital A text in main content.
5. Invalid session redirects to login. Explicit doctors 503 error and real-data Retry recovery.
6. Loading skeletons while a real summary request is held; real KPIs replace them when released.
7. Mobile 390×844 with collapsed sidebar, usable date control, internally scrolling tables and document overflow no greater than two pixels.
8. No unexpected browser page/console errors in the main desktop workflow; the deliberate incorrect-login 401 console entry is excluded.

The four tests group multiple workflow assertions. Actual signed-expired JWT and persistent decision transitions are covered by backend HTTP tests; browser decision-button clicks are not covered.

## Fixes discovered during verification

- Mobile card action overflow (14 px) fixed with wrapping headers.
- Ambiguous KPI/SVG text selector corrected in the loading-state test.
- Sidebar test now establishes starting state and targets the stable control before checking both expanded/collapsed widths.

## Screenshots

- [Hospital A desktop](./verification/hospital-a-desktop.png)
- [Hospital B desktop](./verification/hospital-b-desktop.png)
- [Hospital B mobile](./verification/hospital-b-mobile.png)
- [Empty date range](./verification/empty-range.png)

Compared visually against the [original dashboard reference](./design-reference/dashboard-v1.png). Existing design/components remain; numerical content comes from real synthetic database records. No pixel-perfect measurement is claimed.

## Boundaries

Report download controls explain metadata-only scope; no fake clinical document is generated. Static sidebar and unrelated management actions remain outside scope. Gender values are mathematically meaningful, record column is Gender, and sparklines use backend trends.

No exhaustive accessibility/browser matrix, clean-machine installation or deployment was tested. Backend audit findings remain; see [full verification](./FULL_STACK_VERIFICATION.md). The full [handoff](./FRONTEND_HANDOFF.md) describes API dates, cache isolation and contracts.
