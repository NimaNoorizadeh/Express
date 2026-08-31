import { Pool } from "pg";

//Replace:
// YOUR_POSTGRES_PASSWORD
// with the PostgreSQL password you created during installation.

const pool = new Pool({
  user: "YOUR_USERNAME",
  host: "localhost",
  database: "employee_db",
  password: "YOUR_POSTGRES_PASSWORD",
  port: 5432
});

export default pool;