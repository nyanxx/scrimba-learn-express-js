import { Router } from "express";
import { getStartups, getStartupsByParam } from "../controllers/api.controllers";

const apiRouter: Router = Router();

apiRouter.get("/", getStartups);
apiRouter.get("/:field/:term", getStartupsByParam)

export default apiRouter;
