# InternHub Platform

InternHub is a full-stack remote internship management platform built with React, Spring Boot, and MySQL.

It supports two roles:
- `Admin`: post internships, review applications, assign tasks, review reports, give feedback, and submit evaluations
- `Student`: browse internships, apply, manage assigned work, submit weekly reports, and review mentor feedback and evaluations

This repository is API-first. The frontend does not use `localStorage` for app data or auth state. Authentication is handled by the Spring Boot backend with JWT cookies and OTP-based registration.

## Repository Layout

- `src/`: React frontend source
- `public/`: static frontend assets
- `backend/`: Spring Boot + MySQL backend
- `backend/src/main/resources/db/migration/`: Flyway SQL migrations

## Stack

### Frontend
- React 19
- TypeScript
- Vite
- React Router v6
- Tailwind CSS
- React Hook Form + Zod
- Vitest + Testing Library

### Backend
- Spring Boot 3
- Spring Security
- Spring Data JPA
- Flyway
- MySQL 8
- Java Mail
- JWT-based auth with cookie delivery

## Core Features

- Email/password login
- OTP-based registration
- Role-based protected routes and backend authorization
- Internship posting and management
- Application approval and rejection
- Task assignment and completion tracking
- Weekly report submission
- Mentor feedback and final evaluation workflows
- Admin data utilities: export, import, reset

## Authentication Model

- Registration is a two-step flow: request OTP, then verify OTP
- Login and OTP verification issue auth cookies from the backend
- The frontend calls the API with `withCredentials` enabled
- Session refresh is performed via `/auth/refresh` using backend cookies
- No browser `localStorage` data persistence is used for auth or app records

## Quick Start

### 1. Frontend setup

```bash
npm install
cp .env.example .env
```

Frontend env:

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
```

### 2. Backend setup

```bash
cd backend
cp .env.example .env
```

Start MySQL and Mailpit:

```bash
docker compose up -d
```

Run the backend:

```bash
mvn spring-boot:run
```

Run the frontend from the repository root:

```bash
npm run dev
```

## Default Local URLs

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080/api/v1`
- Health endpoint: `http://localhost:8080/api/v1/health`
- Mailpit UI: `http://localhost:8025`

## Demo Accounts

Seed data is inserted automatically into an empty MySQL database.

- Admin
  - Email: `demo.admin@internhub.com`
  - Password: `demo123`
- Student
  - Email: `demo.student@internhub.com`
  - Password: `demo123`

## OTP Notes

- OTP is emailed through the backend mail configuration
- In local development, `OTP_DEV_EXPOSE_CODE=true` returns the OTP in the API response for easier testing
- You can also inspect sent OTP emails in Mailpit

## Frontend Scripts

```bash
npm run dev
npm run build
npm run test
npm run preview
```

## Backend Commands

```bash
mvn -f backend/pom.xml spring-boot:run
mvn -f backend/pom.xml -DskipTests compile
```

## Route Map

### Public
- `/login`
- `/register`

### Admin
- `/admin/dashboard`
- `/admin/post`
- `/admin/manage`
- `/admin/tasks`
- `/admin/reports`
- `/admin/feedback`
- `/admin/evaluations`

### Student
- `/student/dashboard`
- `/student/apply`
- `/student/applications`
- `/student/tasks`
- `/student/reports`
- `/student/feedback`
- `/student/evaluations`

## Main API Endpoints

### Auth
- `POST /auth/register/request-otp`
- `POST /auth/register/verify-otp`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `GET /auth/me`

### Domain
- `GET /users`
- `GET /internships`
- `GET /internships/admin/me`
- `POST /internships/admin`
- `DELETE /internships/admin/{id}`
- `GET /applications/student/me`
- `GET /applications/internship/{id}`
- `POST /applications/student/apply`
- `PATCH /applications/admin/{id}/status`
- `GET /tasks/student/me`
- `GET /tasks/admin/me`
- `POST /tasks/admin/assign`
- `DELETE /tasks/admin/{id}`
- `PATCH /tasks/student/{id}/complete`
- `GET /reports/student/me`
- `GET /reports/admin/me`
- `POST /reports/student`
- `GET /feedback/student/me`
- `GET /feedback/admin/me`
- `POST /feedback/admin/upsert`
- `GET /evaluations/student/me`
- `GET /evaluations/admin/me`
- `POST /evaluations/admin/upsert`
- `GET /admin/data/export`
- `POST /admin/data/import`
- `POST /admin/data/reset`

## Data Tools

Admin users can:
- export the full dataset as JSON
- import a dataset JSON file
- reset the database back to seeded demo data

These operations run through backend APIs and update MySQL records, not browser storage.

## Verification

Frontend:

```bash
npm run test
npm run build
```

Backend:

```bash
mvn -f backend/pom.xml -DskipTests compile
```

## Known Limits

- OTP is email-based only; Google OAuth is not implemented
- Auth cookies are configured for local development defaults and should be hardened for production
- The frontend currently uses a synchronous XHR repository layer for simple page-level data access; functional, but a future async client refactor would improve UX and maintainability
- There is no production deployment configuration in this repository yet

## Manual Smoke Test

1. Start MySQL and Mailpit from `backend/docker-compose.yml`
2. Start the Spring Boot backend
3. Start the React frontend
4. Log in with the demo admin account and post an internship
5. Log in with the demo student account and apply to an internship
6. Approve the application as admin
7. Assign a task and mark it complete as student
8. Submit a report as student
9. Submit feedback and an evaluation as admin
10. Export, import, and reset data from the admin dashboard
