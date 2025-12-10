import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/apiError.utils';

export const assignRoleToUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { userId, roleId } = req.body || {};
    if (!userId || !roleId) {
      throw new ApiError(400, 'Missing required fields: userId or roleId.');
    }
    if (isNaN(userId) || isNaN(roleId)) {
      throw new ApiError(400, 'Invalid userId or roleId.');
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }
    if (!user.isActive) {
      throw new ApiError(401, 'Inactive user.');
    }

    const role = await prisma.role.findUnique({ where: { id: Number(roleId) } });
    if (!role) {
      throw new ApiError(404, 'Role not found.');
    }

    const existingUserRole = await prisma.userRole.findUnique({
      where: { userId_roleId: { userId: Number(userId), roleId: Number(roleId) } },
    });
    if (existingUserRole) {
      throw new ApiError(409, 'Role already assigned to user.');
    }

    const userRole = await prisma.userRole.create({
      data: {
        userId: Number(userId),
        roleId: Number(roleId),
      },
    });
    res.status(201).json({ success: true, message: 'Role assigned successfully', userRole });
  } catch (error) {
    next(error);
  }
};


export const unAssignRoleToUser = async (req: Request, res: Response, next: NextFunction) => {
  try{
    const { roleId , userId } = req.body || {};
    if (!userId || !roleId) {
      throw new ApiError(400, 'Missing required fields: userId or roleId.');
    }
    if (isNaN(userId) || isNaN(roleId)) {
      throw new ApiError(400, 'Invalid userId or roleId.');
    }
    const existingUserRole = await prisma.userRole.findFirst({
      where: {
        roleId: Number(roleId),
        userId: Number(userId),
      },
    })
    if (!existingUserRole) {
      console.log("called")
      throw new ApiError(400, 'Role not assigned to user.');
    }
    await prisma.userRole.delete({
      where: {
        userId_roleId: {
          userId: Number(userId),
          roleId: Number(roleId),
        },
      },
    });
    res.status(200).json({ success: true, message: 'Role unassigned successfully' });
  }
  catch(error){
    next(error);
  }
}