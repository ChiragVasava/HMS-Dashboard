# HMS 360 — Figma Design Specification

**Source File:** `HMS-360 (Copy)` (`fileKey`: `fAQQi4rhy8nZGe7LxX95Ho`)  
**Figma URL:** https://www.figma.com/design/fAQQi4rhy8nZGe7LxX95Ho/HMS-360--Copy-?node-id=0-1&t=D54SGt8PetB51jHw-1  
**Primary Target Frame:** `Dashboard v1` (`nodeId`: `83:14418`, `1440 × 1977 px`) on page `- Admin ` (`nodeId`: `0:1`)  
**Reference Screenshots:**
- [dashboard-v1.png](./design-reference/dashboard-v1.png) (`1440 × 1977 px`)
- [color-and-typo.png](./design-reference/color-and-typo.png) (`1024 × 934 px`, original `1221 × 1113 px` from `Color & Typo` page `2:326`)

---

## 1. Document Structure & Available Pages

| Page Node ID | Page Name | Contents |
| :--- | :--- | :--- |
| `0:1` | `- Admin ` | Main HMS Admin screens: `Dashboard v1` (`83:14418`), `Token queue` (`83:16209`), `Consultation workspace` (`83:16624`), `Patient Registry` (`83:18413`), Auth screens (`Login`, `Register`, `Reset Password`), `Doctors & schedules` (`177:9999`), `Add Doctor` (`177:11371`), `Add department` (`177:12101`). |
| `2:316` | `Color & Typo` | Brand color palette, semantic colors, and Inter typography scale (`2:326`), plus a reference copy of `Dashboard v1` (`83:12227`). |
| `23:316` | `Page 3` | Additional design workspace page. |
| `2001:5582` | `Page 4` | Additional design workspace page. |

---

## 2. Layout Hierarchy & Grid (`Dashboard v1` — `83:14418`)

- **Canvas Frame:** `1440 × 1977 px`, light slate canvas background (`--base/light: #eef2f7`).
- **Fixed Left Navigation Sidebar (`83:15204`):** `x: 0`, `y: 0`, `width: 240 px`, `height: 1977 px` (full height), right border `1px solid #e2e8f0`.
- **Top Application Header (`83:15205`):** `x: 252`, `y: 0`, `width: 1188 px`, `height: 52 px`, bottom border `1px solid #e2e8f0`.
- **Main Content Container (`83:14419`):** `x: 271`, `y: 82.15 px`, `width: 1140 px`, `height: 1875.82 px`.
  - **Page Greeting Header (`83:14420`):** `width: 1140 px`, `height: 49 px`.
  - **Dashboard Grid (`83:14426`):** `y: 73 px` (inside `83:14419`), `width: 1140 px`, vertical stack with `24 px` row gap (`24px` horizontal gap between cards in each row):
    1. **Row 1 — KPI Sparkline Cards (`83:14427`):** `1140 × 140.82 px` — 4 equal cards (`267 × 140.82 px`, gap `24 px`).
    2. **Row 2 — Appointments & Statistics (`83:14475`):** `1140 × 403 px` — 2 columns: `Appointment Request` (`550 × 403 px`) + `Patients Statistics` (`~566 × 403 px`), gap `24 px`.
    3. **Row 3 — Reports, Visits & Doctors (`83:14676`):** `1140 × 403 px` — 3 columns: `Patient Reports` (`364 × 403 px`) + `Patient Visits` (`~363 × 403 px`) + `Doctors` (`365 × 403 px`), gap `24 px`.
    4. **Row 4 — Departments & Patient Record (`83:14941`):** `1140 × 380 px` — 2 equal flex columns (`~558 × 380 px` each), gap `24 px`.
    5. **Row 5 — Latest Appointments Table (`83:15066`):** `1140 × 380 px` — full-width table card.

---

## 3. Color System & Design Tokens

### Figma Variable Definitions (`get_variable_defs` & `get_design_context`)

| Token Name | Hex / Value | Usage |
| :--- | :--- | :--- |
| `Base/White` | `#ffffff` | Card surfaces, header, sidebar, table surface, buttons |
| `Base/Light` | `#eef2f7` | Dashboard canvas background, table header fill, action button bg |
| `Base/Primary` | `#1f6db2` | Primary brand accent, KPI icon circle (`All Patients`), command key badge |
| `Base/Dark` | `#0b0d0e` | Dark base token |
| `Primary Shades/Primary 300` | `#bcd3e8` | Secondary chart series (`Old Patients` bar fill) |
| `Grey Shades/Grey 900` | `#0f172a` | Primary headings, card titles, KPI values, body emphasis |
| `Grey/Grey 900` | `#051321` | Table header cell text |
| `Grey Shades/Grey 700` | `#334155` | Secondary body text, KPI labels, table cells, metadata |
| `Grey Shades/Grey 600` | `#475569` | Subtitle / visit info text |
| `Grey Shades/Grey 400` | `#94a3b8` | Search placeholder (`Search Keyword`) |
| `Grey Shades/Grey 200` | `#e2e8f0` | Card borders, dividers, table cell borders, outline buttons |
| `Light Shades/Light 950` | `#d0d5da` | Subtle container border/accent |
| `Light Shades/Light 400` | `#f3f6f9` | Light surface variant |
| `System/Success` | `#09800f` | Positive badges (`+20%`, `+18%`, `+12%`), `Available`, `Completed`, `Urology` |
| `Transparent/Sucess Tranparent` | `#eef9f1` | Success badge background |
| `System/Danger` | `#b71c1c` | Negative badge (`-15%`), `Unavailable` |
| `Transparent/Danger Transparent` | `#fbecea` | Danger badge background |
| `System/Info` | `#1976d2` | Info badges (`Cardiology`, `Radiology`) |
| `Transparent/Info Transparent` | `#ebf3fc` | Info badge background |
| `System/Teal` | `#00796b` | `Dermatology` badge |
| `Transparent/Teal Transparent` | `#ebf2f1` | Teal badge background |
| `System/Purple` | `#6a1b9a` | `Total Doctors` KPI icon, `ENT Surgery` / `Inprogress` badges |
| `Transparent/Purple Transparent` | `#f1ebf7` | Purple badge background |
| `System/Orange` | `#e65100` | `Appointments` KPI icon |
| `System/Pink` | `#cc25b0` | `Transactions` KPI icon |
| `Transparent/Primary Transparent` | `#ebf2f9` | Primary icon container background |
| Sidebar Active Tab | `#172554` | Active `Dashboard` nav item background (Navy / Primary Dark) |
| Sidebar Nav Text | `#707d97` | Inactive sidebar navigation item text |
| Sidebar Section Label | `#7e8299` | `MENU` section header (`Gray/Subtext`) |
| Brand Logo Accent | `#f97316` | Orange dot accent on HMS 360 logo mark |

### Additional Palette Tokens (`Color & Typo` Page `2:326`)
- **Primary Brand:** Navy `#172554`, Electric Blue `#1D4ED8`, Orange Accent `#F97316`, Slate 100 `#F1F5F9`, White `#FFFFFF`
- **Semantic:** Text Primary `#0F172A`, Text Secondary `#64748B`, Border `#CBD5E1`, Success `#16A34A`, Warning `#D97706`, Danger `#DC2626`, Info `#2563EB`
- **Chart / Extended Shades:** Purple 900 `#7736a4`, Cyan 900 `#3189a1`, Indigo 900 `#3f51a9`, Info 900 `#3683d7`, Warning 900 `#feb746`, Orange 900 `#eb642f`

---

## 4. Typography Scale

**Primary Font Family:** `Inter`  
**Brand Logo Fonts:** `Manrope` (ExtraBold `800` for `HMS 360`), `DM Sans` (Medium `500` for `HOSPITAL MANAGEMENT`), `Segoe UI` (Semibold `600` for `MENU` label).

| Style Token | Font | Size | Weight | Line Height | Usage in Dashboard |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `Heading/Heading 3` | Inter | `24.5 px` | `700` (Bold) | `28.8 px` | Center donut values (`80%`, `3656`) |
| `Heading/Heading 4` | Inter | `20 px` | `700` (Bold) | `24 px` | Page greeting (`Welcome, Admin`) |
| `Heading/Heading 5` | Inter | `17.5 px` | `700` (Bold) | `21 px` | Card titles, KPI values (`108`, `658`, `565`, `$56,523.56`) |
| `Heading/Heading 6` | Inter | `16.1 px` | `700` (Bold) | `19.3 px` | Sub-summary values (`$2512.32`, `3125+`) |
| `Body Large/Body lg Semibold` | Inter | `14 px` | `600` (SemiBold) | `21 px` | List item names, table headers, `Total No of Patients : 480` |
| `Body Large/Body lg Medium` | Inter | `14 px` | `500` (Medium) | `21 px` | Table primary text (`Patient Name`, `Doctor Name`) |
| `Font sizes/14-medium` | Inter | `14 px` | `500` (Medium) | `20 px` | Sidebar navigation items (`700` Bold when active) |
| `Body Large/Body lg Regular` | Inter | `14 px` | `400` (Regular) | `21 px` | Subtitle, KPI labels, date range, table cells, legends |
| `Body Medium/Body md Regular` | Inter | `13 px` | `400` (Regular) | `19.5 px` | Dates/times, report test names, doctor specialties |
| `Body Small/Body sm Semibold` | Inter | `12 px` | `600` (SemiBold) | `18 px` | `View All` / `All Appointments` / `All Departments` buttons |
| `Body Small/Body sm Medium` | Inter | `12 px` | `500` (Medium) | `18 px` | Status & department badges (`+20%`, `Urology`, `Available`, `Completed`) |

---

## 5. Spacing, Border Radii & Elevation

- **Card Container:** `rounded-[18px]` (`18 px`), `1px solid #e2e8f0`, `Shadow Default`: `0px 4px 14px rgba(238, 238, 238, 0.25)`.
- **Card Header:** `px-[20px] py-[16px]`, bottom border `1px solid #e2e8f0`, top corners `18 px`.
- **Card Body:** `p-[20px]`, internal list item gap `20 px` (or `8 px`–`16 px` inside items).
- **Table Container (`Latest Appointments`):** `rounded-[12px]` (`12 px`), `1px solid #e2e8f0`, cell padding `px-[16px] py-[8px]` (or `py-[12px]`), row height `50 px`.
- **Nav Tab (Active):** `rounded-[8px]` (`8 px`), `px-[12px] py-[8px]`, `gap-[8px]`, `w-[208px]`.
- **Badges & Small Buttons (`Border 2` / `Border sm`):** `rounded-[5px]` (`5 px`), badge `h-[20px] px-[8px] py-[4px]`; some `View All` buttons use `rounded-[8px]`.
- **Header Icon Buttons:** `rounded-[10px]` (`10 px`), `p-[8px]`, `16 × 16 px` icon (`32 × 32 px` total).
- **Circular Icon Containers:** `rounded-[50px]` (`9999px`), `p-[10px]`, `20 × 20 px` icon (`40 × 40 px` total).
- **Avatars:** `40 × 40 px` (`rounded-[5px]` in `Appointment Request` / `Doctors`), `32 × 32 px` (`rounded-[10px]` in `Header`), `24 × 24 px` (`rounded-[5px]` in `Latest Appointments`).

---

## 6. Component & Section Specifications

### A. Navigation Sidebar (`83:15204`, `240 × 1977 px`)
- **Brand Header (`I83:15204;83:6281`):** Cross icon (`30.91 × 30.91 px`) + orange indicator dot (`8.53 × 8.53 px`) + `HMS 360®` + `HOSPITAL MANAGEMENT`.
- **Section Label:** `MENU` (`12 px` uppercase).
- **Nav Items:**
  - `Dashboard` (Active: `#172554` fill, white bold text, grid icon)
  - `Patient management` (expandable chevron)
  - `OPD management` (expandable chevron)
  - `IPD management` (expandable chevron)
  - `Hospital operations` (expandable chevron)
  - `Administration` (expandable chevron)
  - `Invoices`
  - `Settings`
- **Collapse Toggle Button (`I83:15204;83:5869`):** `24 × 24 px` white square on right border (`rounded-[4px]`, `chevron-left` `12 px`).

### B. Top Header (`83:15205`, `1188 × 52 px`)
- **Search Input (`I83:15205;9994:245327`):** `250 × 32 px`, `rounded-[5px]`, placeholder `Search Keyword`, trailing `#1f6db2` `command` icon badge (`22 × 22 px`, `rounded-[6px]`).
- **Right Action Group:** 4 square `32 × 32 px` bordered buttons (`Minimize`, `Language Flag`, `Notifications` with unread red dot, `Theme Toggle Sun`) + `32 × 32 px` user avatar.

### C. Page Greeting & Date Filter (`83:14420`, `1140 × 49 px`)
- **Left:** `Welcome, Admin` (`20 px` Bold `#0f172a`) + `Today you have 10 visits,` (`14 px` Regular `#475569`).
- **Right (`83:14425`):** Date range picker button (`231 × 38 px`, `rounded-[5px]`, calendar `16 px` icon + `25 May 2025 - 31 May 2025`).

### D. Row 1 — KPI Sparkline Cards (`83:14427`, 4 × `267 × 140.82 px`)
Each card has a `Header` (`p-[20px]`) with a `40 × 40 px` colored icon circle, title (`14 px`), bold value (`17.5 px`), percentage badge, and a `267 × 54.82 px` SVG area sparkline at the bottom:
1. **All Patients (`83:14428`):** Icon `#1f6db2` | Value `108` | Badge `+20%` (Success)
2. **Appointments (`83:14440`):** Icon `#e65100` | Value `658` | Badge `-15%` (Danger)
3. **Total Doctors (`83:14452`):** Icon `#6a1b9a` | Value `565` | Badge `+18%` (Success)
4. **Transactions (`83:14464`):** Icon `#cc25b0` | Value `$56,523.56` | Badge `+12%` (Success)

### E. Row 2 — Appointment Request & Patients Statistics (`83:14475`, `1140 × 403 px`)
1. **Appointment Request (`83:14476`, `550 × 403 px`):**
   - Header: `Appointment Request` + `All Appointments` button.
   - 5 rows (`gap-[20px]`): `40 × 40 px` avatar, patient name (`14 px` SemiBold), date & time with `13 px` calendar/clock icons & vertical divider, department badge (`Urology`, `Cardiology`, `Dermatology`, `ENT Surgery`, `Radiology`), and two `32 × 32 px` action buttons (Reject `×` and Approve `✓` on `#eef2f7`).
2. **Patients Statistics (`83:14593`, `566 × 403 px`):**
   - Header: `Patients Statistics` + `View All` button.
   - Subheader: `Total No of Patients : 480` + legend (`New Patients` `#1f6db2`, `Old Patients` `#bcd3e8`).
   - Stacked vertical bar chart across 7 days (`25 May` – `31 May`), Y-axis `0`–`100` (step `20`).

### F. Row 3 — Patient Reports, Patient Visits & Doctors (`83:14676`, `1140 × 403 px`)
1. **Patient Reports (`83:14677`, `364 × 403 px`):**
   - Header: `Patient Reports` + `View All` button.
   - 5 rows: `40 × 40 px` tinted circular test icon, patient name, test type (`Hemoglobin`, `X Ray`, `MRI Scan`, `Blood test`, `CT Scan`), and `32 × 32 px` download button.
2. **Patient Visits (`83:14745`, `~363 × 403 px`):**
   - Header: `Patient Visits` + `View All` button.
   - Segmented semi-circular radial gauge centered with `All Patients` / `80%` (`24.5 px` Bold).
   - 2 breakdown rows below (`Male` `69%` `-15% Since Last Week`, `Female` `56%` `-15% Since Last Week`) with `40 × 40 px` gender icon circles.
3. **Doctors (`83:14882`, `365 × 403 px`):**
   - Header: `Doctors` + `View All` button.
   - 5 rows: `40 × 40 px` avatar, doctor name (`Dr. William Harrison`, `Dr. Victoria Adams`, `Dr. Jonathan Bennett`, `Dr. Natalie Brooks`, `Dr. Samuel Reed`), specialty, and status badge (`Available` green / `Unavailable` red).

### G. Row 4 — Top Departments & Patient Record (`83:14941`, `1140 × 380 px`)
1. **Top Departments (`83:14942`, `flex-1 × 380 px`):**
   - Header: `Top Departments` + `All Departments` button.
   - `180 × 180 px` multi-segment donut chart centered with `Appointments` / `3656` + 6-item legend (`Cardiology`, `Neurology`, `Dermatology`, `Orthopedics`, `Urology`, `Radiology`).
   - Bottom bordered summary box (`rounded-[5px] p-[20px]`): `$2512.32` (`Revenue Generated`) | `3125+` (`Appointments last month`).
2. **Patient Record (`83:14987`, `flex-1 × 380 px`):**
   - Header: `Patient Record` + `View All` button.
   - 4-column table (`Patient Name`, `Diagnosis` [Gender], `Department` [Badge], `Last Visit` [Date]) with 5 rows.

### H. Row 5 — Latest Appointments (`83:15066`, `1140 × 380 px`)
- Header: `Latest Appointments` + `View All` button.
- 7-column bordered table (`rounded-[12px]`):
  - `Patient ID` (`113 px`), `Patient Name` (`187 px`, with `24 × 24 px` avatar), `Session Type` (`Visit` / `Consultation`), `Doctor Name` (with `24 × 24 px` avatar), `Status` (`Inprogress` purple / `Completed` green), `Date & Time`, and trailing `⋮` vertical dots action menu.

---

## 7. Icons & Assets Inventory

All icons and raster images were verified via `get_design_context` across the 8 dashboard sections:
- **Navigation Sidebar (`83:15204`):** 12 SVG assets (brand mark + Lucide `li:*` icons: `layout-grid`, `shopping-cart`, `chevron-down`, `package`, `package-open`, `truck`, `badge-dollar-sign`, `file-chart-column`, `settings`, `chevron-left`).
- **Header (`83:15205`):** 5 SVGs (`command`, `minimize`, `bell`, `dot`, `sun`) + 2 PNGs (US flag, admin user avatar).
- **Greeting Header (`83:14420`):** 1 SVG (`calendar`).
- **KPI Cards (`83:14427`):** 4 icon SVGs + 4 sparkline/shadow SVGs.
- **Appointment Request & Statistics (`83:14475`):** 5 patient avatar PNGs + 15 SVGs (`calendar`, `clock`, divider, `x`, `check`, legend dots, 7 stacked bar SVGs).
- **Reports, Visits & Doctors (`83:14676`):** 5 doctor avatar PNGs + 9 SVGs (5 report icons, `download`, radial gauge chart, 2 gender icons).
- **Top Departments & Patient Record (`83:14941`):** 8 SVGs (donut chart, 6 legend dots, vertical divider).
- **Latest Appointments (`83:15066`):** 10 avatar PNGs (5 patients + 5 doctors) + 1 SVG (`dots-vertical`).

> **Note:** Figma MCP asset URLs (`https://www.figma.com/api/mcp/asset/...`) are temporary download URLs that expire after 7 days. When frontend implementation begins, download each SVG/PNG asset locally into the project's `public/` or `src/assets/` directory (or map standard UI icons to `lucide-react`) rather than referencing temporary URLs.

---

## 8. Remaining Limitations / Notes

- **Sparse Root Response:** Calling `get_design_context` on the full `Dashboard v1` (`83:14418`) frame returns sparse XML metadata due to node size; full-fidelity context was successfully extracted by querying all 8 child sections individually.
- **Screenshots Saved:** `dashboard-v1.png` (`83:14418`) and `color-and-typo.png` (`2:326`) are saved in `docs/design-reference/`. Individual widget crops or sub-page screenshots (e.g., `Token queue`, `Consultation workspace`, `Patient Registry`) were not downloaded yet and can be captured on demand if/when those screens are implemented.
- **SVG Charts vs. Interactive Charts:** Figma exports the sparklines, stacked bar chart, radial gauge, and donut chart as static SVGs. During implementation, these should be built with a charting library (e.g., Recharts / Chart.js / Apache ECharts) using the exact colors, dimensions, and labels documented above.
