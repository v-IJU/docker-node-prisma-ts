import { Router } from 'express';
import {
  createPermission,
  getPermissions,
  getRolePermissions,
} from '../../../controllers/admin/permission.admin.controller';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

router.post(
  '/create',
  authenticateUser,
  isUserRoleHavePermission('permissions.create'),
  createPermission,
);
router.get(
  '/get-permissions',
  authenticateUser,
  isUserRoleHavePermission('permissions.read'),
  getPermissions,
);
router.get(
  '/get-role-permissions/:roleId',
  authenticateUser,
  isUserRoleHavePermission('permissions.read'),
  getRolePermissions,
);

export default router;
