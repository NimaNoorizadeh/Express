# Express.js Learning Repository

A chapter-by-chapter introduction to building a REST API with Express.js. The project starts with CRUD operations in one file, then gradually introduces routers, controllers, middleware, error handling, validation, and PostgreSQL.

Each numbered folder is a separate lesson. Open the folder and follow its README before moving to the next chapter.

## Table of contents

| Chapter | Focus |
| --- | --- |
| [1. First CRUD](./1.%20first%20CRUD/) | Express fundamentals and CRUD routes |
| [2. First Middleware](./2.%20first%20middleware/) | Routers, controllers, and request-logging middleware |
| [3. Error Handling](./3.%20Error%20Handling/) | Request validation, 404 responses, and centralized error handling |
| [4. PostgreSQL](./4.%20PostgreSQL/) | Database connections, asynchronous controllers, and parameterized SQL |

## What you will build

The lessons develop an employee API with these operations:

```text
GET     /employees       List employees
GET     /employees/:id   Get one employee
POST    /employees       Create an employee
PATCH   /employees/:id   Update an employee
DELETE  /employees/:id   Delete an employee
```

As the repository progresses, the same API is reorganized into a clearer architecture and finally connected to PostgreSQL.

```text
Request
   ↓
Express application
   ↓
Middleware
   ↓
Router
   ↓
Controller
   ↓
PostgreSQL
```

## Prerequisites

- Node.js 20.6 or newer
- npm
- PostgreSQL for Chapter 4
- An API client such as Postman, Insomnia, or curl

## Project structure

```text
Express/
├── 1. first CRUD/
│   ├── app.js
│   └── package.json
│
├── 2. first middleware/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── app.js
│
├── 3. Error Handling/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   └── app.js
│
└── 4. PostgreSQL/
    ├── controllers/
    ├── db/
    ├── routes/
    └── app.js
```

## How to use this repository

Clone the project and begin with Chapter 1:

```bash
git clone https://github.com/NimaNoorizadeh/Express.git
cd Express/"1. first CRUD"
```

Installation and run instructions are provided inside every chapter README.
