import express from "express";

import employeeRoutes from "./routes/employeeRoutes.js";

import {
  logger
} from "./middleware/logger.js";

const app = express();

app.use(express.json());

app.use(logger);

app.use("/employees", employeeRoutes);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use(errorHandler);

app.listen(5000, () => {
  console.log("Server running");
});

