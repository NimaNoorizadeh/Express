import express from "express";

import employeeRouter
  from "./routes/employeeRoutes.js";

import {
  errorHandler
} from "./middleware/errorHandler.js";

const app = express();

const PORT =
  Number(process.env.PORT) || 5000;

app.use(express.json());

app.use(
  "/employees",
  employeeRouter
);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found"
  });
});

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});