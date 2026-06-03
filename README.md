# ERP System

A Next.js full-stack ERP starter with a dashboard, business module screens, offline-first SQLite storage, Neon sync, validation, and mobile-ready JSON API routes.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Route Handlers for mobile API integration
- Offline-first SQLite local database for desktop usage
- Sync queue for Neon Postgres when internet is available
- Service layer for ERP business operations

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000> to view the web app.

Run a repository smoke check with:

```bash
npm run smoke
```

> Desktop/offline-first mode writes records to local SQLite at `SQLITE_DATABASE_PATH` first. If the SQLite driver is unavailable during development, the app falls back to the in-memory store and reports a pending sync warning.


## Offline-first sync model

The app now follows a local-first write path for desktop usage:

1. New and updated records are saved locally in SQLite first.
2. Every local mutation is added to `sync_queue` with a stable `clientRecordId`.
3. When internet and `NEON_DATABASE_URL` are available, the app attempts background sync after local writes; `/api/mobile/v1/sync/run` can also push pending records manually.
4. Neon writes use `ON CONFLICT (client_record_id) DO UPDATE`, so repeated sync attempts update the same remote row instead of duplicating records.
5. The UI exposes sync state as **Synced**, **Pending Sync**, or **Sync Failed** in the sidebar and dashboard.

Required environment variables:

```bash
SQLITE_DATABASE_PATH=.data/erp-local.sqlite
NEON_DATABASE_URL=postgresql://user:password@host.neon.tech/dbname?sslmode=require
```

## Demo credentials

Use these credentials against `/api/mobile/v1/auth/login` while developing locally:

```json
{
  "email": "admin@erp.local",
  "password": "Admin123!"
}
```

Protected endpoints accept `Authorization: Bearer dev-mobile-token` by default, or the value configured in `MOBILE_API_TOKEN`.

## Mobile API

The scaffold exposes versioned endpoints under `/api/mobile/v1`.

| Endpoint | Method | Auth | Purpose |
| --- | --- | --- | --- |
| `/api/mobile/v1/health` | GET | No | Service health check |
| `/api/mobile/v1/openapi` | GET | No | OpenAPI-style API contract |
| `/api/mobile/v1/auth/login` | POST | No | Returns a development bearer token |
| `/api/mobile/v1/dashboard` | GET | Bearer token | Dashboard summary, modules, alerts, and sync status |
| `/api/mobile/v1/sync/status` | GET | Bearer token | Current local SQLite sync status |
| `/api/mobile/v1/sync/run` | POST | Bearer token | Push pending SQLite records to Neon |
| `/api/mobile/v1/customers` | GET, POST | Bearer token | List or create customers |
| `/api/mobile/v1/customers/{id}` | GET, PATCH, DELETE | Bearer token | Read, update, or delete a customer |
| `/api/mobile/v1/products` | GET, POST | Bearer token | List or create products |
| `/api/mobile/v1/products/{sku}` | GET, PATCH, DELETE | Bearer token | Read, update, or delete a product |
| `/api/mobile/v1/invoices` | GET, POST | Bearer token | List invoices or create a new invoice |
| `/api/mobile/v1/invoices/{id}` | GET | Bearer token | Read invoice detail |
| `/api/mobile/v1/invoices/{id}/pay` | POST | Bearer token | Mark an invoice as paid |

## Example API calls

Login:

```bash
curl -X POST http://localhost:3000/api/mobile/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@erp.local","password":"Admin123!"}'
```

Create a customer:

```bash
curl -X POST http://localhost:3000/api/mobile/v1/customers \
  -H "Authorization: Bearer dev-mobile-token" \
  -H "Content-Type: application/json" \
  -d '{"name":"Alexandria Wholesale","email":"finance@alex.example","balance":0,"status":"active"}'
```

Create an invoice and reserve stock:

```bash
curl -X POST http://localhost:3000/api/mobile/v1/invoices \
  -H "Authorization: Bearer dev-mobile-token" \
  -H "Content-Type: application/json" \
  -d '{"customerId":"CUS-1001","lines":[{"productSku":"INV-001","description":"Thermal Receipt Printer","quantity":1,"unitPrice":185}]}'
```

## Project structure

```txt
src/app                 Web pages and API route handlers
src/components          Shared UI components
src/lib/auth.ts         Demo password verification and login helper
src/lib/services.ts     ERP business operations for dashboard, customers, products, and invoices
src/lib/local-sqlite.ts Local SQLite database, seed data, and sync queue
src/lib/neon-sync.ts    Neon sync worker with clientRecordId upserts
src/lib/store.ts        In-memory fallback data store
src/lib/validators.ts   Request validation helpers without external dependencies
src/types/erp.ts        Domain and API TypeScript types
```

## Next development milestones

1. Add packaged Electron or Tauri desktop shell around the Next.js app.
2. Add production authentication with JWT/session rotation and refresh tokens.
3. Add role-based access control per route and per ERP module.
4. Add conflict-resolution rules for two-device edits of the same record.
5. Add server-side pagination, filtering, and sorting for mobile lists.
6. Add automated tests for SQLite repositories, validators, services, and route handlers.
7. Add a complete OpenAPI schema with request/response components.
