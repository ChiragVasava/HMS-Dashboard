# HMS 360 — Frontend Verification Report

**Verified:** 2026-11-30  
**Target:** `frontend/` (Next.js 16.4.6, React 19.3.0, TypeScript, Tailwind CSS 4.3.3)  
**Mode:** `NEXT_PUBLIC_USE_MOCK_DATA=true` (`http://localhost:3000`)

---

## 1. Implemented Next.js Routes

| Route | File | HTTP Status | Purpose |
| :--- | :--- | :--- | :--- |
| `/` | `frontend/app/page.tsx` | `307` -> `/dashboard` | Root redirect to main admin dashboard |
| `/dashboard` | `frontend/app/dashboard/page.tsx` | `200` | Main HMS 360 Admin Dashboard (all 5 rows) |
| `/login` | `frontend/app/login/page.tsx` | `200` | Admin JWT login page |

---

## 2. Figma Screens vs. Implementation Status

Source Figma file: `fAQQi4rhy8nZGe7LxX95Ho` (`HMS-360 (Copy)`), page `- Admin ` (`0:1`).

| Figma Screen | Node ID | Status | Notes |
| :--- | :--- | :--- | :--- |
| **Dashboard v1** | `83:14418` | **Implemented** | `/dashboard` — full 5-row layout, KPI sparklines, charts, gauge, tables |
| **Login** | `98:31917` | **Implemented** | `/login` — HMS 360 branded login form prepared for `POST /api/v1/auth/login` |
| **Token queue** | `83:16209` | **Not implemented** | Outside assignment scope (assignment requires dashboard + login only) |
| **Consultation workspace** | `83:16624` | **Not implemented** | Outside assignment scope |
| **Patient Registry** | `83:18413` | **Not implemented** | Outside assignment scope |
| **Doctors & schedules** | `177:9999` | **Not implemented** | Outside assignment scope |
| **Add Doctor** | `177:11371` | **Not implemented** | Outside assignment scope |
| **Add department** | `177:12101` | **Not implemented** | Outside assignment scope |
| **Register / Reset Password** | — | **Not implemented** | Outside assignment scope (assignment specifies 1 seeded admin per hospital) |

---

## 3. Interaction Audit & Classification

| Component / Control | Interaction | Classification | Verified Behavior |
| :--- | :--- | :--- | :--- |
| **Sidebar: Dashboard** | Click nav item | **Fully functional** | Navigates to `/dashboard`, active `#172554` highlight |
| **Sidebar: Collapse toggle (`<`)** | Click toggle button | **Fully functional** | Tested in Chrome: `aside` width toggles `240px` ↔ `64px`; `AppHeader` and `<main>` adjust in sync via `SidebarContext` |
| **Sidebar: Other 7 nav items** (`Patient management`, `OPD management`, `IPD management`, `Hospital operations`, `Administration`, `Invoices`, `Settings`) | Click nav item | **Outside assignment scope** | Marked `aria-disabled="true"` with tooltip; displays toast `"<module>" module is not implemented (outside dashboard assignment scope).` |
| **Header: Search Keyword + `⌘`** | Submit search | **Requires backend integration** | Displays toast indicating global search requires backend integration |
| **Header: Fullscreen button** | Click button | **Fully functional** | Calls browser `requestFullscreen()` / `exitFullscreen()` |
| **Header: Language Flag** | Click button | **Outside assignment scope** | Displays toast `"Language switching is not implemented (English only)."` |
| **Header: Notification Bell** | Click button | **Requires backend integration** | Opens notification popover explaining backend integration is required |
| **Header: Theme Sun** | Click button | **Outside assignment scope** | Displays toast `"Dark theme is outside assignment scope (Light mode only)."` |
| **Header: Admin Avatar** | Click avatar -> `Sign out` | **Fully functional** | Opens account dropdown; `Sign out` clears `hms_token` from `sessionStorage` and routes to `/login` |
| **Greeting: Date Range Picker** | Open popover, presets (`7D`/`30D`/`60D`), custom `From`/`To` + `Apply` | **Functional with development mock data** | Tested in Chrome: switching to `Last 30D` updated `All Patients` KPI from `108` to `463`, and passes `from`/`to` to all 6 backend-scoped hooks; validates `from <= to` |
| **Row 1: KPI Cards (4 cards)** | Hover sparklines / view values | **Functional with development mock data** | Renders dynamic values, `%` change badges, and Recharts `AreaChart` sparklines |
| **Row 2: Appointment Request — `All Appointments`** | Click button | **Fully functional** | Smooth-scrolls to `#latest-appointments` |
| **Row 2: Appointment Request — Approve / Reject** | Click `✓` / `⊗` | **Functional with development mock data** | Tested in Chrome: clicking `Approve` updates row to `Approved` badge and shows toast (mutation endpoint pending backend) |
| **Row 2: Patients Statistics** | Hover bars / `View All` | **Functional with development mock data** / **Outside assignment scope** | Recharts stacked bar tooltip works; `View All` shows out-of-scope toast |
| **Row 3: Patient Reports — Download** | Click download button | **Functional with development mock data** | Generates sample `.txt` report download and shows confirmation toast; `View All` shows out-of-scope toast |
| **Row 3: Patient Visits Gauge** | View segmented gauge / `View All` | **Functional with development mock data** | Custom SVG 36-segment gauge renders `totalPercent` + Male/Female breakdown; `View All` shows out-of-scope toast |
| **Row 3: Doctors List** | View availability / `View All` | **Functional with development mock data** | Displays doctors & status badges; `View All` shows out-of-scope toast |
| **Row 4: Top Departments** | Hover donut / `All Departments` | **Functional with development mock data** | Recharts donut tooltip works; `All Departments` shows out-of-scope toast |
| **Row 4: Patient Record** | View rows / `View All` | **Functional with development mock data** | Displays 4-column table; `View All` shows out-of-scope toast |
| **Row 5: Latest Appointments — Status Filter** | Select `All`, `Inprogress`, `Completed`, `Pending`, `Cancelled` | **Functional with development mock data** | Tested in Chrome: switching `All` → `Completed` filtered `Showing 1–5 of 10` → `Showing 1–5 of 6` and reset page to `1` |
| **Row 5: Latest Appointments — Pagination** | Click page `1`, `2`, `‹`, `›` | **Functional with development mock data** | Tested in Chrome: clicking `2` updated `Showing 1–5 of 10` → `Showing 6–10 of 10` |
| **Row 5: Latest Appointments — Row `⋮` Menu** | Click `⋮` | **Requires backend integration** | Opens dropdown (`View details` toast, `Update status` requires backend) |
| **Row 5: Latest Appointments — `View All`** | Click button | **Fully functional** | Resets status filter to `All` and page to `1` |
| **Login Page (`/login`)** | Email/password inputs, show/hide toggle, submit | **Functional with development mock data** | Tested in Chrome: `Show password` toggled `#password` type from `password` to `text`; mock mode banner visible; form submits to `POST /api/v1/auth/login` when mock mode is off |

---

## 4. State Coverage (Loading, Empty, Error)

All 9 data widgets in `frontend/app/dashboard/page.tsx` explicitly handle:
- **Loading state:** `isLoading` renders matching `KpiCardsRowSkeleton` or `CardSkeleton` placeholders.
- **Error state:** `isError` renders `WidgetErrorState` (`frontend/components/ui/WidgetStates.tsx`) with the error message and a **Retry** button bound to `refetch()`.
- **Empty state:** Empty arrays/null payloads render `WidgetEmptyState` (or inline table/list empty message) without crashing charts or tables.

---

## 5. Build, TypeScript & Browser Test Results

- **TypeScript (`npx tsc --noEmit`):** ✅ Exit code `0` (0 errors).
- **Production build (`npm run build`):** ✅ Exit code `0` (static prerender of `/`, `/_not-found`, `/dashboard`, `/login`, 0 warnings).
- **HTTP route check (`http://localhost:3000`):** `/` -> `307`, `/dashboard` -> `200`, `/login` -> `200`.
- **Headless Chrome (`1440×2050`) visual & DOM verification:**
  - Screenshot captured at `docs/design-reference/implemented-dashboard.png`.
  - Sidebar collapse/expand verified (`240px` → `64px` → `240px`).
  - Unsupported nav toast verified.
  - Date range preset (`Last 30D`) verified to refresh KPI summary (`108` → `463`).
  - Appointment approve button verified.
  - Status filter (`Completed`) and pagination (`Page 2`) verified.
  - Login page password visibility toggle verified.

---

## 6. Pending Backend Integrations & Known Limitations

1. **Authentication guard:** `sessionStorage.getItem('hms_token')` is attached as `Authorization: Bearer <token>` in `frontend/lib/api.ts`, and `/login` stores `access_token` on real login. Route middleware / 401 redirect should be finalized once NestJS auth is running.
2. **Additional endpoints not in assignment PDF:** `GET /api/v1/appointments/requests` is wired in `api.ts`; Patient Reports and Patient Records currently use `mockPatientReports` / `mockPatientRecords` until backend endpoints are added.
3. **Patient Record `Diagnosis` column:** Displays `gender` values under the `"Diagnosis"` header to match the Figma layout (`83:14987`).
4. **Patient Visits gauge:** `male.percent` (`69%`) and `female.percent` (`56%`) in Figma are illustrative rather than summing to `100%`.
