# Express Employee API — Learning Path

A practical, chapter-based introduction to building REST APIs with Express.js. The repository evolves a small employee-management API from an in-memory CRUD service into a PostgreSQL-backed application with routing, middleware, validation, and centralized error handling.

> **Learning repository:** each numbered directory is a separate snapshot. Run and study one chapter at a time; later chapters build on ideas introduced earlier.

## Learning path

| Chapter | Focus | Persistence | Current repository status |
| --- | --- | --- | --- |
| [`1. first CRUD`](./1.%20first%20CRUD/) | Express fundamentals and CRUD routes | In memory | Core implementation present; package metadata needs an ESM declaration or a recent Node.js runtime |
| [`2. first middleware`](./2.%20first%20middleware/) | Routers, controllers, and request logging | In memory | Scaffold only; controller code and required Express dependency are missing |
| [`3. Error Handling`](./3.%20Error%20Handling/) | Validation, 404 responses, and error middleware | In memory | Scaffold only; controller/error-handler implementations and imports/dependencies are incomplete |
| [`4. PostgreSQL`](./4.%20PostgreSQL/) | Async controllers, parameterized SQL, and connection pooling | PostgreSQL | Database controllers are present; validation/error middleware and package dependencies are incomplete |

The status column describes the repository as currently committed. The chapter READMEs distinguish existing code from the small fixes required to run incomplete snapshots.

## API overview

All chapters model the same resource at `http://localhost:5000/employees`.

| Method | Endpoint | Purpose | Typical success status |
| --- | --- | --- | --- |
| `GET` | `/employees` | List employees | `200 OK` |
| `GET` | `/employees/:id` | Get one employee | `200 OK` |
| `POST` | `/employees` | Create an employee | `201 Created` |
| `PATCH` | `/employees/:id` | Partially update an employee | `200 OK` |
| `DELETE` | `/employees/:id` | Delete an employee | `200 OK` |

Employee payloads use this shape:

```json
{
  "name": "Ava Chen",
  "role": "backend",
  "salary": 4200
}
```

## Prerequisites

- Node.js 20 or newer (Node.js 22+ is recommended for the included `--env-file` and watch-mode commands)
- npm
- PostgreSQL 14 or newer for Chapter 4 only
- An API client such as curl, Postman, or Insomnia

## Quick start

Clone the repository, choose a chapter, install its dependencies, and start that chapter from its own directory:

```bash
git clone https://github.com/NimaNoorizadeh/Express.git
cd Express/"1. first CRUD"
npm install
node app.js
```

Then make a request from another terminal:

```bash
curl http://localhost:5000/employees
```

Chapters 2–4 are instructional snapshots with known incomplete files. Read the chapter-specific README before running them.

## Example requests

Create an employee:

```bash
curl -X POST http://localhost:5000/employees \
  -H "Content-Type: application/json" \
  -d '{"name":"Ava Chen","role":"backend","salary":4200}'
```

Update an employee:

```bash
curl -X PATCH http://localhost:5000/employees/1 \
  -H "Content-Type: application/json" \
  -d '{"salary":4600}'
```

Delete an employee:

```bash
curl -X DELETE http://localhost:5000/employees/1
```

## Project structure

```text
Express/
├── 1. first CRUD/          # CRUD routes in one file
├── 2. first middleware/    # Router/controller split and logger middleware
├── 3. Error Handling/      # Validation and centralized error handling
├── 4. PostgreSQL/          # PostgreSQL-backed controllers
└── README.md
```

## Development notes

- Chapters 1–3 use an in-memory array, so data resets whenever the server restarts.
- Chapter 4 uses parameterized queries (`$1`, `$2`, and so on), which keeps values separate from SQL text.
- The server port is currently hard-coded to `5000` in every chapter.
- No automated tests, lint configuration, CI workflow, or license file is currently included.
- `node_modules` should not be committed. Add it to a root `.gitignore` if the project is maintained further.
- Database credentials should be supplied through environment variables rather than committed in source code.

## Suggested progression

1. Run Chapter 1 and exercise every endpoint.
2. Move its data/controller logic into Chapter 2's controller module and observe how routers and middleware improve separation of concerns.
3. Complete Chapter 3's error handler and add validation to the request lifecycle.
4. Create the Chapter 4 database schema, move credentials into environment variables, and persist the same API operations with PostgreSQL.

## Contributing

Educational improvements, bug fixes, and additional examples are welcome. Keep each chapter focused on its stated concept, avoid introducing later-stage abstractions into earlier chapters, and document any new setup requirements.

## License

No license file is currently included. Unless the repository owner adds one, the source remains under default copyright and should not be assumed to be open for redistribution or modification.
