import "dotenv/config";

type Config = {
  PORT: number;
  nodeEnv: "development" | "testing" | "production";
  isDev: boolean;
  spiralSessionSecret: string;
};

const port = process.env.PORT ? +process.env.PORT : 3001;
const nodeEnv = (process.env.NODE_ENV as Config["nodeEnv"]) || "development";

const config: Config = {
  PORT: port,
  nodeEnv: nodeEnv,
  isDev: nodeEnv === "development",
  spiralSessionSecret: process.env.SPIRAL_SESSION_SECRET!,
};

export default config;
