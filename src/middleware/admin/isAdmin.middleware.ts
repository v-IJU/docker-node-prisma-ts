import { NextFunction, Response } from 'express';

export const isAdmin = async (req: any, res: Response, next: NextFunction) => {
  try {
    const userRoles = req.user?.roles || [];

    const isAdmin = userRoles.some((r: any) => r.role?.name === 'admin');

    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin only.',
        roles: userRoles.map((r: any) => r.role?.name),
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Role check failed', error });
  }
};
