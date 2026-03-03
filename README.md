# Cloud ToDo (MVP)

Backend + frontend MVP for a cloud-ready ToDo app.

## Stack

- **Backend**: Node.js + TypeScript + Express, layered architecture (controller → service → repository)
- **DB**: PostgreSQL (RDS/Aurora-ready), **Knex migrations**
- **Auth (MVP)**: `X-API-Key`
- **Logs**: structured JSON logs to stdout (CloudWatch Logs friendly)
- **Frontend**: React + Vite (static build for S3/CloudFront)
- **API docs**: OpenAPI (`backend/openapi.yaml`) + Swagger UI (`/docs`)

## Local run (Docker Compose)

Prerequisite: Docker Desktop + Compose.

```bash
docker compose up --build
```

- **API**: `http://localhost:8080`
- **Swagger UI**: `http://localhost:8080/docs`
- **Frontend**: `http://localhost:8088`

Default local API key in `docker-compose.yml`: `local-dev` (can be changed).
The web UI has an **API key** input (stored in `localStorage`).

## Environment variables

### Backend (`backend`)

- **PORT**: default `8080`
- **DATABASE_URL**: e.g. `postgres://postgres:postgres@localhost:5432/todo`
- **API_KEY**: required (used by `X-API-Key`)
- **CORS_ORIGINS**: optional, comma-separated list

Example: `backend/.env.example`

### Frontend (`frontend`)

- **VITE_API_BASE_URL**: optional. Empty means “same origin” (works behind CloudFront/nginx proxy).
- **VITE_API_KEY**: optional default key (UI input overrides it).

Example: `frontend/.env.example`

## Database migrations

Run in `backend`:

```bash
npm run migrate:latest
```

Rollback:

```bash
npm run migrate:rollback
```

## Tests

### Backend

Unit + integration tests live under `backend/tests`.

Integration tests require a reachable Postgres and `DATABASE_URL` set.

```bash
cd backend
npm test
```

## Deployment URLs (fill after deploy)

- **Frontend (CloudFront)**: `<TODO>`
- **API (App Runner)**: `<TODO>`

