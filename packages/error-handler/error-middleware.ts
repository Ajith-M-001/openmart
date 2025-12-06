//packages\error-handler\error-middleware.ts
import { Request, Response, NextFunction } from 'express';
import { AppError } from './index';

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    console.error(
      `[${err.timestamp}] ${req.method} ${req.originalUrl} - ${err.message}`
    );

    const response: Record<string, unknown> = {
      status: 'error',
      message: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    };

    // add details only when present
    if (err.details !== undefined) {
      response.details = err.details;
    }

    return res.status(err.statusCode).json(response);
  }

  console.error('Unhandled Error:', err);

  return res.status(500).json({
    status: 'error',
    message: 'Internal Server Error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
};
