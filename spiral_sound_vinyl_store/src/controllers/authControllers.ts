import type { Request, Response, NextFunction } from "express";
import { isEmail } from "validator";
import {
  AuthenticationError,
  DuplicateError,
  ValidationError,
  //   VerificationError,
} from "../errors/errors";
import { getDBConnection } from "../db/db";
import { hash, compare } from "bcrypt";
import { Session, SessionData } from "express-session";

type RegisterUserReqBody = {
  name: string;
  email: string;
  username: string;
  password: string;
};

export interface CustomSession extends Session, SessionData {
  userId?: number;
}

export const registerUser = async (
  request: Request<{}, {}, RegisterUserReqBody>,
  response: Response,
  next: NextFunction,
) => {
  try {
    if (!request.body)
      throw new ValidationError("Request body is undefined", 400);
    let { name, email, username, password } = request.body;

    if (!name || !email || !username || !password)
      throw new ValidationError("All fields are required", 400);
    name = name.trim();
    email = email.trim();
    username = username.trim();

    if (!/^[a-zA-Z0-9_-]{1,20}$/.test(username))
      throw new ValidationError(
        "Username must be 1-20 characters, using letters, numbers, _ or -.",
        400,
      );
    if (!isEmail(email)) throw new ValidationError("Invalid email format", 400);

    const db = await getDBConnection();

    try {
      // Scope for SQL Query optimization with OR, COUNT
      const dbUsername = await db.get(
        `SELECT EXISTS(SELECT 1 FROM users WHERE username = ?) AS usernameExists;`,
        [username],
      );
      const dbEmail = await db.get(
        `SELECT EXISTS(SELECT 1 FROM users WHERE email = ?) AS emailExists;`,
        [email],
      );

      if (dbUsername.usernameExists || dbEmail.emailExists)
        throw new DuplicateError("Email or username already in use.", 409);

      const hashedPassword = await hash(password, 10);

      const result = await db.run(
        `INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?);`,
        [name, email, username, hashedPassword],
      );
      const session: CustomSession = request.session;
      session.userId = result.lastID;
      return response.status(201).json({ message: "User registered" });
    } catch (error) {
      if (error instanceof DuplicateError) {
        throw error;
      }
      throw new Error("Registration failed. Please try again."); // so even if i throw this will the finally run
    } finally {
      db.close();
    }
  } catch (error) {
    next(error);
  }
};

type LoginUserReqBody = {
  username: string;
  password: string;
};
export const loginUser = async (
  request: Request<{}, {}, LoginUserReqBody>,
  response: Response,
  next: NextFunction,
) => {
  try {
    if (!request.body)
      throw new ValidationError("Request body is undefined", 400);
    let { username, password } = request.body;

    if (!username || !password)
      throw new ValidationError("All fields are required", 400);
    username = username.trim();

    if (!/^[a-zA-Z0-9_-]{1,20}$/.test(username))
      throw new ValidationError("Invalid credentials", 401);

    const db = await getDBConnection();

    const userData = await db.get(
      "SELECT password, id FROM users WHERE username = ?",
      [username],
    );
    if (!userData || !userData.password || !userData.id)
      throw new ValidationError("Invalid credentials", 401);

    const hashedPassword: string = userData.password;
    const result = await compare(password, hashedPassword);
    if (!result) throw new AuthenticationError("Invalid credentials", 401);

    // Attaching cookie
    const session: CustomSession = request.session;
    session.userId = userData.id;
    return response
      .status(200)
      .json({ message: "Login success", token: Date.now() });
  } catch (error) {
    next(error);
  }
};

export const getMyData = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const session = request.session as CustomSession;
    const userId = session.userId;
    if (!userId) return response.status(200).json({ isLoggedIn: false });

    const db = await getDBConnection();
    const data = await db.get("SELECT name FROM users WHERE id = ?", [userId]);
    if (!data || !data.name)
      return response.status(200).json({ isLoggedIn: false });

    return response.status(200).json({ isLoggedIn: true, name: data.name });
  } catch (error) {
    next(error);
  }
};

export const logoutUser = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    if ((request.session as CustomSession).userId) {
      // (request.session as CustomSession).userId = undefined
      request.session.destroy(() =>
        response.status(200).json({ message: "Logout successfully" }),
      );
    } else {
      return response.status(404).json({ message: "No session found!" });
    }
  } catch (error) {
    next(error);
  }
};
