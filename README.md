# Sentinel Trace

**AI Missing Person Detection & Smart Tracking System** — frontend demonstration.

A role-separated public-safety platform with a public website, three independent portals
(Family, Police, Administrator), a human verification gate for every AI candidate, and an
API-ready service layer for a future Django backend.

Built with **React + JavaScript + plain CSS** (Vite). No TypeScript, no Tailwind, no external
map tiles or video feeds — the demo is fully offline and self-contained.

---

## Demo accounts

| Portal | Email | Password |
| --- | --- | --- |
| Family | `priya.sharma@example.com` | `Family@123` |
| Police | `officer.rao@police.example.gov` | `Police@123` |
| Administrator | `admin@sentinel.example.gov` | `Admin@123` |

Each sign-in page has a **Use these** button that fills the fields. The OTP flow accepts
`123456`. Demo accounts are intentionally public; no real credentials exist.

## Scripts

```bash
npm install
npm run dev      # http://localhost:3000 (host 0.0.0.0)
npm run build    # production build to dist/
npm run preview  # serve the build on port 3000
npm run build:static  # one self-contained dist-static/index.html, opens by double-click
```

`build:static` builds with relative paths and hash routing, then inlines the CSS and JS into a
single HTML file, so it can be opened straight from disk (`file://`) with no server and no npm.

---

## What is implemented

### Public website
Home (hero, introduction, AI pipeline, three-step workflow, benefits, technology, CTA),
About, How It Works, Help Center (searchable FAQ), Contact (validated form), Privacy Policy,
Terms & Conditions, Emergency Help, and three separate portal entry points.

### Family portal (`/family`)
Dashboard with KPIs, quick actions, recent reports and notifications; five-step missing person
report (personal details → photograph → last-seen map pin → reporter/FIR → review); My Reports
with search, filters, sorting and pagination; case details with timeline, authorised detection
updates, map and officer contact; detection alerts (verified vs. under review); notifications;
profile; account security; privacy settings; help.

### Police portal (`/police`, dark command-centre theme)
Dashboard (cases, candidates, camera health, map, activity); missing person case management with
assignment; incoming triage queue; AI detection centre with candidate cards; simulated CCTV grid
(CCTV / PTZ / thermal) with per-camera detail and event history; map tracking with layer and
date/case filters; match verification workspace (side-by-side comparison, model metadata, quality
metrics, confirm/reject/request-evidence with a mandatory note); rescue operations with dispatch,
field updates and completion reports; investigation history; analytics with CSV export and print
to PDF; notifications; officer profile with permissions.

### Administrator portal (`/admin`)
Dashboard (users, officers, stations, cameras online/offline, cases, AI/API/database health);
user management with suspend/reactivate; officer management; station management; camera
management (registration, stream reference, GPS, station, status); AI model configuration
(models, version, threshold, thermal, tracking) with confirmation and audit note; system
monitoring (services, queues, camera relay, incidents); audit logs with filters and export;
notification configuration (channels, rules, templates, quiet hours); analytics; system settings
(retention, session policy, MFA, dangerous purge action).

---

## Project structure

```
src/
  App.jsx                  Route table and role guards
  main.jsx                 Providers (Router → Toast → Auth)
  index.css                Stylesheet entry (imports styles/*)
  styles/
    tokens.css             Colour, type, spacing, radius, elevation, motion tokens
    base.css               Reset, typography, accessibility helpers
    ui.css                 Buttons, forms, cards, badges, tables, modals, toasts, states
    layout.css             Portal shell (sidebar + topbar + content), mobile nav, drawers
    public.css             Public website and auth split-screen shell
    portal.css             KPI cards, maps, CCTV artwork, detections, timeline, stepper
    dark.css               Dark command-centre token overrides (police portal)
  components/
    ui/                    Button, Card, StatusBadge, Form, Modal/Drawer, Tabs,
                           Pagination, Feedback (skeleton/empty/error)
    shared/                Sidebar lives in layout/; StatCard, CaseCard, PersonCard,
                           ImageUploader, LocationPicker, InteractiveMap, CameraCard,
                           DetectionCard, ConfidenceIndicator, Timeline, NotificationPanel,
                           DataTable, SearchBar, FilterPanel, PageHeader, Portrait, Avatar
    charts/                Recharts wrappers with a shared visual language
    layout/                PublicLayout, AuthLayout, PortalLayout
  config/navigation.js     Single navigation model for sidebar, mobile bar and titles
  data/mockData.js         Synthetic cases, people, cameras, detections, audit, analytics
  services/                API layer (see below)
  hooks/index.js           useAsyncData, useDebounced, useDismissable
  lib/                     auth context + guards, toast context, formatting/validation utils
  pages/
    public/  auth/  family/  police/  admin/  NotFound.jsx
```

---

## API integration

Every screen reads through `src/services/*`, never directly from `data/mockData.js` (mock data is
only imported for demo lookups such as station names). Services return promises, so swapping in a
real backend requires no page rewrites.

Set one environment variable:

```bash
# .env.local
VITE_API_URL=https://api.example.gov
```

`src/services/http.js` then sends cookie-based requests (`credentials: 'include'`) to the following
endpoints:

| Service | Endpoints |
| --- | --- |
| `authService` | `POST /api/auth/login/`, `/logout/`, `/register/`, `/password-reset/`, `/verify-otp/`, `/password/` |
| `caseService` | `GET /api/cases/`, `/api/cases/:id/`, `POST /api/cases/`, `/assign/`, `/status/`; `GET /api/persons/`, `/api/stations/`, `/api/officers/` |
| `detectionService` | `GET /api/detections/`, `/api/detections/:id/`, `POST /api/detections/:id/verify/`; `GET /api/cameras/`, `POST /api/cameras/:id/stream/` |
| `adminService` | `GET /api/admin/overview/`, `PUT /api/admin/settings/`, `/ai-config/`, `POST /api/admin/users/:id/status/`, `PATCH /api/admin/cameras/:id/`, `POST /api/admin/cameras/` |
| `notificationService` | `GET /api/notifications/?audience=…`, `POST /api/notifications/read/`, WebSocket `/ws/notifications/` |

Without `VITE_API_URL`, each function awaits a simulated latency and returns demo data, so loading,
empty and error states are exercised exactly as they would be in production.

---

## Security and privacy decisions

- **Role-based routing** — `<RequireRole>` verifies both authentication and role; a signed-in family
  account is redirected away from police/admin routes (and vice versa). These guards are a usability
  layer, not the security boundary; the README of any real backend must enforce scoping server-side.
- **Session handling** — the demo stores only a display profile and expiry timestamp in
  `sessionStorage` (never `localStorage`), cleared on tab close. A 45-minute idle watchdog signs the
  user out with a toast. Passwords and tokens are never persisted; production auth would rely on an
  HttpOnly session cookie.
- **Case access** — the family case detail page verifies `reporterId` against the signed-in account
  and shows an access-restricted state otherwise.
- **Verification gate** — AI candidates are always labelled possible matches. Confirm/reject/request
  evidence requires a note of at least 15 characters; family accounts never see candidate imagery or
  precise camera coordinates for unverified matches.
- **Camera credentials** — never rendered, requested or stored client-side. The CCTV grid is explicit
  artwork tagged `DEMO`; the stream endpoint returns a message stating no video is transmitted.
- **Audit trail** — administrative and verification actions are presented as append-only, attributed
  records; the UI states that changes cannot be deleted.
- **Honest demo labelling** — footers, sidebars and CCTV/detection pages state that data is synthetic
  and no live surveillance feed is connected.

---

## Responsive behaviour

- **Desktop (>1024px):** full 256px sidebar, multi-column dashboards, 3-up CCTV grid, large map.
- **Tablet (≤1024px):** off-canvas sidebar with backdrop, two-column KPI rows, single-column panel
  layouts where needed.
- **Mobile (≤640px):** slide-in navigation, bottom tab bar with alert access, single-column cards and
  forms, touch-sized controls (≥36px), full-width map and tables with horizontal scroll.

The design respects `prefers-reduced-motion` and uses visible focus rings, labelled form controls,
ARIA roles for dialogs, tabs, meters, live regions and a skip link.

---

## Limitations (by design)

- All cases, people, cameras, detections, audit entries and metrics are **synthetic demo data**.
- No live video, no real AI inference, no SMS/email delivery, no real police API.
- Maps are a custom offline SVG of a fictional city — standard `{ lat, lng }` inputs mean the
  `InteractiveMap` component can be replaced by Leaflet/MapLibre without touching pages.
- Forms validate client-side; server-side validation, file scanning and rate limits belong to the
  Django backend.
- A filed report is kept in this tab's `sessionStorage` (`st.demo.cases.v1`) so it survives a refresh
  and still appears in *My reports* and the case detail page. It is cleared when the tab closes and is
  never transmitted. The contact form does not persist or transmit anything.
