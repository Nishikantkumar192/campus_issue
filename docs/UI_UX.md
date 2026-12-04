# UI/UX Specification — CampusPulse

## Design Direction
Clean Campus Operations SaaS: crisp white cards (`bg-white border border-slate-200 rounded-xl`), `bg-slate-50` page background, Indigo primary CTA (`indigo-600`), `Inter` typography + `JetBrains Mono` for `CMP-xxxx` keys and scores.

## Routes
- `/login` — Email/password, student register toggle, 1-click Demo Student & Demo Authority login
- `/student/dashboard` — KPIs, notifications summary, recent issues, Quick Report CTA
- `/student/report` — Guided form + photo preview + live Duplicate Suggestion Modal
- `/student/issues` — Filterable list of own reports with grouped badge
- `/student/issues/:id` — Status stepper, grouped banner, photo, timeline
- `/authority/dashboard` — KPI row + top priority queue + recent activity
- `/authority/issues` — Search/filter/sort table with `N reports` pill
- `/authority/issues/:id` — Evidence, Priority Breakdown, Grouped Reports, Assign/Status/Priority/Merge controls, Timeline
- `/authority/analytics` — Recharts Category, Building, 14-day Trend, Recurring Hotspots, Aging Alerts

## Badge Colors
- **Priority:** `CRITICAL` (red), `HIGH` (orange), `MEDIUM` (amber), `LOW` (slate)
- **Status:** `REPORTED` (blue), `ASSIGNED` (purple), `IN_PROGRESS` (amber), `RESOLVED` (emerald), `REJECTED` (rose)

## Required Page States
Every page must explicitly handle **Loading** (skeletons), **Empty** (actionable prompt), and **Error** (inline alert + retry).
