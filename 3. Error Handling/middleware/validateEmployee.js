export function validateEmployee(
  req,
  res,
  next
) {
  const { name, role, salary } = req.body;

  if (
    typeof name !== "string" ||
    !name.trim()
  ) {
    return res.status(400).json({
      message: "Valid name is required"
    });
  }

  if (
    typeof role !== "string" ||
    !role.trim()
  ) {
    return res.status(400).json({
      message: "Valid role is required"
    });
  }

  if (
    typeof salary !== "number" ||
    salary < 0
  ) {
    return res.status(400).json({
      message: "Valid salary is required"
    });
  }

  next();
}

export function validateEmployeeUpdate(
  req,
  res,
  next
) {
  const {
    name,
    role,
    salary
  } = req.body;

  if (
    name !== undefined &&
    (
      typeof name !== "string" ||
      !name.trim()
    )
  ) {
    return res.status(400).json({
      message: "Invalid name"
    });
  }

  if (
    role !== undefined &&
    (
      typeof role !== "string" ||
      !role.trim()
    )
  ) {
    return res.status(400).json({
      message: "Invalid role"
    });
  }

  if (
    salary !== undefined &&
    (
      typeof salary !== "number" ||
      salary < 0
    )
  ) {
    return res.status(400).json({
      message: "Invalid salary"
    });
  }

  next();
}