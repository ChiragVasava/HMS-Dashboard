# Technical Decisions

## Introduction

While working on HMS 360, my main goal was to build a functional hospital dashboard that followed the provided Figma design and fulfilled the practical assignment requirements.

I wanted the dashboard to work with actual database records rather than just displaying static values. I also focused on keeping the frontend and backend organized, protecting hospital data and making the application easy to set up and demonstrate.

This document explains the main decisions I made during development and the areas I would improve if I had more time.

## 1. Choice of Technology

I used Next.js and React for the frontend because they provide a component-based approach to building interfaces. Since the dashboard contains several charts, tables and reusable cards, separating them into components made the frontend easier to maintain.

For the backend, I used NestJS because its module-based structure helps separate controllers, services, authentication and database operations. It also provides built-in support for validation, guards and dependency injection.

I chose PostgreSQL because hospital data is relational. Patients, doctors, appointments, departments and transactions are connected, so a relational database was a suitable choice.

Prisma helped me manage these relationships, write database queries and maintain database migrations without having to write raw SQL for every operation.

Using TypeScript on both sides also helped maintain consistent data types and catch errors during development.

## 2. Hospital-Level Data Isolation

One of the most important requirements was ensuring that an administrator from one hospital could not access another hospital's data.

I implemented this by associating hospital-owned records with a hospital ID.

When an administrator logs in, the backend validates their credentials and generates a JWT. For protected requests, the backend verifies the token and checks the current user's hospital, role and active status.

The hospital ID used in database queries comes from the authenticated user, not from a value supplied by the frontend.

For example, even if someone manually modifies an API request and tries to provide another hospital's ID, that value cannot override the authenticated user's hospital.

I also added composite foreign keys containing the hospital ID. This prevents invalid relationships, such as assigning a patient from Hospital A to an appointment belonging to Hospital B.

These are two separate protections:

- Backend authorization controls which records a user can access.
- Database constraints prevent inconsistent relationships between hospitals.

I did not implement PostgreSQL Row-Level Security. If this application were developed for actual hospital use, I would add it as another layer of protection.

## 3. Authentication and Authorization

I used JWT-based authentication because it provides a straightforward way to authenticate requests between a separate frontend and backend.

Passwords are hashed using bcrypt with a cost factor of 12. The original password is never stored directly in the database.

The backend validates the JWT signature and expiry, and checks the current user's details before allowing access to protected resources.

NestJS guards are used to restrict dashboard endpoints to administrators. Although the database supports other roles, such as doctors and receptionists, their management interfaces are outside the current assignment scope.

On the frontend, the token is stored in sessionStorage. The application validates the session when the page reloads and clears it when the user logs out.

I also clear cached dashboard data during logout so that information from one hospital is not displayed when another administrator logs in.

For the current assignment, this approach is sufficient to demonstrate authentication and authorization. For a production application, I would improve session handling using secure HttpOnly cookies, token revocation, stronger security headers and additional authentication controls.

## 4. Database Design

I organized the database around the Hospital model, with related users, patients, doctors, departments, appointments, visits, reports and transactions.

I kept appointments and visits separate because they represent different activities. An appointment represents a scheduled interaction, while a visit represents the corresponding hospital encounter.

Transactions are also stored separately so that revenue can be calculated independently of appointment counts.

I retained the initial database migration and created an additional migration for stronger hospital-level relationships and department revenue attribution.

This allowed me to improve the existing database structure without deleting the original migration or resetting the database.

## 5. Date Range Filtering

The dashboard contains multiple widgets that depend on the selected date range.

I decided to handle date filtering on the backend rather than fetching every record and filtering it in the browser.

This keeps the amount of transferred data smaller and ensures that all widgets follow consistent filtering rules.

All date calculations use UTC. The selected start date is inclusive, and the query ends at midnight after the selected end date.

For example, if the user selects November 1 to November 7, the database query includes records from the beginning of November 1 until, but not including, the beginning of November 8.

This prevents records from the final selected day from being accidentally excluded.

I also added date validation and a maximum date range of 366 days to avoid unnecessarily large requests.

## 6. Dashboard Statistics

Some calculations required additional decisions because the assignment did not define every possible situation.

### Patient and Doctor Counts

I count distinct patients and doctors involved in non-cancelled appointments within the selected date range.

This avoids counting the same person multiple times simply because they have several appointments.

Cancelled appointments are excluded from patient and doctor participation statistics but remain included in the total appointment count.

### New and Returning Patients

A patient is considered new on the day of their first-ever non-cancelled appointment.

If the patient has already attended an appointment before the selected date range, they are considered returning.

I check the patient's complete appointment history rather than only the selected period. Otherwise, an existing patient could incorrectly appear as new whenever the date filter changes.

Multiple appointments on the same day count as one patient for that day's statistics.

### Revenue

Revenue is calculated from paid transactions rather than the number of appointments.

Pending and refunded transactions are excluded.

I used USD for the dashboard because it matches the provided design and seeded transaction data. Transactions in other currencies are not combined into the USD total.

Department revenue is calculated separately from appointment counts to avoid counting the same transaction multiple times through database joins.

### Gender Distribution

Gender percentages are calculated from the actual qualifying patient population.

I did not use fixed percentages from the Figma design because the dashboard values should reflect the database records.

If no patients exist in the selected period, the application displays an appropriate empty state.

### Doctor Availability

The doctor list respects the selected date range and department filters.

Availability represents the doctor's current availability status rather than an assumed historical status.

## 7. Percentage Change Calculation

The dashboard compares the selected date range with the immediately preceding date range of the same duration.

For example, if the selected period contains seven days, it is compared with the previous seven days.

The calculation is:

```text
Percentage Change =
((Current Value - Previous Value) / abs(Previous Value)) × 100
```

One important situation is when the previous value is zero.

Dividing by zero would produce an invalid result, so I handled it separately.

| Previous Value | Current Value | Result |
|---:|---:|---|
| 100 | 120 | +20% |
| 100 | 80 | -20% |
| 0 | 0 | 0% |
| 0 | 20 | New |

When the previous value is zero and the current value is positive, the API returns null for the percentage change and the frontend displays “New.”

This is more meaningful than displaying infinity or an arbitrary percentage.

## 8. Frontend and API Integration

I used TanStack Query to manage API requests, caching, loading states and query invalidation.

Since the dashboard contains multiple independent widgets, this makes it easier to fetch and update data without managing every request manually.

The query keys include the hospital, selected dates and relevant filters. When the date range changes, the affected queries retrieve the corresponding data.

I also included loading, error and empty states because a dashboard should not assume that every API request will succeed or that every date range will contain records.

Mock data is disabled by default. If the backend fails, the frontend displays an error rather than silently replacing real data with mock values.

## 9. Appointment Request Management

I implemented appointment request approval and rejection as actual database operations rather than frontend-only changes.

Only appointments with a requested status can be approved or rejected.

The backend performs a conditional update inside a database transaction. This helps prevent two requests from successfully changing the same appointment at the same time.

The associated visit status is updated within the same transaction.

After a successful operation, the frontend refreshes the affected dashboard data.

This keeps the database and user interface consistent.

## 10. Data Seeding

I created two independent synthetic hospital datasets to demonstrate hospital-level isolation.

Each hospital contains 150 patients, 15 doctors, 300 appointments and related records.

The data covers a rolling 60-day period so that dashboard filters and comparison statistics can be tested.

The seed uses upsert operations based on stable identifiers. This helps prevent duplicate records when the seed is executed again.

However, re-seeding can restore demonstration passwords and appointment decisions, so it should only be used with development or dedicated demonstration databases.

I did not use real patient information.

## 11. Testing

I included unit, integration and browser-based end-to-end tests to verify different parts of the application.

The tests cover areas such as:

- Authentication and authorization.
- Hospital-level data isolation.
- Date-range validation.
- Dashboard calculations.
- Appointment filtering and pagination.
- Appointment request decisions.
- Frontend dashboard behavior.

The backend integration tests use PostgreSQL rather than relying entirely on mocked database responses.

I also verified that both applications could complete their production builds.

The detailed test results are documented in [Full Stack Verification](./FULL_STACK_VERIFICATION.md).

## 12. Deployment

Although the assignment mainly required a GitHub repository and setup instructions, I also deployed the application so that it could be reviewed without installing everything locally.

I used an AWS EC2 t3.small instance running Ubuntu 24.04 LTS.

Both the Next.js frontend and NestJS backend run on the same instance, along with PostgreSQL.

I chose this architecture because it was sufficient for a small demonstration application and avoided the additional cost and complexity of managing multiple cloud services.

I used systemd to manage the frontend and backend processes. This allows the applications to start automatically after a server reboot and restart after a failure.

Caddy acts as the reverse proxy. It routes API requests to the backend and other requests to the frontend. It also handles HTTPS certificate management.

I configured an Elastic IP and connected my domain through Namecheap DNS.

During deployment, I encountered a few issues:

- The initial Node.js installation provided version 18, which was incompatible with some project dependencies. I installed Node.js 24 to match the development requirements.
- The EC2 instance had limited RAM, so I configured 4 GB of swap memory before building the frontend.
- The initial seed command did not match the available npm script. I used Prisma's configured database seed command instead.
- A duplicate Caddy site definition caused configuration validation to fail. I corrected the configuration and successfully reloaded Caddy.
- Temporary HTTP Basic Authentication conflicted with the application's JWT authentication. I removed it and retained the application's existing login system.

The application is now hosted at:

https://hms360.chiragvasava.me

The hosted login has been tested successfully.

## 13. Security Considerations

I implemented several security measures within the scope of the assignment:

- bcrypt password hashing.
- JWT signature and expiry validation.
- Role-based authorization.
- Hospital-scoped database queries.
- Composite foreign keys for tenant relationships.
- Request and query validation.
- Login rate limiting.
- Environment-based secret configuration.
- HTTPS for the hosted application.
- Private internal application and database ports.

I also configured the hosted demonstration accounts separately from the publicly documented local seed credentials.

However, I would not consider the application ready for real hospital operations. It would require a more detailed security review, stronger session management, auditing, monitoring and compliance considerations.

The previous dependency audit reported unresolved backend vulnerabilities. The available automated fixes involve major dependency upgrades, so I avoided applying them without compatibility testing.

## 14. What I Would Improve With More Time

### Database Query Performance

The current dashboard calculations work well with the demonstration dataset.

However, if a hospital had millions of appointments, loading appointment records into the application for aggregation would become inefficient.

I would move more calculations into PostgreSQL using optimized aggregate queries, review indexes using EXPLAIN ANALYZE and consider precomputed daily statistics.

I would also perform load testing before introducing caching or other performance optimizations.

### Additional User Roles

Currently, the dashboard is restricted to administrators.

I would introduce more detailed permissions for receptionists, doctors and nurses.

For example, a receptionist could manage appointments and patient registrations but would not have access to revenue or financial transactions.

I would implement these restrictions on the backend, not just by hiding frontend buttons.

### Stronger Security

I would add PostgreSQL Row-Level Security, improve session handling, introduce token revocation, strengthen rate limiting and maintain audit logs for sensitive operations.

I would also resolve the outstanding dependency vulnerabilities through tested upgrades.

### Production Infrastructure

For a larger application, I would consider separating the application and database infrastructure.

A managed PostgreSQL service, automated backups, centralized monitoring, CI/CD and deployment rollback mechanisms would make the system easier to operate and maintain.

The current single-instance deployment is appropriate for the assignment but does not provide high availability.

### Additional Hospital Features

With more time, I would implement the remaining hospital-management features, including:

- Patient registration and management.
- Doctor scheduling.
- Department management.
- Medical report storage and controlled downloads.
- Billing and transaction management.
- Notifications and search.

These features were not necessary for the current dashboard assignment, so I focused on completing the required functionality first.

### Additional Testing

I would expand the test coverage to include larger datasets, concurrent requests, security testing, accessibility checks and more browser/device combinations.

I would also introduce automated visual comparison tests to measure how closely the frontend matches the original Figma design.

## Conclusion

My main priority was to deliver a working full-stack dashboard rather than only recreating the visual design.

The project helped me work through database relationships, authentication, hospital-level data isolation, API development, dashboard calculations, frontend integration, testing and cloud deployment.

I kept the implementation focused on the assignment requirements while documenting the areas that would need further work for a larger or production-level hospital management system.