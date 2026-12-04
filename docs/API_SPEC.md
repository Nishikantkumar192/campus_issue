# API Specification — CampusPulse

Base URL: `/api`

## Health
- `GET /api/health` (Public) → `{ ok: true, service: "campuspulse-api" }`

## Auth & Profile
- `POST /api/auth/register` (Public) — Body: `{ name, email, password, studentId?, hostelOrBlock? }` → `201 { token, user }` (Always creates `STUDENT`)
- `POST /api/auth/login` (Public) — Body: `{ email, password }` → `200 { token, user }`
- `POST /api/auth/demo-login` (Public) — Body: `{ role: "STUDENT" | "AUTHORITY" }` → `200 { token, user }`
- `GET /api/auth/me` (JWT) → `200 { user, unreadNotifications }`

## Metadata
- `GET /api/meta/locations` (JWT) → `200 { locations }`
- `GET /api/meta/departments` (JWT) → `200 { departments }`

## Student Issues & Notifications
- `POST /api/issues/check-duplicates` (`STUDENT`) — Body: `{ category, locationId?, building, floor, roomOrArea, title, description }` → `200 { matches }`
- `POST /api/issues` (`STUDENT`, `multipart/form-data`) — Fields: `title, description, category, locationId?, building, floor, roomOrArea, safetyHazard?, affectedScope?, attachToIssueId?, similarityScore?, photo?` → `201 { issue, report, linkedToExisting }`
- `GET /api/issues/my` (`STUDENT`) — Query: `status?, page?, limit?` → `200 { items, summary }`
- `GET /api/issues/:id` (JWT) → `200 { issue, reports, userReport }` *(For `STUDENT`, verifies reporter ownership and omits sibling reporters' emails)*
- `GET /api/notifications` (JWT) → `200 { notifications, unreadCount }`
- `PATCH /api/notifications/read-all` (JWT) → `200 { success: true }`

## Authority Management (`AUTHORITY`, `ADMIN`)
- `GET /api/authority/issues` — Query: `status?, priority?, category?, building?, search?, sort?, page?, limit?` → `200 { issues, total, page, totalPages, stats }`
- `PATCH /api/authority/issues/:id/assign` — Body: `{ departmentId, assignedStaffName?, note? }` → `200 { issue }`
- `PATCH /api/authority/issues/:id/status` — Body: `{ status, note }` → `200 { issue }`
- `PATCH /api/authority/issues/:id/priority` — Body: `{ priorityLevel, note }` → `200 { issue }`
- `GET /api/authority/issues/:id/candidates` → `200 { candidates }`
- `POST /api/authority/issues/:id/merge` — Body: `{ sourceIssueId, note? }` → `200 { targetIssue, movedReportsCount }`

## Analytics (`AUTHORITY`, `ADMIN`)
- `GET /api/analytics/overview` — Query: `days?` (default `14`) → `200 { kpis, byCategory, byBuilding, byStatus, overTime, recurringHotspots, agingIssues }`
