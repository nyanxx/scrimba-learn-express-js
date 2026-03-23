import { Router } from "express";
import {
  loginUser,
  registerUser,
  getMyData,
  logoutUser,
} from "../controllers/authControllers";

export const authRouter: Router = Router();
authRouter.post("/register", registerUser);
authRouter.post("/login", loginUser);
authRouter.get("/me", getMyData); // or you can rename the handler to getCurrentUser and endpoint to profile
authRouter.get("/logout", logoutUser); //
