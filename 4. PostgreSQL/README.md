npm install pg

Why do we need pg?
Node.js does not automatically know how to communicate with PostgreSQL.

What is a connection pool?
You could create a completely new database connection for every HTTP request.
But that would be inefficient.
Instead, we create a pool of reusable database connections.

Express
   ↓
Connection Pool
   ├── Connection 1
   ├── Connection 2
   ├── Connection 3
   └── ...
        ↓
PostgreSQL

A request can temporarily use an available connection.
When it finishes, that connection becomes available again.


