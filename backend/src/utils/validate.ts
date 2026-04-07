import { Request, Response, NextFunction } from 'express';

export const validate =
  (...fields: string[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    const missing = fields.filter((f) => !req.body[f]);
    return missing.length
      ? res.status(400).json({ message: `Missing: ${missing.join(', ')}` })
      : next();
  };
