# Technical decisions

Updated 2026-11-30. The [assignment requirements](./ASSIGNMENT_REQUIREMENTS.md) take precedence over earlier frontend mock contracts.

## Preservation and scope

The existing Next.js layout/components, NestJS app, nine Prisma models, synthetic demo accounts and initial migration were retained. Changes integrate real data and correct security/math; they do not recreate the frontend or add unrelated management pages. Existing Figma specifications and reference screenshots were not edited.

## Tenant security

All resource controllers require JWT and administrator guards. JWTs use HS256 with expiration; validation loads the current user and checks active status, hospital and role against signed claims. User/hospital identity is never taken from a query parameter. Unknown query fields are rejected (400); a foreign hospital's appointment ID returns 404 on reads and decisions.

Each hospital-owned relation uses a composite foreign key containing hospitalId. This prevents assigning another hospital's patient, doctor, department, user or appointment to a record. Tenant-leading date/status/reference indexes support the dashboard access paths. Composite keys protect relational integrity but do not isolate unrestricted SQL SELECTs: the API still has to scope every query. PostgreSQL RLS is a future defense-in-depth option.

The database role in this local demonstration is not a production least-privilege role. Admin data is unavailable to the seeded doctor role (403). User administration is not exposed.

## Dates and comparison periods

All storage/query/display semantics use UTC. Input must be a real YYYY-MM-DD calendar date. The inclusive interval [from, to] becomes [from at midnight, midnight after to); no final-day records are lost. Both dates must be supplied or both omitted. Default is today plus the previous six dates; maximum duration is 366 days.

The previous interval has identical duration and ends immediately before from. This avoids month-length and daylight-saving ambiguities. Frontend preset labels are calendar dates anchored to UTC.

## Metric definitions where the assignment is underspecified

| Metric | Definition |
|---|---|
| Patients | Distinct patients with at least one non-cancelled appointment in the period, not registrations |
| Appointments | All appointments scheduled within the period, including cancelled |
| Doctors | Distinct doctors with non-cancelled appointments in the period |
| Revenue/transactions | PAID USD transactions created in the period; PENDING/REFUNDED excluded |
| New/returning | Per day, distinct qualifying patients; new on first-ever non-cancelled appointment day, returning later |
| Gender | Same distinct patient population as patient KPI; MALE/FEMALE/OTHER/null retained |
| Department count | Appointments scheduled in the period, all statuses |
| Department revenue | Paid USD payment totals by explicit transaction department, independent of appointment joins |
| Doctor list | Doctors with qualifying appointments in the selected dates; current availability flag |
| Patient records | First five qualifying patients ordered by patient number, with latest qualifying appointment in the interval |
| Reports/requests | Latest five report metadata/pending request records in the interval |

A patient seen on multiple days may be new on one day and returning on another; sum of daily counts can exceed distinct period patients. Multiple visits on the first day count as one new patient. History is queried without the selected date filter.

Cancelled appointments do not establish a first visit or count towards patient/gender/doctor populations. They remain in appointment workload/status counts. This choice is documented because the PDF does not prescribe cancellation semantics.

Department payments are aggregated separately from appointment rows to prevent join multiplication. Nullable department attribution preserves legacy records; unattributedRevenue is returned explicitly. Prisma Decimal is used for accumulation, converted to JSON numbers only for presentation. Currency is deliberately single-currency USD to match the existing UI; no currency conversion is invented. The original schema's INR default remains for compatibility, but seed explicitly uses USD and dashboard excludes other currencies. A production billing write API would need an explicit currency policy.

## Percentages and visuals

Relative change: (current - previous) / abs(previous) × 100, rounded to two decimals. Previous=0/current=0 returns 0; previous=0/current≠0 returns null (“New,” neutral badge). Nonfinite inputs are rejected. Gender change is a **percentage-point** difference in share, not relative percentage growth.

The Figma's illustrative 69% + 56% was not reproduced. For two-gender seed data shares total approximately 100%; OTHER/unknown are included honestly when present. The existing semicircular gauge centers on actual patient count; it does not claim capacity. Daily KPI sparklines use database data. Empty populations display an empty state.

## Authentication and client cache

Login normalizes email, validates password lengths including bcrypt's 72-byte limit, and returns access_token plus safe user fields. Passwords are bcrypt cost 12. Login has a 20-per-minute in-memory throttle. Server startup rejects weak placeholder JWT configuration. Tokens last eight hours by default.

The existing sessionStorage approach is retained with a client-only route gate. Reload validates auth/me before mounting data hooks. Logout removes the token and cancels/clears TanStack Query; keys include hospitalId plus dates and filters. Late responses from a previous token are rejected. A 401 clears the session and navigates to login. There is no silent API-to-mock fallback.

For production, use TLS, suitable HttpOnly/Secure/SameSite cookies or a hardened BFF session, CSRF protection where applicable, restrictive CSP, refresh/revocation design, distributed throttling and security logging. Client route protection is convenience; backend authorization is the security boundary.

## Persistent request decisions

Only REQUESTED appointments can transition to CONFIRMED or CANCELLED. An atomic conditional update inside a transaction prevents two decisions succeeding; visit status is updated with it. Foreign IDs return 404 and repeated transitions return 409. The frontend waits for success and invalidates data queries, rather than claiming a local-only state change is persisted.

Reports deliberately expose metadata with downloadable=false; no fabricated medical document is downloaded.

## Seed determinism

Natural-key upserts preserve existing demo IDs and extend the original data. Each hospital has 150 patients/15 doctors/300 appointments over 60 dates including today. Fixed formulas determine names, dates, status, amounts and gender; SEED_DATE optionally fixes the anchor.

Deterministic means stable clinical/demo content and cardinalities for a given anchor, not byte-identical database dumps: bcrypt salts and update timestamps can differ, and existing IDs are preserved. Running on a later day intentionally rolls demo dates forward. Re-seeding restores synthetic decisions and admin compatibility; it is not a production migration or import tool.

## Scalability and outstanding work

Date/page limits and indexes bound common queries; counts and lists use stable ordering and a repeatable-read pagination transaction. Historical first dates use scoped grouping. Daily KPI calculation currently operates on selected appointment/payment rows in memory, appropriate for the assignment dataset but not a million-row hospital. Next steps are indexed SQL aggregation, precomputed daily facts/first-visit data, explicit snapshot consistency across widgets, keyset pagination, and measured caching/invalidation.

No RLS/load/penetration testing, deployment or Docker validation is claimed. Backend dependency findings remain (see verification); resolving them requires separately tested major toolchain updates, not an unreviewed force-upgrade.

