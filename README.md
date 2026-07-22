# Finance Portfolio Tracker

A full-stack CRUD application for tracking investment holdings, built as a Finance Portfolio
Tracker assessment project.

- **Backend:** NestJS + TypeScript + TypeORM + PostgreSQL + JWT authentication
- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS
- **Database:** PostgreSQL, with versioned SQL migrations (no `synchronize`)

## Features

- User registration & login (JWT, bcrypt-hashed passwords)
- Protected investment CRUD (create, list, view, update, delete)
- Pagination, search, and sorting on the investments list
- Portfolio summary (total invested, current value, profit, profit %)
- Dockerized (Postgres + backend + frontend via `docker-compose`)

## Project Structure

```
finance-portfolio-tracker/
├── backend/            NestJS API
│   └── src/
│       ├── auth/       register/login, JWT strategy & guard
│       ├── users/      user entity + service
│       ├── investments/ investment CRUD module
│       ├── portfolio/  portfolio summary module
│       └── migrations/ TypeORM migrations
├── frontend/           Next.js dashboard (login, register, investments, summary)
├── postman/            Postman collection
└── docker-compose.yml
```

## Prerequisites

- Node.js 20+
- PostgreSQL 14+ (running locally), **or** Docker + Docker Compose

## Option A — Run with Docker Compose (recommended)

From the project root:

```bash
cp .env.example .env      # edit values if you want, defaults work out of the box
docker compose up --build
```

This starts Postgres, runs the backend's migrations automatically on container start, and serves:

- Backend API: http://localhost:3001
- Frontend: http://localhost:3000

## Option B — Run locally without Docker

### 1. Database

Create a Postgres database (adjust name/user/password to match your `.env`):

```bash
createdb finance_portfolio_tracker
```

### 2. Backend

```bash
cd backend
cp .env.example .env      # edit DB_* and JWT_SECRET as needed
npm install
npm run migration:run     # applies the SQL migrations in src/migrations
npm run start:dev         # http://localhost:3001
```

### 3. Frontend

In a separate terminal:

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                # http://localhost:3000
```

Open http://localhost:3000, register an account, and start adding investments.

## Environment Variables

### `backend/.env`

| Variable         | Description                              | Default                              |
| ---------------- | ----------------------------------------- | ------------------------------------- |
| `PORT`           | Port the API listens on                   | `3001`                                |
| `NODE_ENV`       | Environment                                | `development`                        |
| `DB_HOST`        | Postgres host                              | `localhost`                          |
| `DB_PORT`        | Postgres port                              | `5432`                               |
| `DB_USERNAME`    | Postgres username                          | `postgres`                           |
| `DB_PASSWORD`    | Postgres password                          | `postgres`                           |
| `DB_DATABASE`    | Postgres database name                     | `finance_portfolio_tracker`          |
| `JWT_SECRET`     | Secret used to sign JWTs                   | _(set your own — required)_          |
| `JWT_EXPIRES_IN` | JWT expiry                                 | `1d`                                  |
| `CORS_ORIGIN`    | Allowed frontend origin                    | `http://localhost:3000`              |

### `frontend/.env.local`

| Variable               | Description               | Default                 |
| ---------------------- | -------------------------- | ------------------------ |
| `NEXT_PUBLIC_API_URL`  | Base URL of the backend API | `http://localhost:3001` |

## Database Schema

**users**

| Column     | Type      |
| ---------- | --------- |
| id         | uuid (PK) |
| name       | varchar   |
| email      | varchar (unique) |
| password   | varchar (bcrypt hash) |
| created_at | timestamp |
| updated_at | timestamp |

**investments**

| Column           | Type      |
| ----------------- | --------- |
| id                | uuid (PK) |
| user_id           | uuid (FK → users.id, on delete cascade) |
| investment_name   | varchar   |
| investment_type   | varchar   |
| invested_amount   | numeric(14,2) |
| current_value     | numeric(14,2) |
| purchase_date     | date      |
| created_at        | timestamp |
| updated_at        | timestamp |

Migrations live in `backend/src/migrations`. Run `npm run migration:run` (backend) to apply them,
or `npm run migration:revert` to roll back the last one.

## API Documentation

Base URL: `http://localhost:3001`

All `/investments` and `/portfolio` routes require an `Authorization: Bearer <accessToken>` header
obtained from `/auth/login` or `/auth/register`.

### Auth

**POST `/auth/register`**

```json
// Request
{ "name": "Jane Doe", "email": "jane@example.com", "password": "password123" }

// Response 201
{
  "accessToken": "<jwt>",
  "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com" }
}
```

**POST `/auth/login`**

```json
// Request
{ "email": "jane@example.com", "password": "password123" }

// Response 200
{
  "accessToken": "<jwt>",
  "user": { "id": "uuid", "name": "Jane Doe", "email": "jane@example.com" }
}
```

### Investments (protected)

**POST `/investments`**

```json
// Request
{
  "investmentName": "HDFC Flexi Cap Fund",
  "investmentType": "Mutual Fund",
  "investedAmount": 10000,
  "currentValue": 12500,
  "purchaseDate": "2026-06-01"
}

// Response 201 — the created investment
```

**GET `/investments?page=1&limit=10&search=HDFC&investmentType=Mutual+Fund&sortBy=purchaseDate&order=DESC`**

Query params (all optional): `page` (default 1), `limit` (default 10), `search` (matches
`investmentName`), `investmentType` (exact match), `sortBy`
(`purchaseDate|investmentName|investedAmount|currentValue|createdAt`), `order` (`ASC|DESC`).

```json
// Response 200
{
  "data": [ { "id": "uuid", "investmentName": "...", "...": "..." } ],
  "meta": { "total": 1, "page": 1, "limit": 10, "totalPages": 1 }
}
```

**GET `/investments/:id`** — Response 200: single investment, or 404 if not found / not owned by
the caller.

**PUT `/investments/:id`** — Request body: any subset of the create fields. Response 200: updated
investment.

**DELETE `/investments/:id`** — Response 204, no body.

### Portfolio

**GET `/portfolio/summary`**

```json
// Response 200
{
  "totalInvested": 50000,
  "currentValue": 62000,
  "profit": 12000,
  "profitPercentage": 24
}
```

## Postman Collection

Import [`postman/finance-portfolio-tracker.postman_collection.json`](postman/finance-portfolio-tracker.postman_collection.json).
It uses a collection variable `baseUrl` (default `http://localhost:3001`) and automatically stores
the `accessToken` returned by Register/Login into a collection variable used by the other requests.

## Testing

```bash
cd backend
npm test
```

Unit tests cover the auth service (registration conflict/password hashing/login failure paths)
and the portfolio summary calculation.

## Notes / Design Decisions

- Passwords are hashed with bcrypt (10 salt rounds) and never returned in API responses.
- `invested_amount`/`current_value` are stored as `numeric(14,2)` and transformed to JS numbers at
  the ORM layer so API responses return numbers, not strings.
- All investment routes are scoped to the authenticated user (`user_id` filter) — one user cannot
  read, edit, or delete another user's investments.
- Migrations are hand-written SQL (via TypeORM's `MigrationInterface`) rather than
  `synchronize: true`, matching how schema changes are managed in production.
