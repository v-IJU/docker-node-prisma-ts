import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.utils';
import { prisma } from '../../lib/prisma';
import {
  isArrayContainSameElements,
  isNumberArray,
  parseUniqueArr,
} from '../../utils/helper/arrHelper';

//assign arrray of permission to role
// export const assignPermissionToRole = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const { roleId, permissionIds } = req.body || {};
//     if (!roleId || !Array.isArray(permissionIds) || permissionIds.length === 0) {
//       throw new ApiError(
//         400,
//         'Missing required fields: roleId or permissionIds (non-empty array).',
//       );
//     }

//     const parsedRoleId = Number(roleId);
//     if (Number.isNaN(parsedRoleId)) {
//       throw new ApiError(400, 'Invalid roleId.');
//     }

//     const parsedPermissionIds = Array.from(new Set(permissionIds.map((id: any) => Number(id))));

//     if (parsedPermissionIds.some((id) => Number.isNaN(id))) {
//       throw new ApiError(400, 'One or more permissionIds are invalid.');
//     }

//     const existingPermissions = await prisma.permission.findMany({
//       where: { id: { in: parsedPermissionIds } },
//     });

//     const existingRolePermissions = await prisma.rolePermission.findMany({
//       where: {
//         roleId: parsedRoleId,
//         permissionId: { in: parsedPermissionIds },
//       },
//       select: { permissionId: true },
//     });

//     if (existingPermissions.length !== parsedPermissionIds.length) {
//       const wrongPermissions = parsedPermissionIds.filter(
//         (id) => !existingPermissions.some((p) => p.id === id),
//       );
//       throw new ApiError(404, `Some permissions not found: ${wrongPermissions.join(', ')}`);
//     }

//     if (existingRolePermissions.length > 0) {
//       const alreadyAssignedIds = existingRolePermissions.map((rp) => rp.permissionId);
//       throw new ApiError(
//         409,
//         `Permissions already assigned to role: ${alreadyAssignedIds.join(', ')}`,
//       );
//     }

//     const dataToCreate = parsedPermissionIds.map((permissionId) => ({
//       roleId: parsedRoleId,
//       permissionId,
//     }));

//     await prisma.rolePermission.createMany({
//       data: dataToCreate,
//     });

//     const createdRolePermissions = await prisma.rolePermission.findMany({
//       where: {
//         roleId: parsedRoleId,
//         permissionId: { in: parsedPermissionIds },
//       },
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Permissions assigned to role successfully',
//       data: createdRolePermissions,
//     });
//   } catch (error) {
//     next(error);
//   }
// };

//unassign array of permission to role
// export const unAssignPermissionToRole = async (req: Request, res: Response, next: NextFunction) => {
//   try {
//     const { userPermissionToRoleIds } = req.body || {};
//     if (!Array.isArray(userPermissionToRoleIds) || userPermissionToRoleIds.length === 0) {
//       throw new ApiError(
//         400,
//         'Missing required fields: user Permission RoleIds (non-empty array).',
//       );
//     }

//     const parsedUserPermissionToRoleIds = Array.from(
//       new Set(userPermissionToRoleIds.map((id: any) => Number(id))),
//     );

//     if (parsedUserPermissionToRoleIds.some((id) => Number.isNaN(id))) {
//       throw new ApiError(400, 'One or more userPermissionToRoleIds are invalid.');
//     }

//     const existingRolePermissions = await prisma.rolePermission.findMany({
//       where: {
//         id: { in: parsedUserPermissionToRoleIds },
//       },
//     });

//     if (existingRolePermissions.length !== parsedUserPermissionToRoleIds.length) {
//       const wrongPermissions = parsedUserPermissionToRoleIds.filter(
//         (id) => !existingRolePermissions.some((p) => p.id === id),
//       );
//       throw new ApiError(404, `Some permissions not found: ${wrongPermissions.join(', ')}`);
//     }

//     await prisma.rolePermission.deleteMany({
//       where: {
//         id: { in: parsedUserPermissionToRoleIds },
//       },
//     });

//     res.status(200).json({
//       success: true,
//       message: 'Permissions unassigned from role successfully',
//     });
//   } catch (error) {
//     next(error);
//   }
// };

//assign permission update
export const assignPermissionUpdateToRole = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { roleId, assignPermissionIds, unAssignPermissionIds } = req.body || {};

    if (!roleId) {
      throw new ApiError(400, 'Missing required field: roleId.');
    }

    if (isNaN(roleId)) {
      throw new ApiError(400, 'Invalid roleId.');
    }

    const role = await prisma.role.findUnique({ where: { id: Number(roleId) } });
    if (!role) {
      throw new ApiError(404, 'Role not found.');
    }

    if (!isNumberArray(assignPermissionIds) || !isNumberArray(unAssignPermissionIds)) {
      throw new ApiError(400, 'Invalid assignPermissionIds or unAssignPermissionIds.');
    }

    const parsedAssignPermissionIds = parseUniqueArr(assignPermissionIds);
    const parsedUnAssignPermissionIds = parseUniqueArr(unAssignPermissionIds);

    if (parsedAssignPermissionIds.length === 0 && parsedUnAssignPermissionIds.length === 0) {
      throw new ApiError(
        400,
        'Missing required fields: assignPermissionIds or unAssignPermissionIds.',
      );
    }

    // if (isArrayContainSameElements(parsedAssignPermissionIds, parsedUnAssignPermissionIds)) {
    //   throw new ApiError(
    //     400,
    //     'assignPermissionIds and unAssignPermissionIds cannot contain same elements.',
    //   );
    // }

    if (parsedAssignPermissionIds.length > 0) {
      //checl all permission available
      const permissions = await prisma.permission.findMany({
        where: { id: { in: parsedAssignPermissionIds } },
        select: { id: true },
      });

      if (permissions.length !== parsedAssignPermissionIds.length) {
        const wrongPermissions = parsedAssignPermissionIds.filter(
          (id) => !permissions.some((p: any) => p.id === id),
        );
        throw new ApiError(404, `Some permissions not found: ${wrongPermissions.join(', ')}`);
      }

      //check role permission already exist
      const existingRolePermissions = await prisma.rolePermission.findMany({
        where: { roleId: Number(roleId), permissionId: { in: parsedAssignPermissionIds } },
        select: { id: true, permissionId: true },
      });

      if (existingRolePermissions.length > 0) {
        const alreadyAssignedIds = existingRolePermissions.map((rp: any) => rp.permissionId);
        throw new ApiError(
          409,
          `Permissions already assigned to role: ${alreadyAssignedIds.join(', ')}`,
        );
      }
    }

    if (parsedUnAssignPermissionIds.length > 0) {
      // check all unassign role permission are exist
      const assignedPermissions = await prisma.rolePermission.findMany({
        where: { id: { in: parsedUnAssignPermissionIds }, roleId: Number(roleId) },
        select: { id: true },
      });

      if (assignedPermissions.length !== parsedUnAssignPermissionIds.length) {
        const wrongPermissions = parsedUnAssignPermissionIds.filter(
          (id) => !assignedPermissions.some((p: any) => p.id === id),
        );
        throw new ApiError(404, `Some role permissions not found: ${wrongPermissions.join(', ')}`);
      }
    }

    if (parsedAssignPermissionIds.length > 0) {
      //update role permission
      await prisma.rolePermission.createMany({
        data: parsedAssignPermissionIds.map((permissionId) => ({
          roleId: Number(roleId),
          permissionId: Number(permissionId),
        })),
      });
    }

    if (parsedUnAssignPermissionIds.length > 0) {
      //delete unassign role permission
      await prisma.rolePermission.deleteMany({
        where: {
          id: { in: parsedUnAssignPermissionIds },
        },
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Permissions updated successfully',
    });
  } catch (error) {
    next(error);
  }
};
