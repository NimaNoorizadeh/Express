import express from "express";

import {
  getEmployees,
  getEmployee,
  createEmployee,
  updateEmployee,
  deleteEmployee
} from "../controllers/employeeController.js";

import { validateEmployee, validateEmployeeUpdate } from "../middleware/validateEmployee.js";

const router = express.Router();

router.get("/", getEmployees);

router.get("/:id", getEmployee);

router.post("/", validateEmployee, createEmployee);

router.patch("/:id", validateEmployeeUpdate, updateEmployee);

router.delete("/:id", deleteEmployee);

export default router;