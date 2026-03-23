import { Router } from "express";
import {
  getAll,
  deleteItem,
  addToCart,
  deleteAll,
  getCount,
} from "../controllers/cartControllers";
import { getUserFromSessionCookie } from "../middlewares/getUserFromSessionCookie";

export const cartRouter: Router = Router();
cartRouter.get("/", getUserFromSessionCookie, getAll);
cartRouter.post("/add", addToCart);
cartRouter.get("/cart-count", getUserFromSessionCookie, getCount);
cartRouter.delete("/all", deleteAll);
cartRouter.delete("/:itemId", getUserFromSessionCookie, deleteItem);
