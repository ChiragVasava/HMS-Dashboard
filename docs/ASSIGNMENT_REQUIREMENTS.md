# Assignment requirements (extracted 2026-11-30)

Source: [original PDF](./Practical%20Assignment%20HMS%20Dashboard%20%28Full%20Stack%29.pdf), all three pages read with Git's bundled `pdftotext -layout`. This is a faithful requirements transcription, not a replacement specification. The PDF's two-column API table extracts out of order; the mapping below follows the endpoint semantics and adjacent descriptions.

## Required

- Implement the supplied HMS admin dashboard design with NestJS, Node.js, TypeScript, PostgreSQL, Prisma, and React/Next.js with TypeScript. Any chart library is allowed.
- Tables: hospitals, users, patients, doctors, departments, appointments, patient reports, transactions.
- Seed **two hospitals**, each with **about 150 patients, 15 doctors, 300 appointments**, and transactions spread across the last **60 days**.
- Simple JWT login with one admin per hospital; protect every dashboard API.
- Hospital isolation: changing a URL/query ID must never expose another hospital's data.
- Every data endpoint accepts `from` and `to` dates:

| Endpoint | Required output |
|---|---|
| GET /api/v1/dashboard/summary | Patients, appointments, doctors, transaction total; percentage change against previous equal-length period |
| GET /api/v1/dashboard/patient-stats | Day-wise new vs old patients |
| GET /api/v1/dashboard/gender-split | Male/female percentages |
| GET /api/v1/dashboard/top-departments | Appointment count and revenue per department |
| GET /api/v1/appointments | Latest appointments, paginated, with status filter |
| GET /api/v1/doctors | Doctor list, department, availability |

- A patient is new on the day of their **first appointment ever**; otherwise old. History before the selected period must be considered.
- Validate bad dates, reversed ranges and invalid pagination.
- Provide Swagger documentation.
- At least three unit tests: percentage change, new/old logic, hospital isolation.
- Frontend: preserve layout, KPI cards, patient statistics, gender chart, top departments, doctors and latest appointments. Date changes refresh every widget. Loading/empty/error states required. Sidebar may be static.
- Submission: GitHub repository link, README setup, `.env.example`, short technical decisions/improvements note, screenshots or recording. Publishing requires the user's approval.
- Optional: PostgreSQL Docker Compose, deployment, summary caching.

## Unspecified details requiring documented decisions

The PDF does not define zero-baseline percentage behavior, cancelled-appointment eligibility, UTC vs local boundaries, patient KPI population, doctor KPI population, revenue recognition date, or historical availability. See [technical decisions](./TECHNICAL_DECISIONS.md). The Figma percentages are illustrative, not statistical requirements.

## Evaluation context

Correct calculations 25%; hospital isolation 20%; API validation/structure 20%; frontend/states/date filtering 20%; tests and reproducibility 15%. Follow-up topics: tenant isolation, scaling queries, zero baselines and role authorization.
