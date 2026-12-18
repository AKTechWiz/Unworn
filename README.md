# Unworn

A token-based secondhand fashion marketplace built with Next.js (App Router, TypeScript, Tailwind CSS, shadcn/ui) and FastAPI + SQLAlchemy 2.0 + Alembic + PostgreSQL 16.

## Local Development

### 1. Start PostgreSQL 16 and Mailpit

```bash
docker compose up -d
```

- PostgreSQL: `localhost:5432` (`unworn` / `unworn` / db `unworn`)
- Mailpit SMTP: `localhost:1025`
- Mailpit Web UI: `http://localhost:8025`

### 2. Backend (FastAPI)

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
copy .env.example .env
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

Export OpenAPI schema:

```bash
python export_openapi.py
```

Run backend tests:

```bash
pytest
```

(Tests default to an isolated SQLite test database if `TEST_DATABASE_URL` is not set; set `TEST_DATABASE_URL=postgresql+psycopg://unworn:unworn@localhost:5432/unworn` to test directly against Postgres.)

### 3. Frontend (Next.js)

```bash
cd frontend
npm install
npm run gen:api
npm run dev
```

Open `http://localhost:3000` (and `http://localhost:3000/design` for the editorial style guide).
