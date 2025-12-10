import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.utils';
import { prisma } from '../../lib/prisma';

export const createPermission = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, description, moduleId } = req.body || {};
    if (!name || !moduleId) {
      throw new ApiError(400, 'Missing required field name');
    }
    const existingModule = await prisma.module.findUnique({ where: { id: moduleId } });
    if (!existingModule) {
      throw new ApiError(404, 'Module not found');
    }
    const existingPermission = await prisma.permission.findUnique({ where: { name } });
    if (existingPermission) {
      throw new ApiError(409, 'Permission already exists');
    }
    const permission = await prisma.permission.create({
      data: {
        name,
        description: description,
        moduleId: moduleId,
      },
    });
    res
      .status(201)
      .json({ success: true, message: 'Permission created successfully', data: permission });
  } catch (error) {
    next(error);
  }
};

export const getPermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const permissions = await prisma.module.findMany({ include: { permisson: true } });
    res
      .status(200)
      .json({ success: true, message: 'Permissions fetched successfully', data: permissions });
  } catch (error) {
    next(error);
  }
};

export const getRolePermissions = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { roleId } = req.params;
    if (!roleId) {
      throw new ApiError(400, 'Missing required field roleId');
    }
    const role = await prisma.role.findUnique({ where: { id: Number(roleId) } });
    if (!role) {
      throw new ApiError(404, 'Role not found');
    }

    const userPermissions = await prisma.module.findMany({
      include: {
        permisson: {
          include: {
            RolePermission: {
              where: {
                roleId: Number(roleId),
              },
              include: {
                role: true,
              },
            },
          },
        },
      },
    });

    //if role have permission then set isRoleHavePermission true else false
    const transformedData = userPermissions.map((module) => ({
      ...module,
      permisson: module.permisson.map((permission) => ({
        ...permission,
        isRoleHavePermission: permission.RolePermission.length > 0,
      })),
    }));

    res.status(200).json({
      success: true,
      message: 'Role permissions fetched successfully',
      data: transformedData,
    });
  } catch (error) {
    next(error);
  }
};
