# Chapter 4 — Connecting Express to PostgreSQL

The earlier chapters store employees in a JavaScript array. That data disappears whenever the server stops. This chapter moves the employee data into PostgreSQL so it can survive server restarts.

The HTTP endpoints stay almost the same. What changes is where the controllers read and write data.

## Table of contents

- [Learning goals](#learning-goals)
- [How the architecture changes](#how-the-architecture-changes)
- [Installation](#installation)
- [Project structure](#project-structure)
- [Creating the database](#creating-the-database)
- [Configuring the connection](#configuring-the-connection)
- [Understanding the connection pool](#understanding-the-connection-pool)
- [Asynchronous controllers](#asynchronous-controllers)
- [Parameterized queries](#parameterized-queries)
- [CRUD with SQL](#crud-with-sql)
- [Running and testing the API](#running-and-testing-the-api)
- [Common setup problems](#common-setup-problems)

## Learning goals

By the end of this chapter, you should understand:

- why an application needs persistent storage;
- how the `pg` package connects Node.js to PostgreSQL;
- what a connection pool does;
- why database controllers are asynchronous;
- how parameterized queries protect SQL values;
- how `SELECT`, `INSERT`, `UPDATE`, and `DELETE` correspond to CRUD;
- how database errors reach Express error middleware.

## How the architecture changes

Before PostgreSQL:

```text
Request
   ↓
Controller
   ↓
JavaScript array
```

With PostgreSQL:

```text
Request
   ↓
Router
   ↓
Async controller
   ↓
Connection pool
   ↓
PostgreSQL
```

The route still calls a controller. The controller now sends SQL through the pool instead of changing an array.

## Installation

### 1. Install PostgreSQL

Install PostgreSQL and make sure the PostgreSQL service is running. During installation, remember the username, password, and port you choose.

The common local defaults are:

```text
host: localhost
port: 5432
user: postgres
```

### 2. Open the chapter directory

```bash
cd "4. PostgreSQL"
```

### 3. Install the Node.js packages

```bash
npm install express pg
```

- `express` provides the web server and router.
- `pg` is the PostgreSQL driver for Node.js.

The existing `bcrypt` dependency is not used in this chapter and may be removed:

```bash
npm uninstall bcrypt
```

### 4. Add the error middleware

`app.js` imports:

```text
middleware/errorHandler.js
```

Create that file using the centralized error handler from Chapter 3:

```js
export function errorHandler(
  error,
  req,
  res,
  next
) {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    message: "Internal server error"
  });
}
```

## Project structure

```text
4. PostgreSQL/
├── controllers/
│   └── employeeController.js # Asynchronous database operations
├── db/
│   └── index.js              # PostgreSQL connection pool
├── middleware/
│   └── errorHandler.js       # Centralized error handling
├── routes/
│   └── employeeRoutes.js     # Employee endpoint definitions
├── app.js                    # Express application setup
├── .env                      # Local database settings; do not commit
├── package.json
└── package-lock.json
```

The database module exports one shared pool. Controllers import that pool and use it for every query, while the router remains concerned only with mapping HTTP endpoints to controller functions.

## Creating the database

Open `psql` or pgAdmin and create a database:

```sql
CREATE DATABASE employee_db;
```

Connect to `employee_db`, then create the table:

```sql
CREATE TABLE employees (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL CHECK (btrim(name) <> ''),
  role TEXT NOT NULL CHECK (btrim(role) <> ''),
  salary NUMERIC(12, 2) NOT NULL CHECK (salary >= 0)
);
```

The columns mean:

| Column | Purpose |
| --- | --- |
| `id` | Database-generated unique employee ID |
| `name` | Required employee name |
| `role` | Required job role |
| `salary` | Non-negative decimal salary |

The database constraints provide a final layer of data protection:

```text
Express validation
       ↓
Controller
       ↓
PostgreSQL constraints
```

Application validation gives the client helpful responses. Database constraints guarantee that invalid data is not stored even if a different client or script accesses the database.

Optional sample data:

```sql
INSERT INTO employees (name, role, salary)
VALUES
  ('John', 'frontend', 3000),
  ('Sarah', 'backend', 3500);
```

## Configuring the connection

The repository's `db/index.js` contains username and password placeholders. A better approach is to read the values from environment variables.

Replace the pool configuration with:

```js
import { Pool } from "pg";

const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST ?? "localhost",
  database:
    process.env.PGDATABASE ??
    "employee_db",
  password: process.env.PGPASSWORD,
  port: Number(
    process.env.PGPORT ?? 5432
  )
});

export default pool;
```

Create a `.env` file inside this chapter:

```dotenv
PGUSER=postgres
PGPASSWORD=your_postgresql_password
PGHOST=localhost
PGPORT=5432
PGDATABASE=employee_db
```

Do not commit the `.env` file because it contains a database password. Add it to `.gitignore`:

```gitignore
.env
node_modules/
```

The provided npm scripts use Node.js `--env-file=.env`, so these values are loaded when the application starts.

## Understanding the connection pool

Node.js does not communicate with PostgreSQL automatically. The `pg` package provides that connection.

The application creates:

```js
const pool = new Pool({ ... });
```

A connection pool manages reusable database connections:

```text
Express application
        ↓
Connection pool
   ├── Connection 1
   ├── Connection 2
   └── Connection 3
        ↓
PostgreSQL
```

When a controller calls `pool.query()`, the pool temporarily uses an available connection. After the query finishes, that connection becomes available for another request.

Without a pool, repeatedly opening a new connection for every request would add unnecessary overhead.

## Asynchronous controllers

A database query takes time, so `pool.query()` returns a promise.

Controllers therefore use `async`:

```js
export async function getEmployees(
  req,
  res,
  next
) {
  try {
    const result = await pool.query(
      "SELECT * FROM employees ORDER BY id"
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
}
```

`await` pauses that controller until PostgreSQL returns a result. It does not block Node.js from handling unrelated work.

The result object contains:

```js
result.rows
```

which is an array of the rows returned by PostgreSQL.

If the query fails:

```text
pool.query() rejects
       ↓
catch receives error
       ↓
next(error)
       ↓
Express error handler
```

## Parameterized queries

Consider this query:

```js
const result = await pool.query(
  "SELECT * FROM employees WHERE id = $1",
  [id]
);
```

`$1` is a placeholder. The actual value is supplied separately in the array.

```text
SQL text:  WHERE id = $1
Values:    [id]
```

This is safer than building SQL with string interpolation because the value remains data instead of becoming part of the SQL command.

Use placeholders for values received from route parameters, request bodies, forms, or any other external input.

## CRUD with SQL

| CRUD operation | HTTP method | SQL command |
| --- | --- | --- |
| Create | `POST` | `INSERT` |
| Read | `GET` | `SELECT` |
| Update | `PATCH` | `UPDATE` |
| Delete | `DELETE` | `DELETE` |

### Read all employees

```sql
SELECT *
FROM employees
ORDER BY id;
```

`ORDER BY id` makes the response order predictable.

### Read one employee

```sql
SELECT *
FROM employees
WHERE id = $1;
```

The controller reads:

```js
const employee = result.rows[0];
```

If no row exists, `result.rows[0]` is `undefined`, so the controller returns `404`.

### Create an employee

```sql
INSERT INTO employees (
  name,
  role,
  salary
)
VALUES ($1, $2, $3)
RETURNING *;
```

`RETURNING *` asks PostgreSQL to return the newly inserted row, including its generated ID.

The values array must match the placeholder order:

```js
[
  name.trim(),  // $1
  role.trim(),  // $2
  salary        // $3
]
```

### Update an employee

The controller first reads the current employee. For every field not supplied by the client, it keeps the current value:

```js
const updatedName =
  name ?? currentEmployee.name;
```

The nullish coalescing operator `??` means:

```text
Use the new value
unless it is null or undefined
```

The controller then runs:

```sql
UPDATE employees
SET
  name = $1,
  role = $2,
  salary = $3
WHERE id = $4
RETURNING *;
```

### Delete an employee

```sql
DELETE FROM employees
WHERE id = $1
RETURNING *;
```

`RETURNING *` lets the API report which employee was removed. If no row is returned, the employee did not exist.

## Running and testing the API

Make sure PostgreSQL is running, the database and table exist, and the `.env` values are correct.

Start the server:

```bash
npm run dev
```

### Read employees

```bash
curl http://localhost:5000/employees
```

### Create an employee

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Ava","role":"backend","salary":4200}'
```

### Check the stored row

In PostgreSQL:

```sql
SELECT * FROM employees ORDER BY id;
```

Restart the Express server and send the `GET` request again. The employee remains because PostgreSQL, rather than the Node.js process, owns the data.

## Common setup problems

| Error | What to check |
| --- | --- |
| `password authentication failed` | Verify `PGUSER` and `PGPASSWORD` |
| `database "employee_db" does not exist` | Create the database or correct `PGDATABASE` |
| `relation "employees" does not exist` | Create the table in the selected database |
| `ECONNREFUSED` | Start PostgreSQL and verify the host and port |
| `Cannot find package 'pg'` | Run `npm install pg` in this chapter |
| Missing `errorHandler.js` | Create the middleware file described during installation |

PostgreSQL may return a `NUMERIC` salary as a string such as `"4200.00"`. This avoids accidental precision loss and is normal behavior for many database drivers.

At this stage, the employee API has the same public operations introduced in Chapter 1, but its code is organized into application layers and its data is stored persistently in PostgreSQL.
