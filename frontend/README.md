# Student Management SPA

## Run locally

From the repository root in PowerShell:

```powershell
Set-Location frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The default API URL is `http://127.0.0.1:8000/api/v1`. Override it with
`VITE_API_BASE_URL` in `frontend/.env` if Laravel is running elsewhere.
Set `FRONTEND_URL` in the Laravel `.env` to the Vite origin if it differs from
`http://localhost:5173`.

Seeded local test accounts use the password `password`:

- Admin: `admin@example.com`
- Teacher: `teacher1@example.com`
- Student: `student1@example.com`

The quick-fill demo account buttons appear only in Vite development mode. Change
or remove all sample credentials before deploying.

## Step 4 pages

The dashboard displays live KPI and performance summaries. Admins can search,
filter, sort, and manage students and courses; teachers can view their assigned
students and courses and manage those courses' rosters. Course withdrawals are
recorded without deleting enrollment or grade history.

## Step 5 pages

Teachers can take daily attendance and enter course grades. Students have
read-only pages for their active courses, attendance history, grades, transcript,
and a downloadable report card. Gradebook score previews use the backend's
standard A–F and 4.0 GPA scale.

Before using class filters or course roster management, run `php artisan migrate`
from the Laravel project root to apply the class-membership and enrollment
withdrawal migration. This applies outstanding migrations without reseeding
existing accounts.

## Checks

```powershell
npm run lint
npm run build
```
