# Student Management System (SMS)

A full-stack Student Management System with a **React + Vite** frontend and **Express + PostgreSQL** REST API.

## Features

- **Role-based portals**: Admin, Teacher, Student
- **JWT authentication** with login, registration, profile management
- **Admin**: users, departments, courses, timetables, enrollments, announcements, reports, **requests**
- **Teacher**: courses, lessons, assignments, submissions, grades, attendance, announcements
- **Student**: courses, assignments, lessons, grades, attendance, schedule, announcements, **requests**
- **Requests workflow**: Admin sends tasks to students/teachers; recipients respond from their portal

## Tech Stack

| Layer    | Technology        |
|----------|-------------------|
| Frontend | React 19, Vite, React Router |
| Backend  | Node.js, Express 5 |
| Database | PostgreSQL        |
| Auth     | JWT (jsonwebtoken), bcrypt |

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure database

Copy and edit the server environment file:

```bash
cp .env.server.example .env.server
```

Edit `.env.server`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=sms_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your_secret_key
PORT=3001
```

### 3. Create database and seed data

```bash
# Create database (in psql or pgAdmin)
CREATE DATABASE sms_db;

# Run schema + seed data
psql -U postgres -d sms_db -f server/schema.sql

# Apply incremental migrations (requests, attendance sessions, etc.)
npm run migrate
```

### 4. Start the application

```bash
# Start API + frontend together
npm run dev:all
```

- Frontend: http://localhost:5173
- API: http://localhost:3001/api/health

## Demo Accounts

All demo accounts use password: **`password`**

| Role    | Email             |
|---------|-------------------|
| Admin   | admin@sms.com     |
| Teacher | teacher@sms.com   |
| Student | student@sms.com   |

## Project Structure

```
vite-project/
├── src/                 # React frontend
│   ├── pages/           # Admin, Teacher, Student, Auth pages
│   ├── layouts/         # Role-based layouts
│   ├── contexts/        # Auth context
│   └── services/api.js  # API client
├── server/              # Express API
│   ├── routes/          # REST endpoints
│   ├── middleware/      # JWT auth, RBAC
│   ├── schema.sql       # Full DB schema + seed
│   └── migrate.js       # Incremental migrations
└── .env.server          # Server configuration
```

## API Endpoints

Base URL: `/api`

| Group         | Endpoints                                      |
|---------------|------------------------------------------------|
| Auth          | `/auth/login`, `/auth/register`, `/auth/me`    |
| Users         | `/users` (CRUD, admin)                         |
| Courses       | `/courses`                                     |
| Enrollments   | `/enrollments`, `/enrollments/course/:id/students` |
| Requests      | `/requests` (admin create, users respond)      |
| Dashboard     | `/dashboard/stats` (role-aware)                |

## Scripts

| Command          | Description                    |
|------------------|--------------------------------|
| `npm run dev`    | Start Vite dev server          |
| `npm run server` | Start Express API              |
| `npm run dev:all`| Start both concurrently        |
| `npm run migrate`| Run DB migrations              |
| `npm run build`  | Build frontend for production  |

## Notes

- The `backend/` folder is an **incomplete duplicate** Laravel scaffold (no routes/controllers wired). You can safely delete it — the working API is in `server/`.
- Vite proxies `/api` to `http://localhost:3001` during development.
