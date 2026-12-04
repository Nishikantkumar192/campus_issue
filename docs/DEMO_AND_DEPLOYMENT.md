# Demo Script & Deployment Guide — CampusPulse

## 4-Minute Judge Demo Flow
1. **Login (`/login`):** Click **Demo Student Login** → show Student Dashboard.
2. **Submit Issue (`/student/report`):** Category `Electrical`, `CS Block`, `2nd Floor`, `Room 204`, `"Ceiling light sparking and not working"`, check Safety Hazard, attach photo, submit → note `HIGH` priority score.
3. **Duplicate Grouping:** Log in as `priya@campus.edu` (`Demo@1234`), submit `"Broken tube light in classroom 204"` in `CS Block` → Duplicate Modal shows `PROBABLE_DUPLICATE` → click **Attach My Report to This Issue** → report count increments to `2`.
4. **Authority Triage (`/authority/dashboard` -> `/authority/issues/:id`):** Click **Demo Authority Login**, open issue, show **Priority Breakdown** & **Grouped Reports (2)**, assign `Electrical Maintenance`, move to `IN_PROGRESS`, then `RESOLVED`.
5. **Closed Loop & Analytics (`/authority/analytics`):** Show Student notification/timeline update + live Category/Building/Hotspot charts.

## Deployment Checklist
- **Database:** MongoDB Atlas M0 cluster (`0.0.0.0/0` network access for demo), run `npm run seed`.
- **Backend (Render):** Root `server`, build `npm install`, start `npm start`, set `MONGODB_URI`, `JWT_SECRET`, `CORS_ORIGIN`, and `CLOUDINARY_*` (recommended so images persist across Render restarts).
- **Frontend (Vercel):** Root `client`, build `npm run build`, output `dist`, set `VITE_API_URL=https://<your-render-url>/api`.
