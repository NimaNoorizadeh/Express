import express from "express";

const app = express();

app.use(express.json());

let employees = [
  {
    id: 1,
    name: "John",
    role: "frontend",
    salary: 3000
  },
  {
    id: 2,
    name: "Sarah",
    role: "backend",
    salary: 3500
  }
];


// GET all employees
app.get("/employees", (req, res) => {
  res.json(employees);
});


// GET one employee
app.get("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const employee = employees.find(
    employee => employee.id === id
  );

  if (!employee) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  res.json(employee);
});


// CREATE employee
app.post("/employees", (req, res) => {
  const { name, role, salary } = req.body;

  const newEmployee = {
    id: Date.now(),
    name,
    role,
    salary
  };

  employees.push(newEmployee);

  res.status(201).json(newEmployee);
});


// UPDATE employee
app.patch("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const employee = employees.find(
    employee => employee.id === id
  );

  if (!employee) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  const { name, role, salary } = req.body;

  if (name !== undefined) {
    employee.name = name;
  }

  if (role !== undefined) {
    employee.role = role;
  }

  if (salary !== undefined) {
    employee.salary = salary;
  }

  res.json(employee);
});


// DELETE employee
app.delete("/employees/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = employees.findIndex(
    employee => employee.id === id
  );

  if (index === -1) {
    return res.status(404).json({
      message: "Employee not found"
    });
  }

  const deletedEmployee =
    employees.splice(index, 1)[0];

  res.json({
    message: "Employee deleted",
    employee: deletedEmployee
  });
});


app.listen(5000, () => {
  console.log(
    "Server running on http://localhost:5000"
  );
});