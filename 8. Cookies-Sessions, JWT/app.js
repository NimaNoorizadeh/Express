import express from "express";

import employeeRoutes  from "./routes/employeeRoutes.js";

import { errorHandler} from "./middleware/errorHandler.js";

import authRouter from "./routes/authRoutes.js";

const app = express();

app.use(express.json());

app.use(
  "/employees",
  employeeRoutes
);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use(errorHandler);

app.listen(5000, () => {
  console.log(
    "Server running on http://localhost:5000"
  );
});