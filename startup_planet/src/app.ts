import express, { Application, Response, Request } from "express"
import cors from "cors"
import errorHandler from "./middlewares/error.middlewares"
import apiRouter from "./routes/api.routes"

const app: Application = express()
app.use(express.json())
app.use(cors({
    // origin: []
}))
app.use("/api", apiRouter)
app.use(errorHandler)
app.use((_request: Request, response: Response) => response.status(404).json({ message: "Endpoint not found. Please check the API documentation." }))

export default app