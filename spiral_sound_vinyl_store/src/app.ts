import express, { Application, Response, Request } from "express";
import cors from "cors";
import { errorHandler } from "./middlewares/errorHandler";
import { productsRouter, authRouter, cartRouter } from "./routes";
import expressSession from "express-session";
import config from "./config";

const app: Application = express();
app.use(express.json());
app.use(
  expressSession({
    secret: config.spiralSessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: config.isDev ? false : true,
      sameSite: "lax",
    },
  }),
);
app.use(
  cors({
    credentials: true,
  }),
);
app.use(express.static("public"));
app.use("/api/products", productsRouter);
app.use("/api/auth", authRouter);
app.use("/api/cart", cartRouter);
app.use(errorHandler);
app.use((_request: Request, response: Response) => {
  response
    .status(404)
    .json({ message: "No route found! check API documentation" });
});

export default app;
