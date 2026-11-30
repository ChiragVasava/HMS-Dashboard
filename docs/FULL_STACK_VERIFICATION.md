# Full-stack verification and completion report

Verified **2026-11-30**, Windows PowerShell, Node 24.15.0, npm 11.12.1, local PostgreSQL 18.4. This report distinguishes executed checks from assumptions and optional work.

## Outcome

The existing application now works with real PostgreSQL data, mock mode disabled, two independently authenticated hospitals, date-aware calculations and all six mandatory APIs. Initial migration, original design specification/reference assets, and existing component architecture were preserved. No database reset/drop, repository push or publication was performed.

The latest attachment explicitly authorized frontend integration and documentation changes; these superseded the earlier backend-only boundary.

## Commands and actual results

Commands are run from the indicated directory unless specified.

| Check | Executed command/action | Result |
|---|---|---|
| PDF extraction | Git-bundled pdftotext -layout on the original three-page PDF | PASS; requirements recorded |
| Backend dependencies | npm install; compatible audit remediation; Effect 3.22.5 override | PASS installation; audit not clean |
| Prisma generation | npx prisma generate | PASS |
| Initial migration preservation | git diff on initial migration | PASS; no changes |
| Incremental migration | npx prisma migrate deploy | PASS; new composite tenant constraints/indexes applied |
| Prisma formatting/validation | npx prisma format; npx prisma validate | PASS |
| Migration state | npx prisma migrate status | PASS; 2 migrations, up to date |
| Seed | npm run prisma:seed, repeated | PASS; identical row counts, no duplicate growth |
| Backend unit tests | npm test | **17 passed, 3 suites** |
| Backend PostgreSQL/HTTP tests | npm run test:e2e | **52 passed, 1 suite** |
| Backend types/build | npm run typecheck; npm run build | PASS |
| Backend launch | npm start | PASS on 127.0.0.1:3001; rebuilt application restarted and authenticated smoke-tested |
| Frontend types | npm run typecheck (tsc --noEmit) | PASS |
| Frontend production build | npm run build | PASS; /, /login and /dashboard generated |
| Frontend launch | npm start | PASS on port 3000 |
| Browser integration | npm run test:e2e | **4 passed**, Edge, production frontend + real backend |
| Editor diagnostics | Backend and frontend problem scan | PASS; no errors reported |
| Whitespace/diff | git diff --check | PASS; Windows line-ending notices only |
| Secret exclusions | git check-ignore backend/.env frontend/.env.local | PASS; both ignored, examples retained |
| Backend audit | npm audit | **FAIL security gate: 6 findings, 3 high + 3 moderate** |
| Backend production-tree audit | npm audit --omit=dev | **FAIL security gate: 3 high** |
| Frontend audit | npm audit | PASS; 0 vulnerabilities |

The final backend tests passed in about 6.6 seconds; the complete browser suite passed in about 18 seconds. These are local observations, not performance benchmarks.

## Actual database contents

Seed anchor: **2026-11-30**. Appointment/payment dates span **2026-10-02 through 2026-11-30**, inclusive. Two seed runs retained these counts:

| Entity | HMS-A | HMS-B |
|---|---:|---:|
| Hospital | 1 | 1 |
| User | 16 | 16 |
| Department | 6 | 6 |
| Patient | 150 | 150 |
| Doctor | 15 | 15 |
| Appointment | 300 | 300 |
| Visit | 300 | 300 |
| PatientReport | 60 | 60 |
| Transaction | 300 | 300 |

All names, encounters, payments and report descriptions are synthetic. One admin and 15 doctor users exist per hospital. Existing demo IDs were reused; new rows have stable keys. No unrelated data was deleted.

## API inventory and statuses

Full request/response field descriptions: [handoff](./FRONTEND_HANDOFF.md).

All paths start with /api/v1:

- POST /auth/login, GET /auth/me.
- GET /dashboard/summary, /dashboard/patient-stats, /dashboard/gender-split, /dashboard/top-departments.
- GET /appointments, /doctors.
- GET /appointments/requests, /appointments/:id.
- PATCH /appointments/:id/decision.
- GET /patients/reports, /patients/records.

Both admins received **200** on all nine dashboard/list feeds. Swagger JSON contains all six mandatory data paths; interactive docs are at /api/docs.

| Scenario | Observed outcome |
|---|---|
| Valid admin login | 200, access_token and safe user |
| Wrong password | 401 |
| Missing JWT on each of nine feeds | 401 |
| Invalid signature / expired signed JWT | 401 |
| Disabled user, existing JWT and new login | 401; fixture restored |
| Authenticated doctor requesting admin summary | 403 |
| Signed token with inconsistent hospital claim | 401 |
| Hospital A reads/decides Hospital B appointment ID | 404 |
| hospitalId query override | 400 |
| Cross-tenant patient FK assignment inside transaction | PostgreSQL rejection, Prisma P2003; rollback verified |
| Invalid/impossible/reversed/partial dates, invalid page/limit/status | 400 |
| Valid request approval and rejection | 200; appointment and visit changes persisted |
| Repeated decision on a nonpending appointment | 409 |
| Empty-range reads | 200 with zero/empty payloads, not fabricated values |

Integration tests run against actual PostgreSQL through an ephemeral Nest HTTP server. Their mutation cases restore synthetic fixtures in finally blocks. They are not a proof of every possible authorization attack or a penetration test.

## Calculation evidence

- Unit tests cover equal preceding date periods, finite percentage calculations, zero baseline, invalid boundaries, historical first appointment, same-day deduplication, missing-day zero buckets and tenant helper behavior.
- Integration tests compare new/returning counts to an independent SQL first-appointment/daily-distinct oracle. History outside the selected last-seven-day interval correctly produces returning patients.
- Department totals are checked against independent PostgreSQL payment aggregates, including each department; no joined appointment multiplication.
- Pagination pages contain no overlapping IDs, status filters match database counts, and end-date appointments are included.
- Gender uses real distinct patients. HMS-A over 60 days: **150 total, 90 male (60%), 60 female (40%), 0 other/unknown**.
- Post-restart authenticated HMS-A summary for 2026-11-01…2026-11-30: **93 patients, 174 appointments, 15 doctors, USD 9,422.75**. Previous-period changes: **20.78%, 38.10%, 0%, 24.64%**, respectively.
- Empty 2000-01-01…2000-01-03 produces zero KPIs and daily zero buckets. Nonzero-from-zero is null rather than NaN/Infinity or an invented percentage.

See [technical decisions](./TECHNICAL_DECISIONS.md) for population, cancellation, USD recognition date and current-availability definitions.

## Browser coverage

[Executable tests](../frontend/tests/full-stack.spec.ts) use mock mode **false** and installed Microsoft Edge.

1. Unauthenticated dashboard redirects to login; wrong credentials show an error. Hospital A loads all nine actual API feeds. Last 7D, 30D, 60D, custom single-day and empty intervals work; responses from all nine routes were observed across **five complete date ranges**. Status filtering, pagination, date-reset behavior and sidebar expand/collapse pass. Logout removes session token; Hospital B login shows HMS-B and no HMS-A text in main content. No unexpected page/console errors were captured in this workflow (expected incorrect-login 401 console message excluded).
2. A deliberately intercepted doctors 503 produces a visible error; removing interception and pressing Retry recovers real data. An invalid session token on reload redirects to login and removes prior hospital display.
3. Holding the real summary request shows loading placeholders, then releasing it replaces them with the real KPI content.
4. Mobile 390×844 auto-collapses sidebar, keeps date controls accessible and has no material document horizontal overflow. Wide tables scroll inside their cards.

Backend tests, rather than browser tests, verify actual expired-token signatures and persistence/transition conflicts. The browser decision buttons are wired to that tested API, but approval/rejection clicks are not included in the four final browser tests.

## Screenshots and design review

- [Hospital A desktop, 30-day view](./verification/hospital-a-desktop.png)
- [Hospital B desktop](./verification/hospital-b-desktop.png)
- [Hospital B mobile](./verification/hospital-b-mobile.png)
- [Empty interval](./verification/empty-range.png)

Compared visually with the existing [dashboard reference](./design-reference/dashboard-v1.png). Card layout, sidebar, colors and chart styles were retained. Real patient counts, meaningful gender shares, synthetic initials and responsive wrapping differ from illustrative reference content. No numerical pixel-diff or pixel-perfect certification was performed.

## Failed attempts and resolutions

- The earlier PDF-tooling blocker was resolved using Git's bundled pdftotext, without Python.
- Prisma migration helper returned an opaque failure. Inspected schema-diff SQL was saved as an incremental migration and applied successfully with migrate deploy; no reset or replacement initial migration.
- Editor task-launch tool returned “No invocation context”; repository npm scripts were used directly.
- Initial frontend typecheck found an unsupported toast variant; corrected to an existing variant.
- Initial mobile browser test found **14 px** document overflow from a card action header; responsive wrapping fixed it.
- Loading-state test initially used an ambiguous “All Patients” locator (KPI and SVG label); narrowed the locator.
- A desktop rerun found the sidebar already collapsed at its toggle checkpoint. The test now explicitly establishes the starting state and uses the stable toggle control before asserting both widths; final suite passes.
- Backend audit remains unresolved in part, as below. No forced major dependency upgrade was attempted.

## Dependency security findings

Compatible patch: Effect pinned to **3.22.5**, reducing the initial seven findings to six. Both builds/tests were rerun after dependency changes.

| Dependency path | npm severity | Advisory / remaining remedy |
|---|---|---|
| Prisma → @prisma/config → deepmerge-ts | 3 high package findings | Recursive-graph stack exhaustion, GHSA-ggr8-5vv4-36mx; npm proposes Prisma 7.10.1 (major) |
| Nest CLI → glob / minimatch | 3 moderate package findings | AbortSignal traversal and globparts amplification, GHSA-3g3m-2fjr-6pw4 / GHSA-g3hv-75wg-m249; npm proposes Nest CLI 12.0.15 (major) |

These are package-chain findings, not six independently demonstrated API exploits. Although the paths are principally tooling, **npm audit --omit=dev still includes the Prisma chain** because Prisma is an optional peer of the client. It is incorrect to claim the production dependency audit is clean. Reachability/exploitability was not assessed by a penetration test. Treat these as unresolved production-release risks.

## Not tested / outside scope / readiness

Not tested: clean-machine npm ci/database provisioning, hosted deployment, Docker runtime, load/security penetration testing, exhaustive accessibility/device/browser matrix and pixel comparison. Local installation, migration application, repeated seed, starts, builds and tests were executed successfully. README documents reproducible commands; it does not claim a fresh-machine run occurred.

Outside scope: clinical document generation/downloads, unrelated sidebar modules, global search/notification administration, general appointment editing, historical doctor availability and multicurrency conversion. Reports are explicitly metadata only.

The application is **ready for local assignment review with disclosed limitations**. Core assignment functionality is verified; the unresolved backend dependency audit prevents claiming production security readiness. Publication still requires user approval. No push or public deployment was performed.

## Start and login

From repository root, two terminals (after setup/build):

```powershell
cd backend
npm start
```

```powershell
cd frontend
npm start
```

Browser http://localhost:3000; API/docs http://localhost:3001/api/docs.

Development accounts: admin.a@hms360.local and admin.b@hms360.local. Password for both: HMS360-Demo-Password! Full setup, migration/seed commands and environment variables are in the [root README](../README.md).

## Changed-file inventory

See the [implementation audit](./IMPLEMENTATION_AUDIT.md) for grouped source changes and preserved files. Git changes are intentionally uncommitted for review; secrets and generated build/test-cache artifacts remain ignored.

