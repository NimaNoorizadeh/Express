import express from "express";

import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from "../controllers/employeeController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = express.Router();

router.get("/", getEmployees);

router.get("/:id", getEmployee);

router.post("/", authenticate, createEmployee);

router.patch("/:id",authenticate, updateEmployee);

router.delete("/:id",authenticate, deleteEmployee);

export default router;