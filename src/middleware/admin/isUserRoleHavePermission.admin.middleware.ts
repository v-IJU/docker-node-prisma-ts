import { NextFunction, Response, Request } from 'express';
import { prisma } from '../../lib/prisma';

export const isUserRoleHavePermission = (permission: string) => {
  return async (req: any, res: Response, next: NextFunction) => {
    try {

      const permissionRecord = await prisma.permission.findUnique({
        where: { name: permission },
      });

      if (!permissionRecord) {
        return res.status(404).json({
          success: false,
          message: 'Permission not found',
        });
      }

      const roles = req.user?.roles || [];
      const roleIds: number[] = roles
        .map((r: any) => r.roleId ?? r.role?.id)
        .filter(Boolean);

      if (roleIds.length === 0) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. User has no roles.',
        });
      }

      const rolePermission = await prisma.rolePermission.findFirst({
        where: {
          roleId: { in: roleIds },
          permissionId: permissionRecord.id,
        },
      });

      if (!rolePermission) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You do not have the required permission.',
        });
      }

      next();
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Internal Server Error',
        error,
      });
    }
  };
};
