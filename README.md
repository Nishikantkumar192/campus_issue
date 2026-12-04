# CampusPulse — Campus Issue Management MVP

Centralized, duplicate-aware campus issue reporting, prioritization, assignment, and analytics platform built with the MERN stack (MongoDB, Express, React, Vite, Tailwind CSS).

## Problem Solved

Students normally report broken lights, Wi-Fi outages, water leaks, and hostel maintenance issues across fragmented WhatsApp groups and verbal messages. **CampusPulse** turns those scattered complaints into:
- **Structured Reports** (category, campus location, photo, description)
- **Canonical Issue Grouping** (deterministic duplicate detection groups multiple reports under one parent issue)
- **Explainable Priority Scoring** (deterministic `0–100` scoring across safety, scope, category, location criticality, age, and duplicate count)
- **End-to-End Tracking** (live status timeline + in-app notifications)
- **Authority Command & Analytics** (priority queue, department assignment, merge tools, and recurring hotspot charts)

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS v3, React Router, Axios, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Mongoose, Multer, JWT (`jsonwebtoken`), `bcryptjs`
- **Database:** MongoDB Atlas
- **Storage:** Cloudinary (optional in `.env`) with automatic local `server/uploads/` fallback

## Local Setup

### 1. Backend (`server/`)
```bash
cd server
cp .env.example .env
# Fill in MONGODB_URI and JWT_SECRET in .env
npm install
npm run seed
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Health check endpoint: `GET http://localhost:5000/api/health`

## Demo Accounts (after seeding)

| Role | Email | Password |
| :--- | :--- | :--- |
| Student (Demo) | `student@campus.edu` | `Demo@1234` |
| Student 2 | `priya@campus.edu` | `Demo@1234` |
| Authority (Demo) | `authority@campus.edu` | `Demo@1234` |
| Admin | `admin@campus.edu` | `Demo@1234` |

*(1-Click Demo Login buttons are also available on `/login`.)*
