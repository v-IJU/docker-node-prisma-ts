import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { prisma } from '../../lib/prisma';

interface DeCodedToken {
  userId: number;
  email: string;
}

export const authenticateUser = async (req: any, res: Response, next: NextFunction) => {
  try {
    let token = req.headers.authorization;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }
    if (token.startsWith('Bearer ')) {
      token = token.split(' ')[1];
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as JwtPayload &
      DeCodedToken;

    const user = await prisma.user.findUnique({
      omit: { password: true },
      where: { id: decoded?.userId },
      include: { roles: { include: { role: true } } },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Access denied. Invalid token.' });
    }
    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Access denied. Invalid token.' });
  }
};
