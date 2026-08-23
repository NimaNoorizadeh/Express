# Chapter 3 — Validation and Error Handling

This chapter expands the middleware pipeline with employee payload validation, a catch-all `404` response, and the structure for centralized error handling.

## What is introduced

- Validation middleware for create and partial-update payloads
- A `404 Route not found` handler after registered routes
- A four-argument Express error-handling middleware
- Controller-to-middleware error propagation with `next(error)` (once the controller is implemented)

## Validation rules

For `POST /employees`, every field is required:

| Field | Rule |
| --- | --- |
| `name` | Non-empty string |
| `role` | Non-empty string |
| `salary` | Number greater than or equal to `0` |

For `PATCH /employees/:id`, fields are optional, but every supplied field must satisfy the same rule.

Invalid create payload example (`400 Bad Request`):

```json
{
  "message": "Valid salary is required"
}
```

## Middleware order

Express executes middleware in registration order:

```text
JSON parser → logger → employee router → 404 handler → error handler
```

The `404` handler must follow all valid routes. The error handler must be registered last and must use the signature `(error, req, res, next)` so Express recognizes it as error middleware.

## Current status

This chapter is incomplete in the current repository:

- `controllers/employeeController.js` is empty.
- `middleware/errorHandler.js` is empty.
- `app.js` calls `errorHandler` but does not import it.
- `package.json` does not include `express`; its `bcrypt` dependency is unused here.

As committed, the application will fail before it can listen for requests. Complete the controller, export an `errorHandler`, import it in `app.js`, and install Express:

```bash
npm install express
```

A minimal development error handler could return a consistent `500` response while logging the original error server-side:

```js
export function errorHandler(error, req, res, next) {
  console.error(error);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    message: "Internal server error"
  });
}
```

Import it in `app.js` before registering it:

```js
import { errorHandler } from "./middleware/errorHandler.js";
```

## Run after completing the missing pieces

```bash
npm install
npm run dev
```

The server listens on port `5000`, and employee routes are mounted under `/employees`.

## Test validation

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"","role":"backend","salary":-1}'
```

## Production considerations

- Do not expose stack traces or internal exception details to clients.
- Logging and returning a response are separate concerns; log enough context to diagnose failures without recording secrets.
- Validation should reject unknown or malformed values consistently. A schema library becomes useful as payloads grow.
- Async controllers should forward rejected operations to the error handler (Express 5 can also forward rejected promises automatically).
