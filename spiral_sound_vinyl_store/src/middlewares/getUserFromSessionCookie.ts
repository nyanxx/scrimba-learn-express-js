import { Request, Response, NextFunction } from "express";
import { CustomSession } from "../controllers/authControllers";
import { AuthenticationError } from "../errors/errors";

export interface RequestWithUserId extends Request {
  userId: number;
}

export const getUserFromSessionCookie = async (
  request: Request,
  response: Response,
  next: NextFunction,
) => {
  try {
    const session = request.session as CustomSession;
    const userId = session.userId;
    if (!userId) throw new AuthenticationError("Unauthorized", 401);
    (request as RequestWithUserId).userId = userId;
    next();
  } catch (error) {
    next(error);
  }
};
