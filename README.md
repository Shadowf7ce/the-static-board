# THE STATIC BOARD

A fictional, pseudonymous discussion archive with a restrained archival interface, a MongoDB-backed REST API, and a descriptive analytics layer. All bundled records are fictional.

## Stack

- Frontend: React, Vite, JavaScript, CSS
- Backend: Node.js, Express, Mongoose, REST API
- Database: MongoDB Atlas
- Analytics: Python, Pandas, NumPy, Matplotlib
- Tests: Node.js built-in test runner

## Run locally (Windows PowerShell)

Create `backend/.env` from `backend/.env.example` and set your Atlas connection string. Never commit `.env`.

Terminal 1:

```powershell
cd backend
npm.cmd install
npm.cmd run dev
```

Terminal 2:

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open http://localhost:5173. API: http://localhost:5000. Health check: http://localhost:5000/api/health.

## API routes

- `GET /api/discussions` — list records
- `GET /api/discussions/:id` — fetch one record
- `POST /api/discussions` — create a fictional record
- `POST /api/discussions/:id/replies` — add a reply
- `PATCH /api/discussions/:id` — update record status
- `GET /api/analytics/summary` — aggregate dashboard metrics
- `GET /api/analytics/export` — export records for the Python analysis script

## Tests

```powershell
cd backend
npm.cmd test
```

## Python analytics

```powershell
cd analytics
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
py analyze.py --api-url http://localhost:5000
```

Outputs are written to `analytics/output/` and are ignored by Git. The analysis is descriptive and based on a small fictional dataset.

## Safety and limitations

This is a portfolio prototype, not a production community platform. It has pseudonymous aliases, not authenticated user accounts; there is no role-based moderation or media upload. It includes request validation, a JSON body limit, basic security headers, configurable CORS origins, and a basic in-memory write throttle. For a public deployment, add authentication/authorization, persistent rate limiting, stronger operational monitoring, automated end-to-end tests, and production secrets management. Do not submit real personal information, allegations, or emergency reports.

See `PROJECT_STATUS.md` for verified work and remaining deliverables. The UX case study is a project artifact, not evidence of user research or a completed Figma prototype.
