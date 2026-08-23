# Chapter 4 — PostgreSQL Persistence

This chapter replaces the in-memory employee array with PostgreSQL. Controllers are asynchronous, SQL values are parameterized, and a `pg` connection pool manages reusable database connections.

## Architecture

```text
Client → Express router → async controller → pg Pool → PostgreSQL
                              │
                              └──────────────→ error middleware
```

A pool avoids opening a brand-new database connection for every request. Each query borrows an available connection and returns it automatically when the operation completes.

## Prerequisites

- Node.js 20.6 or newer
- npm
- PostgreSQL 14 or newer
- A PostgreSQL role allowed to create or access `employee_db`

## Database setup

Create the database, connect to it, and create the table. In `psql`:

```sql
CREATE DATABASE employee_db;
```

Reconnect to `employee_db`, then run:

```sql
CREATE TABLE employees (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  role TEXT NOT NULL CHECK (btrim(role) <> ''),
  salary NUMERIC(12, 2) NOT NULL CHECK (salary >= 0)
);
```

Optional sample data:

```sql
INSERT INTO employees (name, role, salary)
VALUES
  ('John', 'frontend', 3000),
  ('Sarah', 'backend', 3500);
```

## Configure the connection

The committed `db/index.js` contains placeholders for the PostgreSQL username and password. Replace them locally before running the app.

For maintained or deployed code, prefer environment variables and never commit credentials. A recommended pool configuration is:

```js
const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST ?? "localhost",
  database: process.env.PGDATABASE ?? "employee_db",
  password: process.env.PGPASSWORD,
  port: Number(process.env.PGPORT ?? 5432)
});
```

Then create a local `.env` file (and add `.env` to `.gitignore`):

```dotenv
PGUSER=postgres
PGPASSWORD=replace-with-your-password
PGHOST=localhost
PGPORT=5432
PGDATABASE=employee_db
```

## Current status

The PostgreSQL controllers and router are present, but this snapshot is not runnable as committed:

- `app.js` imports `./middleware/errorHandler.js`, but the `middleware` directory is missing.
- `package.json` lists only `bcrypt`; the code requires both `express` and `pg`.
- Validation middleware is not registered, so malformed request bodies can reach the database.
- Database credentials are hard-coded placeholders.

Complete the error middleware (the Chapter 3 README contains a minimal example), install the required packages, and update the connection configuration:

```bash
npm install express pg
```

`bcrypt` is not used by the current source and can be removed unless a later authentication lesson needs it:

```bash
npm uninstall bcrypt
```

## Run after setup

```bash
npm install
npm run dev
```

The API starts at `http://localhost:5000`.

## Endpoints

| Method | Endpoint | SQL operation | Success status |
| --- | --- | --- | --- |
| `GET` | `/employees` | `SELECT ... ORDER BY id` | `200` |
| `GET` | `/employees/:id` | `SELECT ... WHERE id = $1` | `200` |
| `POST` | `/employees` | `INSERT ... RETURNING *` | `201` |
| `PATCH` | `/employees/:id` | `SELECT`, then `UPDATE ... RETURNING *` | `200` |
| `DELETE` | `/employees/:id` | `DELETE ... RETURNING *` | `200` |

All values are passed separately from SQL text through placeholders such as `$1`, which protects the queries from SQL injection through those values.

## Example request

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Ava Chen","role":"backend","salary":4200}'
```

## PostgreSQL notes

- PostgreSQL `NUMERIC` values are commonly returned by `node-postgres` as strings to avoid precision loss. A response may therefore contain `"salary": "4200.00"` rather than a JSON number.
- The update controller first reads the row and then writes it. Under concurrent updates this can lose changes; a single atomic `UPDATE` is preferable in production.
- `Number(req.params.id)` accepts values such as an empty string as `0`. Stronger integer validation should require a positive safe integer.
- Add graceful shutdown logic that stops accepting requests and calls `pool.end()` before the process exits.
- Map expected database errors (for example constraint violations or connection failures) to stable client responses without leaking database details.

## Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| `password authentication failed` | Incorrect `PGUSER` or `PGPASSWORD` |
| `database "employee_db" does not exist` | Database has not been created or `PGDATABASE` is wrong |
| `relation "employees" does not exist` | Table was not created in the selected database/schema |
| `ECONNREFUSED` | PostgreSQL is not running or host/port is incorrect |
| `Cannot find package 'express'` or `'pg'` | Required dependencies have not been installed |
| `Cannot find module ... errorHandler.js` | The missing middleware file has not yet been created |
