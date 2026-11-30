# HMS 360 – Hospital Management Dashboard

HMS 360 is a full-stack hospital administration dashboard developed as part of a practical assignment. The application allows hospital administrators to monitor patients, appointments, doctors, departments, revenue and other hospital activities from a single dashboard.

The system supports two independent hospitals, each with its own administrator and data. An administrator can only access information belonging to their respective hospital.

The frontend follows the provided Figma design and is connected to a real PostgreSQL database through REST APIs.

## Live Demo

- **Application:** https://hms360.chiragvasava.me
- **Swagger API Documentation:** https://hms360.chiragvasava.me/api/docs/
- **GitHub Repository:** https://github.com/ChiragVasava/HMS-Dashboard

The application is deployed on AWS EC2 using Ubuntu, Caddy, systemd and PostgreSQL.

Hosted demonstration credentials are shared privately with the reviewer.

## Tech Stack

| Category | Technologies |
|---|---|
| Frontend | Next.js, React, TypeScript |
| Styling | Tailwind CSS |
| Charts | Recharts |
| State and API Management | TanStack Query |
| Backend | NestJS, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| API Documentation | Swagger / OpenAPI |
| Testing | Jest, Supertest, Playwright |
| Deployment | AWS EC2, Ubuntu, Caddy, systemd |
| Version Control | Git, GitHub |

## Features

- Administrator login and logout.
- Hospital-level data isolation.
- Dashboard summary with patient, appointment, doctor and revenue statistics.
- Date-range filtering across dashboard widgets.
- New and returning patient statistics.
- Patient gender distribution.
- Department-wise appointment and revenue statistics.
- Appointment listing with pagination and status filtering.
- Doctor listing with department and availability filtering.
- Patient records and report information.
- Appointment request approval and rejection.
- Loading, error and empty states.
- Responsive desktop and mobile layouts.
- Interactive API documentation.

All dashboard statistics are retrieved from the backend. Mock data is disabled by default.

## Application Architecture

```text
                 User's Browser
                        |
                     HTTPS
                        |
              hms360.chiragvasava.me
                        |
                  AWS Elastic IP
                        |
                  Caddy Proxy
                   /         \
                  /           \
          Next.js             NestJS
          Port 3000           Port 3001
                                  |
                           Prisma ORM
                                  |
                            PostgreSQL
                            Port 5432
```

Caddy handles HTTPS and routes frontend and API requests to their respective services.

The frontend, backend and database run on the same EC2 instance. Their internal ports are not directly exposed to the internet.

## Project Structure

```text
HMS-Dashboard/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   ├── test/
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── lib/
│   ├── public/
│   ├── tests/
│   ├── .env.example
│   └── package.json
│
├── docs/
│   ├── verification/
│   ├── design-reference/
│   ├── TECHNICAL_DECISIONS.md
│   ├── FULL_STACK_VERIFICATION.md
│   └── ASSIGNMENT_REQUIREMENTS.md
│
└── README.md
```

## Local Setup

### Prerequisites

Make sure the following are installed:

- Node.js 24 LTS
- npm
- PostgreSQL
- Git

The project was developed and tested locally using PostgreSQL 18.4 and deployed using PostgreSQL 16.15.

Docker is not required.

### 1. Clone the repository

```bash
git clone https://github.com/ChiragVasava/HMS-Dashboard.git
cd HMS-Dashboard
```

### 2. Create the database

Create a PostgreSQL database named `hms360`.

Using the PostgreSQL command-line tools:

```bash
createdb -U postgres hms360
```

Alternatively, create the database using pgAdmin or the PostgreSQL SQL shell:

```sql
CREATE DATABASE hms360;
```

Skip this step if the database already exists.

### 3. Backend setup

Navigate to the backend directory:

```bash
cd backend
npm ci
```

Create the environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Configure the database credentials and JWT secret in `.env`.

```dotenv
NODE_ENV=development
PORT=3001
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/hms360?schema=public
JWT_SECRET=YOUR_GENERATED_SECRET
JWT_TTL_SECONDS=28800
CORS_ORIGINS=http://localhost:3000
```

Generate a random JWT secret using:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Replace the placeholders with your actual values. Do not commit the `.env` file.

### 4. Database migrations and seed data

From the backend directory:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
```

The seed command creates two hospitals with independent synthetic data.

Seeding is intended for development and demonstration databases only. Do not run it against an existing production database.

### 5. Start the backend

For development:

```bash
npm run start:dev
```

For a production build:

```bash
npm run build
npm start
```

Backend URLs:

- API: http://localhost:3001/api/v1
- Swagger: http://localhost:3001/api/docs
- OpenAPI JSON: http://localhost:3001/api/docs-json

### 6. Frontend setup

Open another terminal from the repository root:

```bash
cd frontend
npm ci
```

Create the frontend environment file.

Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Linux/macOS:

```bash
cp .env.example .env.local
```

Configure the following variables:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_USE_MOCK_DATA=false
```

Start the development server:

```bash
npm run dev
```

Alternatively, create and run a production build:

```bash
npm run build
npm start
```

Open http://localhost:3000 in your browser.

Next.js public environment variables are included during the build process. Rebuild the frontend after changing them.

## Local Demo Credentials

The following accounts are available after running the development seed.

| Hospital | Email | Password |
|---|---|---|
| Hospital A | admin.a@hms360.local | HMS360-Demo-Password! |
| Hospital B | admin.b@hms360.local | HMS360-Demo-Password! |

These credentials are for locally seeded demonstration data only.

The hosted application uses separately configured passwords, which are shared privately with reviewers.

## Database Design

The database contains nine main models:

- Hospital
- User
- Patient
- Doctor
- Department
- Appointment
- Visit
- PatientReport
- Transaction

Each hospital has its own independent dataset.

### Seed Data

| Entity | Per Hospital | Total |
|---|---:|---:|
| Hospitals | 1 | 2 |
| Users | 16 | 32 |
| Patients | 150 | 300 |
| Doctors | 15 | 30 |
| Departments | 6 | 12 |
| Appointments | 300 | 600 |
| Visits | 300 | 600 |
| Patient Reports | 60 | 120 |
| Transactions | 300 | 600 |

The seeded appointment and transaction data covers a rolling 60-day period based on the seed date.

All data is synthetic and does not contain real patient information.

## API Endpoints

The following are the six main dashboard endpoints required by the assignment.

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/v1/dashboard/summary | Dashboard KPIs and percentage changes |
| GET | /api/v1/dashboard/patient-stats | New and returning patient statistics |
| GET | /api/v1/dashboard/gender-split | Patient gender distribution |
| GET | /api/v1/dashboard/top-departments | Department statistics |
| GET | /api/v1/appointments | Appointment listing and filtering |
| GET | /api/v1/doctors | Doctor listing and filtering |

Additional endpoints support authentication, patient records, report metadata and appointment request decisions.

Protected endpoints require a valid JWT belonging to an authorized hospital administrator.

For request parameters, response schemas and additional endpoints, refer to the Swagger documentation.

## Authentication and Data Isolation

The application uses JWT-based authentication and bcrypt password hashing.

After successful login, the backend identifies the administrator and their associated hospital. Every protected database query is scoped to that hospital.

The client cannot select another hospital by passing a different hospital ID.

Composite foreign keys also help prevent invalid relationships between records belonging to different hospitals.

This approach combines application-level authorization with database-level relational integrity. PostgreSQL Row-Level Security is not currently implemented.

## Dashboard Calculations

Dashboard statistics are calculated using the selected date range.

- Patient and doctor counts are based on distinct participants in non-cancelled appointments.
- Appointment totals include all appointment statuses.
- New patients are identified using their first-ever non-cancelled appointment.
- Returning patients are identified using their previous appointment history.
- Revenue includes paid USD transactions.
- Percentage changes compare the selected period with the immediately preceding period of equal duration.
- When the previous value is zero and the current value is positive, the dashboard displays “New” instead of an invalid percentage.

All date calculations use UTC.

More details are available in [Technical Decisions](./docs/TECHNICAL_DECISIONS.md).

## Testing

The project includes unit tests, backend integration tests and browser-based end-to-end tests.

### Backend

```bash
cd backend
npm test
npm run test:e2e
npm run typecheck
npm run build
```

### Frontend

```bash
cd frontend
npm run typecheck
npm run build
npm run test:e2e
```

The browser tests use Microsoft Edge through Playwright. Both applications must be running before executing frontend end-to-end tests.

Run integration and browser tests against a dedicated development or test database, not the hosted demonstration database.

Detailed results are available in [Full Stack Verification](./docs/FULL_STACK_VERIFICATION.md).

## AWS Deployment

The application is hosted on an AWS EC2 instance with the following configuration:

| Component | Configuration |
|---|---|
| Region | Asia Pacific (Sydney) |
| Instance Type | t3.small |
| Operating System | Ubuntu 24.04 LTS |
| CPU | 2 vCPUs |
| RAM | 2 GB |
| Swap | 4 GB |
| Storage | 25 GB EBS |
| Node.js | Version 24 |
| PostgreSQL | Version 16 |
| Reverse Proxy | Caddy |
| Service Management | systemd |
| DNS | Namecheap |
| HTTPS | Automatic TLS through Caddy |

Both applications run as systemd services, allowing them to restart automatically after a server reboot or application failure.

An Elastic IP provides a stable public address. The domain is configured through Namecheap DNS.

The deployment was completed without Docker or Vercel.

## Screenshots

### Hospital A – Desktop

![Hospital A Dashboard](./docs/verification/hospital-a-desktop.png)

### Hospital B – Desktop

![Hospital B Dashboard](./docs/verification/hospital-b-desktop.png)

### Mobile View

![Mobile Dashboard](./docs/verification/hospital-b-mobile.png)

### Empty Date Range

![Empty Date Range](./docs/verification/empty-range.png)

## Technical Decisions and Future Improvements

I have documented the main implementation decisions, trade-offs, security considerations and improvements I would make with additional development time.

Read the complete document here:

[Technical Decisions](./docs/TECHNICAL_DECISIONS.md)

## Current Limitations

The project is intended to demonstrate the functionality required by the practical assignment.

- The dashboard uses synthetic hospital data.
- Additional hospital-management pages outside the assignment scope are not implemented.
- Patient reports currently contain metadata rather than downloadable medical documents.
- Large-scale performance and penetration testing have not been performed.
- PostgreSQL Row-Level Security is not implemented.
- Previously reported backend dependency vulnerabilities require further review and tested dependency upgrades.
- Pixel-perfect comparison against the Figma design has not been automated.

The application has been deployed and login has been verified on the hosted environment. It is an assessment demonstration rather than a production-ready hospital management system.

## Author

**Chirag Vasava**

Computer Science and Engineering Student  
The Maharaja Sayajirao University of Baroda

- GitHub: https://github.com/ChiragVasava
- Portfolio: https://chiragvasava.me