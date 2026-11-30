# HMS 360 — Frontend Handoff Document

> **Generated:** 2025 | **Frontend stack:** Next.js 16 · React 19 · TypeScript · Tailwind CSS 4  
> **Source Figma:** `fAQQi4rhy8nZGe7LxX95Ho` (HMS-360 Copy) — Dashboard v1 frame `83:14418`

---

## 1. Architecture Overview

```
frontend/
├── app/
│   ├── layout.tsx              # Root layout — Inter/Manrope fonts, QueryProvider, DateRangeProvider
│   ├── globals.css             # CSS variables, Tailwind 4 @theme inline, scrollbar styles
│   ├── page.tsx                # Root → redirects to /dashboard
│   ├── dashboard/
│   │   └── page.tsx            # Main dashboard page — wires all rows
│   └── login/
│       └── page.tsx            # Login page — mock or real auth
├── components/
│   ├── QueryProvider.tsx        # TanStack Query v5 provider
│   ├── layout/
│   │   ├── AppSidebar.tsx       # 240px fixed sidebar, 8 nav items, collapse button
│   │   ├── AppHeader.tsx        # 52px header — search, icons, avatar
│   │   └── DashboardLayout.tsx  # Sidebar + Header + main content area
│   ├── dashboard/
│   │   ├── GreetingHeader.tsx   # Welcome Admin + visit count + DateRangePicker
│   │   ├── DateRangePicker.tsx  # Shared date range selector (from/to)
│   │   ├── KpiCard.tsx          # 4 KPI cards with sparkline area charts
│   │   ├── SparklineChart.tsx   # Recharts AreaChart sparkline
│   │   ├── AppointmentRequestList.tsx
│   │   ├── PatientStatisticsChart.tsx  # Recharts stacked BarChart
│   │   ├── PatientReportsList.tsx
│   │   ├── PatientVisitsGauge.tsx      # Custom SVG segmented semicircular gauge
│   │   ├── DoctorsList.tsx
│   │   ├── DepartmentDonutChart.tsx    # Recharts PieChart donut
│   │   ├── PatientRecordTable.tsx
│   │   └── LatestAppointmentsTable.tsx # Paginated table with status filter
│   └── ui/
│       ├── DashboardCard.tsx
│       ├── StatusBadge.tsx
│       ├── LoadingSkeleton.tsx
│       └── Pagination.tsx
└── lib/
    ├── types.ts                 # All TypeScript interfaces
    ├── api.ts                   # Centralized API client (fetch-based)
    ├── mockData.ts              # All synthetic mock data
    ├── mockProvider.ts          # withMock() helper — controlled by NEXT_PUBLIC_USE_MOCK_DATA
    ├── context/
    │   └── DateRangeContext.tsx # Shared date range state (useDateRange hook)
    └── hooks/
        └── useDashboard.ts      # TanStack Query hooks for all data
```

---

## 2. Component Inventory

| Component | File | Props |
|---|---|---|
| `DashboardLayout` | `components/layout/DashboardLayout.tsx` | `children: ReactNode` |
| `AppSidebar` | `components/layout/AppSidebar.tsx` | none |
| `AppHeader` | `components/layout/AppHeader.tsx` | none |
| `GreetingHeader` | `components/dashboard/GreetingHeader.tsx` | `visitCount?: number` |
| `DateRangePicker` | `components/dashboard/DateRangePicker.tsx` | none — reads/writes `useDateRange()` |
| `KpiCardsRow` | `components/dashboard/KpiCard.tsx` | `allPatients, appointments, totalDoctors, transactions, changes` |
| `SparklineChart` | `components/dashboard/SparklineChart.tsx` | `data: {v: number}[], color: string, gradientId: string` |
| `AppointmentRequestList` | `components/dashboard/AppointmentRequestList.tsx` | `requests: AppointmentRequest[]` |
| `PatientStatisticsChart` | `components/dashboard/PatientStatisticsChart.tsx` | `data: PatientStats` |
| `PatientReportsList` | `components/dashboard/PatientReportsList.tsx` | `reports: PatientReport[]` |
| `PatientVisitsGauge` | `components/dashboard/PatientVisitsGauge.tsx` | `data: GenderSplit` |
| `DoctorsList` | `components/dashboard/DoctorsList.tsx` | `doctors: Doctor[]` |
| `DepartmentDonutChart` | `components/dashboard/DepartmentDonutChart.tsx` | `data: TopDepartments` |
| `PatientRecordTable` | `components/dashboard/PatientRecordTable.tsx` | `records: PatientRecord[]` |
| `LatestAppointmentsTable` | `components/dashboard/LatestAppointmentsTable.tsx` | `appointments, total, page, limit, onPageChange, onStatusFilter, statusFilter` |
| `DashboardCard` | `components/ui/DashboardCard.tsx` | `title, actionLabel?, children, noPadding?` |
| `StatusBadge` | `components/ui/StatusBadge.tsx` | `status: AppointmentStatus \| DepartmentBadgeColor` |
| `SidebarContext` | `lib/context/SidebarContext.tsx` | `collapsed`, `toggle()` |
| `ToastContext` | `lib/context/ToastContext.tsx` | `showToast(message, variant)` |
| `WidgetErrorState` / `WidgetEmptyState` | `components/ui/WidgetStates.tsx` | `title, message?, onRetry?` |
| `Pagination` | `components/ui/Pagination.tsx` | `page, total, limit, onPageChange` |

---

## 3. API Contracts

All endpoints are relative to `NEXT_PUBLIC_API_URL` (default: `http://localhost:3001`).

### 3.1 POST `/api/v1/auth/login`
```json
// Request
{ "email": "admin@hospital.com", "password": "secret" }

// Response
{
  "access_token": "eyJhbGc...",
  "user": {
    "id": "u1",
    "name": "Admin User",
    "email": "admin@hospital.com",
    "role": "admin",
    "avatar": null
  }
}
```

### 3.2 GET `/api/v1/dashboard/summary?from=YYYY-MM-DD&to=YYYY-MM-DD`
```json
{
  "allPatients": 108,
  "appointments": 658,
  "totalDoctors": 565,
  "transactions": 56523.56,
  "changes": {
    "allPatients": 20,
    "appointments": -15,
    "totalDoctors": 18,
    "transactions": 12
  }
}
```
- `changes.*` = percentage change vs. previous equivalent period
- `transactions` = total revenue in USD (float)

### 3.3 GET `/api/v1/dashboard/patient-stats?from=YYYY-MM-DD&to=YYYY-MM-DD`
```json
{
  "totalPatients": 480,
  "daily": [
    { "date": "25 May", "newPatients": 40, "oldPatients": 60 }
  ]
}
```
- `daily` array drives the stacked bar chart; one entry per day in the range.

### 3.4 GET `/api/v1/dashboard/gender-split?from=YYYY-MM-DD&to=YYYY-MM-DD`
```json
{
  "total": 480,
  "totalPercent": 80,
  "male": { "count": 331, "percent": 69, "change": -15 },
  "female": { "count": 149, "percent": 56, "change": -15 }
}
```
- `totalPercent` controls the gauge fill (0–100). Blue segments = `totalPercent / 100 * 36 segments`.
- `male.percent` and `female.percent` are independent percentages shown as stat rows — they do not need to sum to 100%.
- `change` = percentage point change vs. previous period.

### 3.5 GET `/api/v1/dashboard/top-departments`
```json
{
  "departments": [
    { "name": "Cardiology", "count": 850, "color": "#1976D2" }
  ],
  "totalAppointments": 3656,
  "revenueGenerated": 2512.32,
  "appointmentsLastMonth": 3125
}
```
- `departments` drives the donut chart slices; `color` must be a valid hex color.

### 3.6 GET `/api/v1/appointments?from=...&to=...&status=...&page=1&limit=5`
```json
{
  "data": [
    {
      "id": "APT-001",
      "patientId": "P-001",
      "patientName": "James Anderson",
      "patientAvatar": null,
      "sessionType": "Visit",
      "doctorName": "Dr. William Harrison",
      "doctorAvatar": null,
      "status": "Completed",
      "dateTime": "25 May 2025, 10:00 AM",
      "department": "Urology"
    }
  ],
  "total": 10,
  "page": 1,
  "limit": 5
}
```
- `status` filter accepts: `Inprogress`, `Completed`, `Pending`, `Cancelled` — omit for all.
- `sessionType`: `"Visit"` | `"Consultation"`

### 3.7 GET `/api/v1/appointments/requests`
```json
[
  {
    "id": "1",
    "patientName": "James Anderson",
    "patientAvatar": null,
    "date": "25 May 2025",
    "time": "10:00 AM",
    "department": "Urology"
  }
]
```

---

## 4. Data Requirements Per Widget

| Widget | Data source | Date-range aware |
|---|---|---|
| KPI Cards | `GET /dashboard/summary` | ✅ |
| Appointment Request | `GET /appointments/requests` | ❌ (all pending) |
| Patients Statistics | `GET /dashboard/patient-stats` | ✅ |
| Patient Visits Gauge | `GET /dashboard/gender-split` | ✅ |
| Patient Reports | Static until `/patients/reports` endpoint exists | ❌ |
| Doctors | Static until `/doctors` endpoint exists | ❌ |
| Top Departments | `GET /dashboard/top-departments` | ❌ |
| Patient Record | Static until `/patients/records` endpoint exists | ❌ |
| Latest Appointments | `GET /appointments` | ✅ |

---

## 5. Date Range Behavior

- **Provider:** `DateRangeProvider` in `lib/context/DateRangeContext.tsx`
- **Default range:** last 7 days (computed at runtime — not hardcoded Figma dates)
- **Hook:** `const { dateRange, setDateRange } = useDateRange()`
- **Format for API:** `format(dateRange.from, 'yyyy-MM-dd')` → `fromStr`, same for `to`
- **Widgets that consume it:** KPI summary, Patient Stats, Gender Split, Latest Appointments

---

## 6. Latest Appointments — Pagination & Filtering

| Parameter | Type | Default | Notes |
|---|---|---|---|
| `page` | number | 1 | 1-indexed |
| `limit` | number | 5 | rows per page |
| `status` | string | (all) | omit or use `All` for no filter |

The table component (`LatestAppointmentsTable`) manages no internal state — parent (`dashboard/page.tsx`) owns `page` and `statusFilter` state and passes `onPageChange`/`onStatusFilter` callbacks.

---

## 7. Auth Integration Requirements

1. After login, store `access_token` in `sessionStorage` (key: `hms_token`)
2. Add `Authorization: Bearer <token>` header to all API requests in `lib/api.ts` `request()` function
3. On 401 response: clear token, redirect to `/login`
4. No refresh-token flow implemented yet — session ends on tab close

**TODO for integration agent:**
- Add token injection in `lib/api.ts` `request()`: read from `sessionStorage.getItem('hms_token')`
- Add route guard: middleware or `useEffect` on dashboard page to redirect unauthenticated users to `/login`

---

## 8. Mock Provider

**Location:** `frontend/lib/mockProvider.ts`

**Activation:** Set `NEXT_PUBLIC_USE_MOCK_DATA=true` in `.env.local`

**Behavior:**
- Logs a bold console warning when active: `[HMS 360] MOCK MODE ACTIVE…`
- Simulates 300ms network latency
- Does NOT silently fall back — if mock is false, real API is called and errors surface

**Removal for production:**
1. Set `NEXT_PUBLIC_USE_MOCK_DATA=false` (or remove the variable)
2. The `withMock()` wrapper will call the real `apiFn` directly
3. No code changes required in hooks

---

## 9. Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Yes | `http://localhost:3001` | Backend NestJS base URL |
| `NEXT_PUBLIC_USE_MOCK_DATA` | Dev only | `true` | Enable synthetic mock data |

---

## 10. Startup & Build Commands

```powershell
# Install dependencies
Set-Location "frontend"
npm install

# Development (Turbopack, hot reload)
npm run dev
# → http://localhost:3000

# TypeScript type check
npx tsc --noEmit

# Production build
npm run build

# Production server
npm run start
```

---

## 11. Design Tokens (Exact Figma Values)

| Token | Value | Usage |
|---|---|---|
| Canvas | `#EEF2F7` | Page background |
| Card Surface | `#FFFFFF` | Card backgrounds |
| Active Sidebar | `#172554` | Sidebar bg |
| Primary Blue | `#1F6DB2` | Buttons, links, All Patients KPI |
| Text Primary | `#0F172A` | Headings, values |
| Text Secondary | `#334155` | Labels |
| Text Muted | `#475569` | Subtitles |
| Border | `#E2E8F0` | Card borders, dividers |
| Success | `#09800F` / bg `#EEF9F1` | Available badge, positive change |
| Danger | `#B71C1C` / bg `#FBECEA` | Unavailable badge, negative change |
| Info | `#1976D2` / bg `#EBF3FC` | Department badge |
| Teal | `#00796B` / bg `#EBF2F1` | Department badge |
| Purple | `#6A1B9A` / bg `#F1EBF7` | Doctors KPI, department badge |
| Orange | `#E65100` / bg `#FEF0E6` | Appointments KPI |
| Pink | `#CC25B0` / bg `#F9EAF7` | Transactions KPI |
| Chart New | `#1F6DB2` | New patients bar |
| Chart Old | `#BCD3E8` | Old patients bar |
| Card radius | `18px` | All dashboard cards |
| Table radius | `12px` | Table containers |
| Badge radius | `5px` | Status badges, change badges |
| Card padding | `20px` | Internal card padding |
| Grid gap | `24px` | Row and column gaps |

---

## 12. Known Limitations & Decisions

### Patient Record "Diagnosis" Column
- **Issue:** The Figma `Diagnosis` column actually contains gender values (`Male`/`Female`)
- **Decision:** UI label is `"Diagnosis"` to match the Figma frame; actual data field is `gender`
- **Action required:** Integration agent should map the backend `gender` field to this column, OR rename the column to `"Gender"` after design review

### Patient Visits Gauge — Illustrative Percentages
- The Figma design shows `male.percent=69%` and `female.percent=56%` which do not sum to 100%
- These are illustrative display values, not a statistical distribution
- The gauge fill is controlled solely by `genderSplit.totalPercent` (overall capacity/occupancy %)
- Backend should return independent `male.percent` and `female.percent` as share-of-total metrics

### Static Sidebar
- Sidebar is static (no routing to other management pages)
- Assignment confirmed this is acceptable

### Assets
- No Figma assets were downloaded (avatars, logo SVG, icons) — using initials avatars and Lucide icons
- If the logo SVG is needed: export from Figma node `83:15204` (Navigation Sidebar)

### Doctors & Patient Reports Endpoints
- Backend endpoints for Doctors and Patient Reports are not in the original API spec
- Currently wired to mock data only; these hooks return mock data in both mock and real modes until endpoints are added

### Font: DM Sans
- DM Sans (logo subtitle) is loaded via Google Fonts CDN in `globals.css`
- In production, host the font locally or use `next/font/google` to avoid FOUT

---

## 13. Build & Verification Results

- **TypeScript check:** ✅ `npx tsc --noEmit` — 0 errors
- **Dev server:** ✅ Running on `http://localhost:3000` (Turbopack, 636ms startup)
- **Production build:** See build output
- **Figma source verified:** ✅ `whoami` confirmed `v.chira.007@gmail.com`, edit access

---

## 14. File References

| Document | Path |
|---|---|
| This handoff | `docs/FRONTEND_HANDOFF.md` |
| Progress checklist | `docs/FRONTEND_PROGRESS.md` |
| Design spec | `docs/FIGMA_DESIGN_SPEC.md` |
| Dashboard screenshot | `docs/design-reference/dashboard-v1.png` |
| Color & typo reference | `docs/design-reference/color-and-typo.png` |
| Assignment PDF | `Practical Assignment HMS Dashboard (Full Stack).pdf` |
