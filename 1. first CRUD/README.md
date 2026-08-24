# Chapter 1 — Your First CRUD API

In this chapter, you will build a small employee API in a single file. The goal is to understand the basic Express request-and-response cycle before separating the application into routers, controllers, and middleware.

## Table of contents

- [Learning goals](#learning-goals)
- [Installation](#installation)
- [Starting an Express server](#starting-an-express-server)
- [Understanding routes](#understanding-routes)
- [The employee data](#the-employee-data)
- [CRUD operations](#crud-operations)
- [HTTP status codes](#http-status-codes)
- [Testing the API](#testing-the-api)
- [What to remember](#what-to-remember)

## Learning goals

By the end of this chapter, you should understand:

- how to create an Express application;
- how to receive JSON request bodies;
- how HTTP methods describe different operations;
- how to read route parameters and request bodies;
- how to return JSON and HTTP status codes;
- how CRUD operations work with an in-memory array.

## Installation

### 1. Open the chapter directory

```bash
cd "1. first CRUD"
```

### 2. Install the dependencies

```bash
npm install
```

The chapter uses the `express` package declared in `package.json`.

### 3. Start the server

```bash
node app.js
```

The server runs at:

```text
http://localhost:5000
```

The source uses JavaScript `import` syntax. If your Node.js version reports that the module type is missing, add this field to `package.json`:

```json
{
  "type": "module",
  "dependencies": {
    "express": "^5.2.1"
  }
}
```

## Starting an Express server

The application begins with:

```js
import express from "express";

const app = express();
```

`express()` creates the application object. The `app` object is used to register middleware, define routes, and start the HTTP server.

At the end of the file:

```js
app.listen(5000, () => {
  console.log(
    "Server running on http://localhost:5000"
  );
});
```

`app.listen()` tells Node.js to accept requests on port `5000`.

The basic flow is:

```text
Client sends request
        ↓
Express matches a route
        ↓
Route handler runs
        ↓
Express sends a response
```

## Parsing JSON request bodies

The API receives JSON when an employee is created or updated:

```js
app.use(express.json());
```

`express.json()` is middleware. It reads a JSON request body and makes the parsed value available as:

```js
req.body
```

Without this middleware, `req.body` would not contain the submitted JSON data.

## Understanding routes

An Express route follows this pattern:

```js
app.METHOD(PATH, HANDLER);
```

For example:

```js
app.get("/employees", (req, res) => {
  res.json(employees);
});
```

This route has three parts:

- `get` is the HTTP method;
- `/employees` is the path;
- `(req, res) => { ... }` is the handler.

The handler receives:

- `req`: information about the incoming request;
- `res`: methods for building and sending the response.

## The employee data

This chapter stores employees in a JavaScript array:

```js
let employees = [
  {
    id: 1,
    name: "John",
    role: "frontend",
    salary: 3000
  },
  {
    id: 2,
    name: "Sarah",
    role: "backend",
    salary: 3500
  }
];
```

This is useful for learning because no database setup is required. However, the array exists only while the server is running:

```text
Server starts  → array is created
Request        → array may change
Server stops   → changes disappear
```

PostgreSQL will provide persistent storage in Chapter 4.

## CRUD operations

CRUD stands for:

| Letter | Operation | HTTP method |
| --- | --- | --- |
| C | Create | `POST` |
| R | Read | `GET` |
| U | Update | `PATCH` |
| D | Delete | `DELETE` |

### Read all employees

```text
GET /employees
```

The handler returns the complete array:

```js
res.json(employees);
```

### Read one employee

```text
GET /employees/:id
```

`:id` is a route parameter. For a request to `/employees/2`:

```js
req.params.id
```

contains the string `"2"`. The code converts it to a number before comparing it with numeric employee IDs:

```js
const id = Number(req.params.id);
const employee = employees.find(
  employee => employee.id === id
);
```

If no employee is found, the route returns `404 Not Found`.

### Create an employee

```text
POST /employees
```

The submitted fields are read from `req.body`:

```js
const { name, role, salary } = req.body;
```

A new object is created, added to the array, and returned with `201 Created`.

This lesson uses `Date.now()` as a simple ID. It is convenient for practice, but a database-generated ID is a better choice for real applications.

### Update an employee

```text
PATCH /employees/:id
```

`PATCH` represents a partial update. The client may send only the fields that should change.

```js
if (salary !== undefined) {
  employee.salary = salary;
}
```

The `undefined` check matters. It distinguishes a missing field from a field that was intentionally included.

### Delete an employee

```text
DELETE /employees/:id
```

`findIndex()` finds the employee's array position. Then `splice()` removes and returns that employee.

```text
Find employee index
        ↓
Index exists?
 ├── no  → return 404
 └── yes → remove employee
                ↓
           return result
```

## HTTP status codes

This chapter uses:

| Status | Meaning | Used when |
| --- | --- | --- |
| `200 OK` | The request succeeded | Reading, updating, or deleting |
| `201 Created` | A new resource was created | Creating an employee |
| `404 Not Found` | The requested employee does not exist | Looking up an unknown ID |

Status codes let the client understand the result without inspecting the response message alone.

## Testing the API

Keep the server running and use another terminal.

### List employees

```bash
curl http://localhost:5000/employees
```

### Create an employee

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Ava","role":"backend","salary":4200}'
```

### Update an employee

```bash
curl -X PATCH http://localhost:5000/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"salary":4600}'
```

### Delete an employee

```bash
curl -X DELETE http://localhost:5000/employees/1
```

In Windows PowerShell, use `curl.exe` in these commands if `curl` is mapped to another PowerShell command.

## Common beginner mistakes

- Forgetting `app.use(express.json())`, which leaves JSON body data unavailable.
- Comparing `req.params.id` directly with a number without converting it.
- Sending more than one response from the same route.
- Forgetting `return` after an early error response.
- Expecting in-memory changes to remain after restarting the server.

## What to remember

```text
Route = HTTP method + path + handler

req.params → values from the URL
req.body   → values from the request body
res.json() → sends a JSON response
res.status() → sets the HTTP status
```

The next chapter keeps the same API but separates routes and request-handling logic into different files.
