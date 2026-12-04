# Database Design — CampusPulse (MongoDB + Mongoose)

## Collections Overview
1. `users` — Students, Authorities, Admins
2. `departments` — Maintenance departments (`ELEC`, `PLUMB`, `IT_NET`, `FACILITY`, `SANITATION`)
3. `locations` — Canonical campus buildings and criticality weights
4. `issues` — Canonical underlying campus problems
5. `issueReports` — Individual student submissions linked to `issues`
6. `notifications` — In-app status/merge updates for students

---

## 1. `users`
- `name`: `String` (required)
- `email`: `String` (required, unique, lowercase)
- `passwordHash`: `String` (required, `select: false`)
- `role`: `String` (`STUDENT` | `AUTHORITY` | `ADMIN`, required, default `STUDENT`)
- `studentId`: `String` (optional)
- `departmentId`: `ObjectId -> Department` (optional, for Authority users)
- `hostelOrBlock`: `String` (optional)
- `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ email: 1 }` (unique), `{ role: 1 }`

## 2. `departments`
- `name`: `String` (required, unique)
- `code`: `String` (required, unique)
- `categories`: `[String]`
- `leadName`: `String`
- `contactEmail`: `String`
- **Indexes:** `{ code: 1 }` (unique)

## 3. `locations`
- `building`: `String` (required)
- `code`: `String` (required, unique)
- `type`: `String` (`ACADEMIC` | `HOSTEL` | `LAB` | `COMMON` | `UTILITY`, required)
- `criticalityWeight`: `Number` (1–20, default 10)
- `floors`: `[String]`
- **Indexes:** `{ code: 1 }` (unique), `{ building: 1 }`

## 4. `issues` (Canonical Issue)
- `issueKey`: `String` (required, unique, e.g. `CMP-1001`)
- `title`: `String` (required)
- `description`: `String` (required)
- `category`: `String` (`ELECTRICAL` | `PLUMBING` | `WIFI_NETWORK` | `CLASSROOM_EQUIPMENT` | `HOSTEL_MAINTENANCE` | `SANITATION` | `INFRASTRUCTURE_SAFETY` | `OTHER`, required)
- `location`:
  - `locationId`: `ObjectId -> Location`
  - `building`: `String` (required)
  - `floor`: `String` (required)
  - `roomOrArea`: `String` (required)
  - `normalizedKey`: `String` (e.g. `cs_block|2nd_floor|room_204`)
- `keywords`: `[String]`
- `status`: `String` (`REPORTED` | `ASSIGNED` | `IN_PROGRESS` | `RESOLVED` | `REJECTED`, default `REPORTED`)
- `priorityLevel`: `String` (`LOW` | `MEDIUM` | `HIGH` | `CRITICAL`, default `MEDIUM`)
- `priorityScore`: `Number` (0–100, default 0)
- `priorityBreakdown`: `{ safety, affectedUsers, category, location, age, duplicates }`
- `safetyHazard`: `Boolean` (default `false`)
- `affectedScope`: `String` (`INDIVIDUAL` | `CLASSROOM_FLOOR` | `ENTIRE_BUILDING`, default `INDIVIDUAL`)
- `assignedDepartmentId`: `ObjectId -> Department`
- `assignedStaffName`: `String`
- `reportCount`: `Number` (default 1)
- `primaryPhotoUrl`: `String`
- `createdBy`: `ObjectId -> User` (required)
- `mergedIntoIssueId`: `ObjectId -> Issue` (optional, set when authority merges into another issue)
- `timeline`: `[{ action, status, note, actorId, actorName, actorRole, createdAt }]`
- `resolvedAt`: `Date`
- `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ issueKey: 1 }` (unique), `{ status: 1, priorityScore: -1 }`, `{ category: 1, "location.building": 1, status: 1 }`, `{ createdAt: -1 }`

## 5. `issueReports` (Individual Student Submissions)
- `issueId`: `ObjectId -> Issue` (required)
- `reporterId`: `ObjectId -> User` (required)
- `title`: `String` (required)
- `description`: `String` (required)
- `category`: `String` (required)
- `location`: `{ locationId, building, floor, roomOrArea }`
- `photoUrl`: `String`
- `isPrimary`: `Boolean` (default `false`)
- `linkType`: `String` (`ORIGINAL` | `AUTO_SUGGESTED_ACCEPTED` | `AUTHORITY_MERGED`, default `ORIGINAL`)
- `similarityScore`: `Number`
- `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ issueId: 1, createdAt: 1 }`, `{ reporterId: 1, createdAt: -1 }`

## 6. `notifications`
- `userId`: `ObjectId -> User` (required)
- `issueId`: `ObjectId -> Issue` (required)
- `issueKey`: `String`
- `title`: `String` (required)
- `message`: `String` (required)
- `isRead`: `Boolean` (default `false`)
- `createdAt`, `updatedAt`: `Date`
- **Indexes:** `{ userId: 1, isRead: 1, createdAt: -1 }`
