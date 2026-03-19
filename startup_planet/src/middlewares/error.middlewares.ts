import { NextFunction, Request, Response } from "express"

interface AppError extends Error {
    status?: number
}

const errorHandler = (error: AppError, request: Request, response: Response, next: NextFunction) => {
    response.status(error.status || 500).json({
        type: error.name,
        message: error.message || "Internal Server Error"
    })
}

export default errorHandler 