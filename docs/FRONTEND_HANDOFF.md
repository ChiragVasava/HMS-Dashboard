# Frontend / backend handoff

Updated 2026-11-30 after implementation against real PostgreSQL. This supersedes the initial mock-first handoff. The assignment PDF requires doctors and all six mandatory data APIs; they are implemented.

## Environment and authentication

Frontend: http://localhost:3000. Backend: http://localhost:3001. NEXT_PUBLIC_API_URL contains the origin only (no /api suffix); NEXT_PUBLIC_USE_MOCK_DATA=false.

POST /api/v1/auth/login accepts {email,password}; success is HTTP 200 with {access_token,user:{id,name,email,role,hospitalId,avatar:null}}. Roles are lowercase in API user responses. GET /api/v1/auth/me returns the current safe user fields. Invalid credentials/tokens and disabled users return 401. Invalid body fields return 400. Login throttle is 20 requests/minute.

Send Authorization: Bearer <token>. Never supply hospitalId to select authorization scope. Every data route requires an administrator (403 for doctor users), uses trusted live-user hospital context, and rejects unknown query/body fields. Cross-hospital appointment IDs return 404.

Tokens are held in sessionStorage under hms_token. AuthProvider validates /auth/me before mounting data hooks. Logout clears token, cancels queries and clears cache. Cache keys contain hospitalId, dates and relevant filters; stale responses from a former session are rejected. Non-login 401s trigger sign-out. Do not access sessionStorage from server-side middleware.

## Date and pagination convention

All read/data endpoints below accept optional from/to together, strict real YYYY-MM-DD UTC dates. Both omitted means last seven calendar days including today. Inclusive endpoints are implemented with an exclusive next-midnight database bound. Range limit: 366 days. Invalid/impossible/reversed/partial dates return 400.

Appointments accept page (1–10000, default 1), limit (1–100, default 5), and status: All, Pending, Confirmed, Inprogress, Completed, Cancelled. Unknown statuses, fractional or out-of-bound pagination return 400. Stable ordering is scheduledAt descending, id ascending. Changing dates resets page/status in the UI.

## Complete endpoint inventory

Paths below are relative to /api/v1.

| Method/path | Access | Result |
|---|---|---|
| POST /auth/login | Public, throttled | access_token + safe user |
| GET /auth/me | JWT | Current user |
| GET /dashboard/summary | Admin JWT + dates | Four KPIs, changes, daily trends, currency |
| GET /dashboard/patient-stats | Admin JWT + dates | Distinct totalPatients and daily new/old buckets |
| GET /dashboard/gender-split | Admin JWT + dates | Total plus male/female/other/unknown count, percent and share change |
| GET /dashboard/top-departments | Admin JWT + dates | Department count/revenue and period totals |
| GET /appointments | Admin JWT + dates/status/pagination | {data,total,page,limit} |
| GET /doctors | Admin JWT + dates | Doctor list with department and current availability |
| GET /appointments/requests | Admin JWT + dates | Latest five pending requests |
| GET /appointments/:id | Admin JWT + dates | One owned appointment or 404 |
| PATCH /appointments/:id/decision | Admin JWT; {action: approve or reject} | Persisted {id,status}; 409 if no longer pending |
| GET /patients/reports | Admin JWT + dates | Latest five report metadata entries |
| GET /patients/records | Admin JWT + dates | Five patients with latest qualifying appointment details |

The six mandatory read APIs are summary, patient-stats, gender-split, top-departments, appointments and doctors. Requests/reports/records are additional feeds needed for the existing design. Mutating decisions and auth endpoints do not take date filters.

Swagger: http://localhost:3001/api/docs. Machine-readable route/request schemas: http://localhost:3001/api/docs-json. Response shapes are described below and in [frontend types](../frontend/lib/types.ts); Swagger currently emphasizes routes, query/body validation and authentication rather than exhaustive response schemas.

## Response contracts

- Summary: allPatients, appointments, totalDoctors, transactions (numbers); changes has the same four keys with number|null; currency="USD"; trends has those keys, each an ordered daily array of {v:number}.
- Patient stats: {totalPatients,daily:[{date:"YYYY-MM-DD",newPatients,oldPatients}]}. Includes zero days. History before the range determines first appointment.
- Gender: {total,male,female,other,unknown}; each category has {count,percent,change}. change is percentage points against the preceding equal interval. No capacity/totalPercent field.
- Departments: {departments:[{id,name,count,revenue,color}],totalAppointments,revenueGenerated,unattributedRevenue,currency:"USD"}. Zero-count/revenue departments omitted. No invented lastMonthAppointments.
- Appointment: {id,patientId,patientName,doctorName,sessionType,department,status,dateTime,scheduledAt}. patientId is the display patient number; id is the actual appointment resource ID. dateTime is formatted UTC; scheduledAt is ISO UTC. No password/user internals are included.
- Doctor: {id,name,specialty,department,status,availabilityAsOf:"current"}, status Available/Unavailable. Date range selects doctors with qualifying appointments; availability is not reconstructed historically.
- Request: {id,patientName,date,time,department}. IDs identify appointments; decision mutation refreshes all hospital queries after success.
- Report: {id,patientName,testType,date,iconColor,iconBg,downloadable:false}. Metadata only. No fabricated document URL.
- Record: {id,patientName,gender,department,departmentColor,lastVisit}; id is a patient display number. Column label is Gender, not Diagnosis. OTHER/unknown are preserved.

## Metrics and frontend states

See [technical decisions](./TECHNICAL_DECISIONS.md) for population, cancellation and revenue definitions. In particular, null percentage changes mean no prior baseline and render as neutral “New”; they are not 100%. Gender shares come from actual distinct patient counts. Gauge center is patient count, not occupancy. All real-mode sparklines are backend trends.

Every data hook takes dates and fails visibly on API errors. There is no automatic mock fallback. Reports/records/doctors no longer bypass the API. Loading and empty states are distinct from errors; retry reruns the failed query. Real-data approval/rejection waits for the saved backend result before showing success.

The existing layout/colors/charts are retained. Mobile headers wrap, tables scroll internally, pagination uses a bounded page window, and the sidebar auto-collapses at narrow widths.

## Scope boundaries

Report downloads, general appointment editing, unrelated hospital-management pages, search/notification administration and historical doctor scheduling are not implemented. Existing controls explain these limitations. Explicit mock mode remains for isolated UI development, but final verification and screenshots use real API data.

[Actual verification](./FULL_STACK_VERIFICATION.md) records tests, statuses, screenshots, security audit findings and reproducibility limitations.
