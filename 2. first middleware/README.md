# Chapter 2 — Routers, Controllers, and Middleware

Chapter 1 placed every route and every CRUD operation in `app.js`. That approach is easy to understand at first, but one file becomes difficult to navigate as an API grows.

This chapter introduces separation of concerns: the application setup, routes, request handlers, and reusable middleware live in different files.

## Table of contents

- [Learning goals](#learning-goals)
- [Installation](#installation)
- [Why separate the application](#why-separate-the-application)
- [Project structure](#project-structure)
- [Express Router](#express-router)
- [Controllers](#controllers)
- [Middleware](#middleware)
- [How a request moves through the app](#how-a-request-moves-through-the-app)
- [Completing this chapter](#completing-this-chapter)
- [What to remember](#what-to-remember)

## Learning goals

By the end of this chapter, you should understand:

- why routes and controller logic are kept in separate files;
- how `express.Router()` creates a modular group of routes;
- how route prefixes combine with router paths;
- what middleware does;
- why middleware calls `next()`;
- how ES module imports and exports connect the files.

## Installation

### 1. Open the chapter directory

```bash
cd "2. first middleware"
```

### 2. Install Express

```bash
npm install express
```

Express is required by `app.js` and `routes/employeeRoutes.js`. The existing `bcrypt` package is not used in this chapter.

### 3. Run the application

The included npm scripts load a `.env` file. This chapter does not need any environment variables yet, but the file must exist. Create an empty file named `.env` in this directory.

After completing the controller functions described later in this README:

```bash
npm run dev
```

`npm run dev` uses Node.js watch mode. The server restarts automatically when a JavaScript file changes.

For a normal start:

```bash
npm start
```

## Why separate the application

In Chapter 1, `app.js` had several jobs:

```text
Create the server
Define routes
Find employees
Create employees
Update employees
Delete employees
```

This chapter gives each part a clearer responsibility:

```text
app.js
→ configures the application

routes/employeeRoutes.js
→ maps URLs to handlers

controllers/employeeController.js
→ contains the request-handling logic

middleware/logger.js
→ performs work shared by many requests
```

This makes the application easier to read, test, and extend.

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

## Express Router

The employee router is created with:

```js
const router = express.Router();
```

A router is a smaller, modular Express application. It lets related routes stay together.

The router defines paths relative to its mounting point:

```js
router.get("/", getEmployees);
router.get("/:id", getEmployee);
router.post("/", createEmployee);
router.patch("/:id", updateEmployee);
router.delete("/:id", deleteEmployee);
```

In `app.js`, the router is mounted with:

```js
app.use("/employees", employeeRoutes);
```

Express combines the two parts:

```text
Mount path       Router path       Final endpoint
/employees   +   /             =   /employees
/employees   +   /:id          =   /employees/:id
```

This is why the router itself does not repeat `/employees` for every route.

## Controllers

A controller is a function that handles a request and creates a response.

The router imports these controller functions:

```js
import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from "../controllers/employeeController.js";
```

The route then passes the function to Express:

```js
router.get("/", getEmployees);
```

Notice that the route uses `getEmployees`, not `getEmployees()`.

```text
getEmployees
→ pass the function to Express

getEmployees()
→ run the function immediately
```

Express should run the controller only when a matching request arrives.

## Middleware

Middleware is a function that runs during the request-response cycle.

The logger middleware is:

```js
export function logger(req, res, next) {
  console.log(
    `${req.method} ${req.url}`
  );

  next();
}
```

It receives three arguments:

- `req`: the current request;
- `res`: the response being built;
- `next`: a function that continues to the next step.

The logger is registered globally:

```js
app.use(logger);
```

Because it appears before the employee router, it runs before every employee route.

### Why `next()` matters

The logger does not send a response. It must pass control forward:

```text
logger runs
    ↓
next() called?
 ├── yes → continue to the router
 └── no  → request remains unfinished
```

Middleware may either:

1. send a response and end the request; or
2. call `next()` and continue the pipeline.

## How a request moves through the app

For `GET /employees/2`:

```text
GET /employees/2
        ↓
express.json()
        ↓
logger
prints: GET /employees/2
        ↓
employee router
matches GET /:id
        ↓
getEmployee controller
        ↓
JSON response
```

Middleware order is important because Express processes registrations from top to bottom.

## Completing this chapter

`controllers/employeeController.js` is intentionally empty in this repository. Move the employee array and the five route-handler functions from Chapter 1 into that file.

Each function must be exported:

```js
export function getEmployees(req, res) {
  res.json(employees);
}
```

Follow the same structure for:

```js
export function getEmployee(req, res) {
  // Find and return one employee.
}

export function createEmployee(req, res) {
  // Create and return an employee.
}

export function updateEmployee(req, res) {
  // Update the supplied fields.
}

export function deleteEmployee(req, res) {
  // Delete and return an employee.
}
```

The controller owns the in-memory `employees` array because the CRUD functions need access to it.

After adding the exports, start the server and request:

```bash
curl http://localhost:5000/employees
```

The terminal should show:

```text
GET /employees
```

and the client should receive the employee array.

## Common beginner mistakes

- Exporting a controller with `default` but importing it as a named export.
- Calling the controller in the route instead of passing the function.
- Forgetting `next()` in middleware that does not send a response.
- Mounting the router before middleware that is supposed to run first.
- Repeating `/employees` in both `app.use()` and every router path.

## What to remember

```text
Router
→ decides which controller should run

Controller
→ handles the request and creates the response

Middleware
→ performs shared work before or after a route

next()
→ passes control to the next matching function
```

The next chapter adds validation and gives errors their own place in the request pipeline.
