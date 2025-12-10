import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/apiError.utils';

export const createRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, description } = req.body || {};
    if (!name) {
      throw new ApiError(400, 'Missing required field name');
    }
    const existingRole = await prisma.role.findUnique({ where: { name } });
    if (existingRole) {
      throw new ApiError(409, 'Role already exists');
    }
    const role = await prisma.role.create({
      data: {
        name,
        description: description || null,
      },
    });
    res.status(201).json({ success: true, message: 'Role created successfully', data: role });
  } catch (error) {
    next(error);
  }
};

export const getRoles = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const roles = await prisma.role.findMany({
      include: {
        _count: {
          select: { RolePermission: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      message: 'Roles fetched successfully',
      data: roles,
    });
  } catch (error) {
    next(error);
  }
};

export const updateRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new ApiError(400, 'Missing required field id');
    }
    if (isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid id');
    }
    const { name, description } = req.body || {};
    if (!name && !description) {
      throw new ApiError(400, 'Missing required field name or description');
    }
    const role = await prisma.role.findUnique({ where: { id: Number(id) } });
    const updatedRole = await prisma.role.update({
      where: { id: Number(id) },
      data: {
        name: name || role?.name,
        description: description || role?.description,
      },
    });
    res
      .status(200)
      .json({ success: true, message: 'Role updated successfully', data: updatedRole });
  } catch (error) {
    next(error);
  }
};

export const deleteRole = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new ApiError(400, 'Missing required field id');
    }
    if (isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid id');
    }
    const role = await prisma.role.findUnique({ where: { id: Number(id) } });
    if (!role) {
      throw new ApiError(404, 'Role not found');
    }

    const roleUsers = await prisma.userRole.findFirst({ where: { roleId: Number(id) } });
    if (roleUsers) {
      throw new ApiError(409, 'Role is assigned to users. Cannot delete.');
    }

    const rolePermission = await prisma.rolePermission.findFirst({
      where: { roleId: Number(id) },
    });
    if (rolePermission) {
      throw new ApiError(409, 'Role is assigned to permissions. Cannot delete.');
    }

    await prisma.role.delete({ where: { id: Number(id) } });
    res.status(200).json({ success: true, message: 'Role deleted successfully' });
  } catch (error) {
    next(error);
  }
};
