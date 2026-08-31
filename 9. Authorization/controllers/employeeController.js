import pool from "../db/index.js";


export async function getEmployees(
  req,
  res,
  next
) {
  try {
    const result = await pool.query(
      "SELECT * FROM employees ORDER BY id"
    );

    res.json(result.rows);

  } catch (error) {
    next(error);
  }
}


export async function getEmployee(
  req,
  res,
  next
) {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    const result = await pool.query(
      "SELECT * FROM employees WHERE id = $1",
      [id]
    );

    const employee = result.rows[0];

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.json(employee);

  } catch (error) {
    next(error);
  }
}


export async function createEmployee(
  req,
  res,
  next
) {
  try {
    const {
      name,
      role,
      salary
    } = req.body;

    const result = await pool.query(
      `
        INSERT INTO employees (
          name,
          role,
          salary
        )
        VALUES ($1, $2, $3)
        RETURNING *
      `,
      [
        name.trim(),
        role.trim(),
        salary
      ]
    );

    res.status(201).json(
      result.rows[0]
    );

  } catch (error) {
    next(error);
  }
}


export async function updateEmployee(
  req,
  res,
  next
) {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    const currentResult =
      await pool.query(
        "SELECT * FROM employees WHERE id = $1",
        [id]
      );

    const currentEmployee =
      currentResult.rows[0];

    if (!currentEmployee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    const {
      name,
      role,
      salary
    } = req.body;
    
    //If name is null or undefined, keep the old name.
    const updatedName =
      name ?? currentEmployee.name;

    const updatedRole =
      role ?? currentEmployee.role;

    const updatedSalary =
      salary ?? currentEmployee.salary;

    const result = await pool.query(
      `
        UPDATE employees
        SET
          name = $1,
          role = $2,
          salary = $3
        WHERE id = $4
        RETURNING *
      `,
      [
        updatedName,
        updatedRole,
        updatedSalary,
        id
      ]
    );

    res.json(result.rows[0]);

  } catch (error) {
    next(error);
  }
}


export async function deleteEmployee(
  req,
  res,
  next
) {
  try {
    const id = Number(req.params.id);

    if (Number.isNaN(id)) {
      return res.status(400).json({
        message: "Invalid employee ID"
      });
    }

    const result = await pool.query(
      `
        DELETE FROM employees
        WHERE id = $1
        RETURNING *
      `,
      [id]
    );

    const employee = result.rows[0];

    if (!employee) {
      return res.status(404).json({
        message: "Employee not found"
      });
    }

    res.json({
      message: "Employee deleted",
      employee
    });

  } catch (error) {
    next(error);
  }
}