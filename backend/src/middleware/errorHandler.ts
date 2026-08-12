import { Request, Response, NextFunction } from 'express';

/**
 * Centralized error handler. Keeps controllers free of repetitive try/catch
 * boilerplate for unexpected errors, and normalizes the error response shape.
 */
export const errorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error(err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(statusCode).json({ message });
};
