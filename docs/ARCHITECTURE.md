# System Architecture — CampusPulse

## Overview
CampusPulse is a modular monolithic MERN application designed for hackathon reliability, fast iteration, and crystal-clear separation of concerns.

```text
+-------------------------------------------------------------------+
|                        CLIENT (React + Vite)                      |
|  +-----------------------+     +-------------------------------+  |
|  |    Student Portal     |     |       Authority Portal        |  |
|  | Dashboard / Report /  |     | Command Queue / Issue Detail /|  |
|  | Timeline / Dup Prompt |     | Assign / Merge / Analytics    |  |
|  +-----------+-----------+     +---------------+---------------+  |
|              +----------------+----------------+                  |
|                               | HTTPS / JSON / Multipart          |
|                        Axios + JWT Interceptor                    |
+-------------------------------+-----------------------------------+
                                |
                                v
+-------------------------------------------------------------------+
|                  EXPRESS API SERVER (Node.js)                     |
|  [CORS] -> [Auth/RBAC Middleware] -> [Input Validation]           |
|  [Multer Upload Middleware] -> [Centralized Error Handler]        |
|                                                                   |
|  Routes: /auth  /meta  /issues  /authority  /analytics            |
|          /notifications                                           |
|                               |                                   |
|  +----------------------------+--------------------------------+  |
|  |                     SERVICE LAYER                           |  |
|  |  +---------------+  +------------------+  +--------------+  |  |
|  |  | Auth & RBAC   |  |  Issue Workflow  |  | Upload Svc   |  |  |
|  |  +---------------+  +--------+---------+  | (Cloudinary  |  |  |
|  |                              |            |  or /uploads)|  |  |
|  |         +--------------------+---------+  +--------------+  |  |
|  |         v                    v         v                    |  |
|  |  +--------------+   +-------------+  +-------------------+  |  |
|  |  |  Duplicate   |   |  Priority   |  | Analytics &       |  |  |
|  |  |  Detection   |   |  Engine     |  | Notification Svc  |  |  |
|  |  +--------------+   +-------------+  +-------------------+  |  |
|  +----------------------------+--------------------------------+  |
+-------------------------------+-----------------------------------+
                                | Mongoose ODM
                                v
+-------------------------------------------------------------------+
|                      MONGODB ATLAS DATABASE                       |
|  [users]  [issues]  [issueReports]  [departments]                 |
|  [locations]  [notifications]                                     |
+-------------------------------------------------------------------+
```

## Core Architectural Decisions
1. **Canonical `Issue` vs Individual `IssueReport`**:
   - An `Issue` represents one real-world campus failure (e.g., "Ceiling light sparking in CS Block Room 204") and owns lifecycle status, priority score, department assignment, timeline, and `reportCount`.
   - An `IssueReport` represents one student's submission (photo, raw text, reporter ID, similarity score) linked to a parent `Issue`.
2. **Deterministic Engines (Zero Paid AI Dependencies)**:
   - Duplicate detection and priority scoring run locally in Node.js (`duplicateService.js` and `priorityService.js`) in milliseconds and produce explainable breakdowns.
3. **Dual Image Storage Strategy**:
   - Uses Cloudinary when `CLOUDINARY_*` env vars are provided; falls back automatically to local `server/uploads/` served statically at `/uploads`.
4. **In-App Notifications (No WebSocket Complexity)**:
   - Lightweight `notifications` documents created on status change, assignment, and duplicate merge, fetched via REST on navigation/refresh.
