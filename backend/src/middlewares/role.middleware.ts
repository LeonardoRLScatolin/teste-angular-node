import { Request, Response, NextFunction } from 'express';
import { User } from '../models';
import { Role } from '../types';

export const requireRole =
  (...roles: Role[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const user = await User.findByPk(req.userId);
    if (!user || user.status !== 'active') return res.status(401).json({ message: 'Unauthorized' });
    if (!roles.includes(user.role as Role)) return res.status(403).json({ message: 'Forbidden' });

    req.userRole = user.role as Role;
    next();
  };
