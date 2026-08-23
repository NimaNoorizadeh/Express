# Chapter 1 — First CRUD API

This chapter introduces Express with a complete employee CRUD API in a single file. Records are stored in memory, making this a compact starting point for learning routes, URL parameters, JSON request bodies, status codes, and basic resource operations.

## What this chapter covers

- Creating an Express application
- Parsing JSON with `express.json()`
- Defining `GET`, `POST`, `PATCH`, and `DELETE` routes
- Reading path parameters and request bodies
- Returning `201` and `404` status codes
- Updating and deleting array entries

## Run locally

From this directory:

```bash
npm install
node app.js
```

The API starts at `http://localhost:5000`.

> The source uses ECMAScript module syntax (`import`). For consistent behavior across supported Node.js versions, add `"type": "module"` to `package.json`. Recent Node.js versions may detect the module syntax automatically but can emit a warning.

## Endpoints

| Method | Route | Request body | Result |
| --- | --- | --- | --- |
| `GET` | `/employees` | — | Returns all employees |
| `GET` | `/employees/:id` | — | Returns one employee or `404` |
| `POST` | `/employees` | `name`, `role`, `salary` | Creates an employee |
| `PATCH` | `/employees/:id` | Any employee fields | Updates supplied fields |
| `DELETE` | `/employees/:id` | — | Deletes and returns an employee |

## Try it

```bash
curl http://localhost:5000/employees
```

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Ava Chen","role":"backend","salary":4200}'
```

```bash
curl -X PATCH http://localhost:5000/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"salary":4600}'
```

## Response examples

Successful creation (`201 Created`):

```json
{
  "id": 1760000000000,
  "name": "Ava Chen",
  "role": "backend",
  "salary": 4200
}
```

Missing employee (`404 Not Found`):

```json
{
  "message": "Employee not found"
}
```

## Limitations

- Data is lost when the process stops.
- Request bodies are not validated.
- `Date.now()` is convenient for a tutorial but is not a robust production ID strategy.
- Invalid IDs such as `/employees/not-a-number` produce the same `404` response as missing numeric IDs.
- Routes, business logic, and data live in one file by design; the next chapter begins separating these responsibilities.
