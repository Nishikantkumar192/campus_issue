# ANTIGRAVITY PROJECT RULES — CAMPUSPULSE MVP

1. READ DOCS FIRST: Before writing or modifying any feature, read the relevant files in `docs/` (`ARCHITECTURE.md`, `DATABASE_DESIGN.md`, `API_SPEC.md`, `ENGINES.md`, `UI_UX.md`).
2. INCREMENTAL EDITS ONLY: Never rewrite or overwrite existing working files blindly. Make targeted, incremental additions per phase.
3. CLEAN SEPARATION: Keep `client/` (React UI) and `server/` (Express REST API) strictly decoupled. Business logic belongs in `server/src/services/`, never inside React components or Mongoose models.
4. REUSABLE UI: Reuse shared components (`StatusBadge`, `PriorityBadge`, `StatCard`, `EmptyState`, `LoadingSkeleton`, `IssueTimeline`). Keep Tailwind styling consistent with `docs/UI_UX.md`.
5. VALIDATE EVERYTHING: Validate request bodies, query params, file types/sizes, and status transitions on the backend. Return clear `400/401/403/404/409` JSON errors.
6. HANDLE ERRORS GRACEFULLY: Backend must route async errors to centralized `errorMiddleware`. Frontend must display loading, empty, and error states on every page.
7. SECRETS & ENV VARS: Never commit or hardcode JWT secrets, database URIs, or API keys. Always read from `process.env` / `import.meta.env` and keep `.env.example` updated.
8. REST & RBAC STRICTNESS: Follow REST conventions and enforce JWT + `authorizeRoles(...)` on every protected endpoint. Never expose `passwordHash` or unrelated students' private info.
9. NO BLOAT / NO OVER-ENGINEERING: Do not add microservices, WebSockets, Redux, GraphQL, or paid external AI APIs. Optimize for hackathon MVP reliability and demo clarity.
10. TEST BEFORE MOVING ON: After every phase, run unit/integration tests and `npm run build` on `client/`. Only report things as passing if you actually ran them after your final edit.
11. DOC SYNC: If an endpoint, schema field, or scoring weight changes, update the matching `docs/` file in the same phase.
12. EXPLAIN DECISIONS: Summarize files touched, key design choices, and exact verification outputs at the end of every phase.
