// src/middleware/auth.ts
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { prisma } from '../../lib/prisma';
import { JWT_SECRET } from '../../config';
import { Customer } from '../../lib/generated/prisma/client';

// Extend the Request object to hold the authenticated customer data
interface AuthRequest extends Request {
  customer?: Customer;
}

export const authenticateCustomer = async (req: AuthRequest, res: Response, next: NextFunction) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);

    // 1. Check the type claim: Ensure this token is for a customer
    if (decoded.type !== 'customer') {
      return res.status(403).json({ message: 'Forbidden: Invalid token type.' });
    }

    // 2. Fetch the customer from the database
    const customer = await prisma.customer.findUnique({
      where: { id: decoded.userId },
    });

    if (!customer) {
      return res.status(401).json({ message: 'Authentication failed: Customer not found.' });
    }

    // 3. Attach customer object to the request
    req.customer = customer;
    next();
  } catch (ex) {
    res.status(401).json({ message: 'Invalid token.' });
  }
};
