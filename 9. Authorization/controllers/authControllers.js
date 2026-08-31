import bcrypt from "bcrypt";
import pool from "../db/index.js";
import { sessions } from "../auth/sessionStore.js";
import crypto from "crypto";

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

//login

export async function login( req, res, next){

  try{

    const {email, password} = req.body;

    if (
      typeof email !== "string" ||
      !email.trim()
    ) {
      return res.status(400).json({
        message: "Email is required"
      });
    }


    if (
      typeof password !== "string" ||
      !password
    ) {
      return res.status(400).json({
        message: "Password is required"
      });
    }

    const normalizedEmail = 
          email.trim().toLocaleLowerCase();

    // Find user
    const result = await pool.query(
        `
          SELECT id, name, email, password_hash, role
          FROM users
          WHERE email = $1
        `,
        [normalizedEmail]
      );   


      const user = result.rows[0];

      if(!user){
        return res.status(401).json({
          message: "Invalid email or password"
        });
      }

      const passwordMatches = 
            await bycrypt.compare(password, user.passwordHash)


      if (!passwordMatches) {
        return res.status(401).json({
          message:
            "Invalid email or password"
        });
      }  

      // Generate secure session ID

      const sessionId = crypto.randomBytes(32).toString("hex");

      // Store session
      sessions.set(sessionId, { userId: user.id});

      // Send authentication cookie
      res.cookie(
          "sessionId",
          sessionId,
          {
            httpOnly: true,

            secure:
              process.env.NODE_ENV ===
              "production",

            sameSite: "lax",

            maxAge:
              1000 * 60 * 60
          }
      );

      res.json({
      message: "Login successful",

      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role : user.role
      }
    });

  }catch(error){
    next(error);
  }
}


//current user

export async function getCurrentUser(req, res, next){

  try{

    const result =
      await pool.query(
        `
          SELECT  id, name, email
          FROM users
          WHERE id = $1
        `,
        [req.userId]
      );

    const user = result.rows[0];
    
    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.json({
      user
    });
    

  }catch(error){
    next(error);
  }
}


// logout

export function logout(req, res){

  const sessionId = req.cookies.sessionId;

  if(sessionId){
    sessionId.delete(sessionId);
  }

  res.clearCookie(
    "sessionId",
    {
      httpOnly: true,

      secure:
        process.env.NODE_ENV ===
        "production",

      sameSite: "lax"
    }
  );

  
}
