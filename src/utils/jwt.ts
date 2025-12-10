import jwt from 'jsonwebtoken';
import { JWT_SECRET, JWT_EXPIRY } from '../config';

export const generateToken = (customerId: number, email: string) => {
  return jwt.sign({ userId: customerId, email: email, type: 'customer' }, JWT_SECRET, {
    expiresIn: JWT_EXPIRY,
  });
};
