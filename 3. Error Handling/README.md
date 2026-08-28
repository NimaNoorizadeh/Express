# Chapter 3 — Validation and Error Handling

An API must handle more than successful requests. Clients may send missing fields, invalid values, unknown IDs, or completely unknown URLs. Database and programming errors can also occur.

This chapter shows where each type of failure belongs in an Express application.

## Table of contents

- [Learning goals](#learning-goals)
- [Installation](#installation)
- [Project structure](#project-structure)
- [Types of API errors](#types-of-api-errors)
- [Validating employee data](#validating-employee-data)
- [Create validation vs update validation](#create-validation-vs-update-validation)
- [The 404 handler](#the-404-handler)
- [The centralized error handler](#the-centralized-error-handler)
- [Middleware order](#middleware-order)
- [Completing this chapter](#completing-this-chapter)
- [Testing error responses](#testing-error-responses)

## Learning goals

By the end of this chapter, you should understand:

- why incoming data must be validated;
- how validation middleware can stop an invalid request;
- why `POST` and `PATCH` need different validation rules;
- the difference between an unknown route and an application error;
- how `next(error)` reaches centralized error middleware;
- why error middleware has four parameters;
- why middleware registration order matters.

## Installation

### 1. Open the chapter directory

```bash
cd "3. Error Handling"
```

### 2. Install Express

```bash
npm install express
```

The existing `bcrypt` dependency is not used in this chapter.

### 3. Complete the controller and error handler

The repository contains the router and validation middleware, but the employee controller and error-handler files still need their implementations. Follow [Completing this chapter](#completing-this-chapter) before starting the server.

### 4. Create the environment file

The included npm scripts use `--env-file=.env`. This lesson does not require environment variables yet, but the file must exist. Create an empty file named `.env` in this directory.

### 5. Start the development server

```bash
npm run dev
```

The API listens on `http://localhost:5000`.

## Project structure

```text
3. Error Handling/
├── controllers/
│   └── employeeController.js  # Employee request handlers
├── middleware/
│   ├── errorHandler.js        # Centralized unexpected-error response
│   ├── logger.js              # Request logging
│   └── validateEmployee.js    # Create and update validation
├── routes/
│   └── employeeRoutes.js      # Employee endpoint definitions
├── app.js                     # Application setup and middleware order
├── package.json
└── package-lock.json
```

The structure keeps request validation outside the controllers and gives unexpected errors a single response path. This lets controllers concentrate on employee operations while middleware handles concerns shared across routes.

## Types of API errors

Not every unsuccessful request has the same cause.

| Situation | Example | Response |
| --- | --- | --- |
| Invalid request data | Negative salary | `400 Bad Request` |
| Missing resource | Employee ID does not exist | `404 Not Found` |
| Unknown route | `GET /something` | `404 Not Found` |
| Unexpected failure | A controller throws an error | `500 Internal Server Error` |

Separating these cases produces clearer code and more useful client responses.

## Validating employee data

Without validation, a client could create data such as:

```json
{
  "name": "",
  "role": 123,
  "salary": -500
}
```

The `validateEmployee` middleware checks a create request before the controller runs:

```text
POST /employees
       ↓
validateEmployee
       ↓
valid?
 ├── no  → send 400 response
 └── yes → call next()
                 ↓
          createEmployee
```

The route registers validation and the controller in order:

```js
router.post(
  "/",
  validateEmployee,
  createEmployee
);
```

If validation sends a response, it does not call `next()`, so the controller never receives invalid data.

### Validation rules

| Field | Create rule |
| --- | --- |
| `name` | Must be a non-empty string |
| `role` | Must be a non-empty string |
| `salary` | Must be a number greater than or equal to zero |

For example:

```js
if (
  typeof salary !== "number" ||
  salary < 0
) {
  return res.status(400).json({
    message: "Valid salary is required"
  });
}
```

The `return` is important. It prevents the middleware from continuing after sending the error response.

## Create validation vs update validation

A create request needs all required fields:

```json
{
  "name": "Ava",
  "role": "backend",
  "salary": 4200
}
```

A partial update may contain only one field:

```json
{
  "salary": 4600
}
```

Therefore, `validateEmployeeUpdate` checks a field only when it is present:

```js
if (
  salary !== undefined &&
  (
    typeof salary !== "number" ||
    salary < 0
  )
) {
  return res.status(400).json({
    message: "Invalid salary"
  });
}
```

The logic means:

```text
Field missing
→ allowed for PATCH

Field supplied
→ must be valid
```

Requiring every field during `PATCH` would turn the endpoint into a full replacement instead of a partial update.

## The 404 handler

After all valid routes, `app.js` registers:

```js
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});
```

This function runs only when no earlier route sent a response.

```text
GET /employees
→ employee router matches
→ normal response

GET /unknown
→ no route matches
→ 404 handler responds
```

The 404 handler must come after the application routes. If it came first, it would answer every request with `404`.

## The centralized error handler

Unexpected errors should be handled in one consistent place.

Express recognizes error middleware by its four-parameter signature:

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

The four parameters are:

- `error`: the error forwarded by Express;
- `req`: the current request;
- `res`: the response;
- `next`: forwards the error if Express has already started sending a response.

Even if `next` is not used in the normal path, keep all four parameters so Express identifies the function correctly.

### Forwarding an error

A controller can send an error to this middleware:

```js
try {
  // Code that may fail
} catch (error) {
  next(error);
}
```

This creates a separate error path:

```text
Controller succeeds
→ send normal response

Controller fails
→ next(error)
→ centralized error handler
→ send 500 response
```

The server may log the full error, but the client should receive a safe, predictable message rather than a stack trace.

## Middleware order

The intended order in `app.js` is:

```js
app.use(express.json());
app.use(logger);
app.use("/employees", employeeRoutes);
app.use(notFoundHandler);
app.use(errorHandler);
```

Conceptually:

```text
JSON parser
    ↓
Logger
    ↓
Employee router
    ↓
404 handler
    ↓
Error handler
```

The error handler is last because errors from any earlier stage may need to reach it.

## Completing this chapter

### 1. Add the controller functions

Move the in-memory CRUD logic from Chapters 1 and 2 into `controllers/employeeController.js`, and export:

```text
getEmployees
getEmployee
createEmployee
updateEmployee
deleteEmployee
```

### 2. Add the error handler

Place the error-handler implementation shown above in:

```text
middleware/errorHandler.js
```

### 3. Import it in `app.js`

```js
import {
  errorHandler
} from "./middleware/errorHandler.js";
```

Register it after the 404 handler:

```js
app.use(errorHandler);
```

## Testing error responses

### Invalid create request

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"","role":"backend","salary":-1}'
```

Expected status: `400 Bad Request`.

### Invalid partial update

```bash
curl -X PATCH http://localhost:5000/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"salary":"many"}'
```

Expected response:

```json
{
  "message": "Invalid salary"
}
```

### Unknown route

```bash
curl http://localhost:5000/unknown
```

Expected response:

```json
{
  "message": "Route not found"
}
```

Together, validation middleware, route-level `404` responses, and centralized error middleware provide distinct handling for invalid input, missing resources, and unexpected failures. Chapter 4 keeps this request structure while replacing the in-memory array with PostgreSQL.
