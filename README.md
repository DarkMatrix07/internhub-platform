# InternHub React (LocalStorage V1)

InternHub is a React + TypeScript web app for remote internship management and evaluation.

## Tech Stack

- React + TypeScript + Vite
- React Router v6
- Tailwind CSS
- React Hook Form + Zod
- Vitest + React Testing Library
- localStorage persistence

## Setup

```bash
npm install
npm run dev
```

## Build and Test

```bash
npm run build
npm run test
```

## Demo Credentials

Seed data is created automatically on first run.

- Admin
  - Email: `demo.admin@internhub.com`
  - Password: `demo123`
- Student
  - Email: `demo.student@internhub.com`
  - Password: `demo123`

## Route Map

Public:
- `/login`
- `/register`

Admin:
- `/admin/dashboard`
- `/admin/post`
- `/admin/manage`
- `/admin/tasks`
- `/admin/reports`
- `/admin/feedback`
- `/admin/evaluations`

Student:
- `/student/dashboard`
- `/student/apply`
- `/student/applications`
- `/student/tasks`
- `/student/reports`
- `/student/feedback`
- `/student/evaluations`

## localStorage Keys

- `users`
- `currentUser`
- `internships`
- `applications`
- `tasks`
- `reports`
- `feedbacks`
- `evaluations`

## Review-1 Notes

- This version is intentionally localStorage-only.
- Authentication is mock/local and not secure for production.
- Data tools are available in Admin Dashboard for:
  - Reset + reseed
  - Export JSON
  - Import JSON

## Manual QA Checklist

1. Login with demo admin and verify admin routes are accessible.
2. Post a new internship and verify it appears under manage and student browse.
3. Login as student and apply to an internship.
4. Login as admin and approve/reject student application.
5. Assign task to approved student and verify student can mark complete.
6. Submit student weekly report and verify admin can view report.
7. Submit admin feedback and evaluation; verify student can view both.
8. Use data tools to export/import/reset and verify data state updates correctly.
9. Verify mobile sidebar behavior for both roles.
