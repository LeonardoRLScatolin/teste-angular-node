import jwt from 'jsonwebtoken';

const secret = () => process.env.JWT_SECRET || 'fallback-secret';

export const generateToken = (userId: string) =>
  jwt.sign({ userId }, secret(), { expiresIn: '24h' });

export const verifyToken = (token: string) =>
  jwt.verify(token, secret()) as { userId: string };
