# Finly Backend Design

**Date:** 2026-04-20
**Status:** Approved

## Overview

Add a Python/FastAPI backend to Finly, replacing the static `src/data/data.js` mock with a real SQLite database and REST API. The app is initially single-user (no auth) but the schema is multi-user-ready from day one. The backend runs on the same server as the frontend (cassiorodrigues.tech), with nginx proxying `/api/*` to uvicorn.

---

## Architecture

```
cassiorodrigues.tech
│
├── nginx
│    ├── /finly/*  → serves Vite static build (as today)
│    └── /api/*    → proxy_pass to uvicorn on 127.0.0.1:8000
│
├── FastAPI (uvicorn, systemd service)
│    ├── /api/accounts
│    ├── /api/cards
│    ├── /api/categories
│    ├── /api/transactions
│    ├── /api/transfers
│    └── /api/dashboard
│
└── SQLite file → /srv/finly-api/finly.db
```

The backend lives in `/srv/finly-api/` (separate from the frontend repo). The React frontend replaces static `data.js` imports with `fetch()` calls to `/api/*`. No CORS configuration needed — frontend and API share the same origin.

---

## Stack

| Layer       | Choice                        |
|-------------|-------------------------------|
| Language    | Python 3.11+                  |
| Framework   | FastAPI                       |
| Server      | Uvicorn (systemd service)     |
| ORM         | SQLAlchemy                    |
| Migrations  | Alembic                       |
| Database    | SQLite (`finly.db`)           |
| Validation  | Pydantic v2 (via FastAPI)     |

---

## Database Schema

All tables include `user_id` (FK → `users.id`) to support future multi-user auth. For the validation phase `user_id` is hardcoded to `1`.

### `users`
| Column     | Type    | Notes                    |
|------------|---------|--------------------------|
| id         | INTEGER | PK                       |
| email      | TEXT    | unique                   |
| created_at | TEXT    | ISO 8601                 |

Stub table — single row seeded at startup.

### `accounts`
| Column       | Type    | Notes                     |
|--------------|---------|---------------------------|
| id           | TEXT    | PK (e.g. "a1")            |
| user_id      | INTEGER | FK → users.id             |
| name         | TEXT    |                           |
| bank         | TEXT    |                           |
| type         | TEXT    | e.g. "Conta digital"      |
| balance      | REAL    |                           |
| color        | TEXT    | hex string                |
| last4        | TEXT    |                           |
| open_banking | INTEGER | boolean (0/1)             |
| shared       | INTEGER | boolean (0/1)             |
| created_at   | TEXT    | ISO 8601                  |

### `cards`
| Column      | Type    | Notes              |
|-------------|---------|--------------------|
| id          | TEXT    | PK                 |
| user_id     | INTEGER | FK → users.id      |
| name        | TEXT    |                    |
| last4       | TEXT    |                    |
| brand       | TEXT    | Visa / Mastercard  |
| limit       | REAL    |                    |
| used        | REAL    |                    |
| closing_day | INTEGER | day of month       |
| due_day     | INTEGER | day of month       |
| color       | TEXT    | hex string         |
| created_at  | TEXT    | ISO 8601           |

### `categories`
| Column     | Type    | Notes                              |
|------------|---------|------------------------------------|
| id         | INTEGER | PK                                 |
| user_id    | INTEGER | FK → users.id                      |
| key        | TEXT    | slug (e.g. "mercado")              |
| label      | TEXT    | display name                       |
| kind       | TEXT    | "in" / "out" / "mov"              |
| icon       | TEXT    | icon key                           |
| parent_id  | INTEGER | nullable FK → categories.id        |
| created_at | TEXT    | ISO 8601                           |

Self-referential `parent_id` supports two-level hierarchy (parent → subcategory). Transactions can reference a category at any level.

### `transactions`
| Column       | Type    | Notes                                    |
|--------------|---------|------------------------------------------|
| id           | TEXT    | PK (e.g. "t01")                          |
| user_id      | INTEGER | FK → users.id                            |
| date         | TEXT    | YYYY-MM-DD                               |
| time         | TEXT    | HH:MM                                    |
| desc         | TEXT    |                                          |
| category_id  | INTEGER | FK → categories.id                       |
| account_id   | TEXT    | nullable FK → accounts.id                |
| card_id      | TEXT    | nullable FK → cards.id                   |
| amount       | REAL    | negative = expense, positive = income    |
| method       | TEXT    | débito / crédito / PIX / TED / boleto    |
| installments | TEXT    | nullable, e.g. "3/3"                     |
| recurring    | INTEGER | boolean (0/1)                            |
| tags         | TEXT    | nullable, JSON array stored as string    |
| transfer_to  | TEXT    | nullable FK → accounts.id                |
| created_at   | TEXT    | ISO 8601                                 |

`account_id` and `card_id` are mutually exclusive — a transaction belongs to one or the other.

> **Note:** `accounts.balance` and `cards.used` are denormalized values. The transaction routers must update them atomically whenever a transaction is created, updated, or deleted (e.g. add/subtract the delta from the linked account or card balance).

### `transfers`
| Column          | Type    | Notes                          |
|-----------------|---------|--------------------------------|
| id              | INTEGER | PK                             |
| user_id         | INTEGER | FK → users.id                  |
| from_account_id | TEXT    | FK → accounts.id               |
| to_account_id   | TEXT    | FK → accounts.id               |
| amount          | REAL    |                                |
| date            | TEXT    | YYYY-MM-DD                     |
| transaction_id  | TEXT    | FK → transactions.id (origin)  |
| created_at      | TEXT    | ISO 8601                       |

A transfer creates two transaction rows atomically and one `transfers` row linking them.

---

## API Endpoints

All responses follow: `{ "data": ..., "error": null }` on success, `{ "data": null, "error": "message" }` on failure with appropriate HTTP status.

### Accounts
```
GET    /api/accounts           list all
POST   /api/accounts           create
GET    /api/accounts/{id}      get one
PUT    /api/accounts/{id}      update
DELETE /api/accounts/{id}      delete
```

### Cards
```
GET    /api/cards              list all
POST   /api/cards              create
GET    /api/cards/{id}         get one
PUT    /api/cards/{id}         update
DELETE /api/cards/{id}         delete
```

### Categories
```
GET    /api/categories         list all (flat, with parent_id)
POST   /api/categories         create
PUT    /api/categories/{id}    update
DELETE /api/categories/{id}    delete
```

### Transactions
```
GET    /api/transactions       list with optional filters:
                               ?account_id=&card_id=
                               &category_id=&month=YYYY-MM
                               &limit=&offset=
POST   /api/transactions       create
GET    /api/transactions/{id}  get one
PUT    /api/transactions/{id}  update
DELETE /api/transactions/{id}  delete
```

### Transfers
```
POST   /api/transfers          create (atomic: 2 tx rows + 1 transfer row)
```

### Dashboard
```
GET    /api/dashboard          returns:
                               - total balance (sum of all accounts)
                               - monthly income / expenses
                               - spending breakdown by category
                               - card usage totals
                               ?month=YYYY-MM  (defaults to current month)
```

---

## Project Structure

```
/srv/finly-api/
├── main.py              FastAPI app + router registration
├── database.py          SQLAlchemy engine, session factory
├── models.py            ORM model classes
├── schemas.py           Pydantic request/response schemas
├── alembic.ini
├── alembic/
│   └── versions/        versioned migration files
├── routers/
│   ├── accounts.py
│   ├── cards.py
│   ├── categories.py
│   ├── transactions.py
│   ├── transfers.py
│   └── dashboard.py
├── seed.py              seeds DB from current data.js values
├── finly.db             SQLite database file
└── requirements.txt
```

---

## Frontend Integration

`src/data/data.js` is replaced by `src/api/client.js`:

```js
const BASE = '/api'
export const get  = (path, params) => fetch(`${BASE}${path}?${new URLSearchParams(params)}`).then(r => r.json())
export const post = (path, body)   => fetch(`${BASE}${path}`, { method: 'POST',   headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json())
export const put  = (path, body)   => fetch(`${BASE}${path}`, { method: 'PUT',    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(r => r.json())
export const del  = (path)         => fetch(`${BASE}${path}`, { method: 'DELETE' }).then(r => r.json())
```

Each page that currently reads from `data.js` is updated to call the API using `useEffect` + `useState` for async loading state.

---

## Deployment

**Nginx addition** (`/etc/nginx/sites-available/finly`):
```nginx
location /api/ {
    proxy_pass http://127.0.0.1:8000/;
}
```

**Systemd service** (`/etc/systemd/system/finly-api.service`):
```ini
[Unit]
Description=Finly API
After=network.target

[Service]
WorkingDirectory=/srv/finly-api
ExecStart=/srv/finly-api/.venv/bin/uvicorn main:app --host 127.0.0.1 --port 8000
Restart=always

[Install]
WantedBy=multi-user.target
```

---

## Seed Data

`seed.py` migrates all values from the current `src/data/data.js` into the SQLite database on first run:
- 1 stub user
- 4 accounts
- 3 cards
- All categories (with parent groupings applied)
- All existing transactions

---

## Future: Multi-User Auth

The schema is ready. To add auth later:
1. Add `password_hash` to `users`, add registration/login endpoints
2. Add JWT middleware that sets `current_user_id` per request
3. All queries already filter by `user_id` — no schema changes needed
