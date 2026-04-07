import { Request, Response, NextFunction } from 'express';
import { ValidationError } from 'sequelize';

export const errorHandler = (
  err: Error & { status?: number },
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err instanceof ValidationError)
    return res.status(400).json({ message: err.errors.map((e) => e.message).join(', ') });

  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
};
