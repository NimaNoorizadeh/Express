import express from "express";

import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from "../controllers/employeeController.js";

import { authenticate } from "../middleware/authenticate.js";
import { requireAdmin } from "../middleware/requireAdmin.js";

const router = express.Router();

router.get("/", getEmployees);

router.get("/:id", getEmployee);

router.post("/", authenticate, requireAdmin, createEmployee);

router.patch("/:id", authenticate, requireAdmin, updateEmployee);

router.delete("/:id", authenticate, requireAdmin, deleteEmployee);

export default router;