# Railway Reservation System

This package contains the project source code for continued development.

## Project layout

- `backend/` — FastAPI backend, SQLAlchemy models, API routers and Alembic migrations
- `railway-frontend/` — Angular frontend

Generated dependencies and local secrets are intentionally excluded. Install dependencies on each computer.

## Before running

Install:
- Python (a version compatible with the packages in `backend/requirements.txt`)
- Node.js and npm (a version compatible with the Angular version in `railway-frontend/package.json`)
- PostgreSQL
- Visual Studio Code (optional)

## Backend setup (Windows PowerShell)

1. Open a terminal in the project root.
2. Run:

```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

3. Copy `.env.example` to `.env` and edit `.env` with your local PostgreSQL username, password, database name and a new secret key.
4. Create the PostgreSQL database named `railway_db` (or change the database name in `DATABASE_URL`).
5. Start the API:

```powershell
uvicorn app.main:app --reload --port 8001
```

API docs: https://railway-ticket-booking-api.onrender.com/docs

## Frontend setup (open a second terminal)

```powershell
cd railway-frontend
npm ci
npm start -- --port 4201
```

Frontend: http://localhost:4201

The backend CORS configuration in `backend/app/main.py` currently allows `http://localhost:4201`.

## Important notes

- Never commit or share your real `.env` file, passwords, database URLs containing passwords, or secret keys.
- `.env.example` is a template only. Create your own local `.env`.
- `node_modules/` and Python virtual environments are recreated with `npm ci` and `pip install -r requirements.txt`.
- This package preserves the source files from the uploaded archive; it does not claim that the application has been run or tested on your computer.
