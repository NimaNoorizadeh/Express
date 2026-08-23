# Chapter 2 — Routers and Middleware

This chapter introduces Express routers and application middleware. The employee endpoints move into a dedicated router, request handling is intended to move into a controller, and a logger runs before every route.

## Request flow

```text
HTTP request
    │
    ▼
express.json()
    │
    ▼
logger middleware
    │
    ▼
/employees router
    │
    ▼
employee controller
```

The logger prints the HTTP method and URL, for example:

```text
GET /employees
```

## Project structure

```text
2. first middleware/
├── controllers/
│   └── employeeController.js
├── middleware/
│   └── logger.js
├── routes/
│   └── employeeRoutes.js
├── app.js
└── package.json
```

## Current status

This chapter is an incomplete learning scaffold in the current repository:

- `controllers/employeeController.js` is empty, although the router imports five named handlers from it.
- `package.json` does not list `express`; it lists `bcrypt`, which the chapter does not use.

As committed, the server will not start successfully. To complete the exercise, export `getEmployees`, `getEmployee`, `createEmployee`, `updateEmployee`, and `deleteEmployee` from the controller, then install Express:

```bash
npm install express
```

The Chapter 1 handlers can be moved into the controller as the starting implementation.

## Run after completing the controller

```bash
npm install
npm run dev
```

The API is mounted at `http://localhost:5000/employees`. The provided scripts use Node.js watch mode and `--env-file=.env`; use Node.js 20.6 or newer.

## Routes

| Method | Router path | Full endpoint | Controller export |
| --- | --- | --- | --- |
| `GET` | `/` | `/employees` | `getEmployees` |
| `GET` | `/:id` | `/employees/:id` | `getEmployee` |
| `POST` | `/` | `/employees` | `createEmployee` |
| `PATCH` | `/:id` | `/employees/:id` | `updateEmployee` |
| `DELETE` | `/:id` | `/employees/:id` | `deleteEmployee` |

## Key idea

Middleware is a function with access to `req`, `res`, and `next`. Calling `next()` passes control to the next matching middleware or route handler. If middleware neither sends a response nor calls `next()`, the request remains pending.

## Next step

Chapter 3 adds payload validation, a JSON response for unknown routes, and centralized error handling.
