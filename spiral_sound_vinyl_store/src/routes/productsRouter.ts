import { Router } from "express";
import { getProducts, getGenres } from "../controllers/productsControllers";

export const productsRouter: Router = Router();
productsRouter.get("/", getProducts);
productsRouter.get("/genres", getGenres);
