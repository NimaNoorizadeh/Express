import bcrypt from "bcrypt";
import pool from "../db/index.js";

export async function register( req, res, next){

 try {
    const {
      name,
      email,
      password
    } = req.body;

    //Basic validation

    if (
      typeof name !== "string" ||
      !name.trim()
    ) {
      return res.status(400).json({
        message: "Valid name is required"
      });
    }

    if (
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: "Valid email is required"
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        message:
          "Password must be at least 8 characters"
      });
    }

    //This helps avoid accidental duplicate accounts caused by capitalization differences.
    const normalizedEmail =
      email.trim().toLowerCase();

    const existingUser =
      await pool.query(
        `
          SELECT id
          FROM users
          WHERE email = $1
        `,
        [normalizedEmail]
      );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        message:
          "Email already registered"
      });
    }

    //uses a bcrypt cost factor.
    // Higher numbers make hashing more computationally expensive.
    const passwordHash =
      await bcrypt.hash(
        password,
        12
      );

    const result = await pool.query(
      `
        INSERT INTO users (
          name,
          email,
          password_hash
        )
        VALUES ($1, $2, $3)
        RETURNING
          id,
          name,
          email
      `,
      [
        name.trim(),
        normalizedEmail,
        passwordHash
      ]
    );

    res.status(201).json({
      message:
        "User registered successfully",
      user: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
}