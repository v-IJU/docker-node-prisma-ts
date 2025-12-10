import { Router } from 'express';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import {
  assignPermissionUpdateToRole,
} from '../../../controllers/admin/rolePermission.admin.controller';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

// router.post(
//   '/assign',
//   authenticateUser,
//   isUserRoleHavePermission('assignPermissions.create'),
//   assignPermissionToRole,
// );
// router.post(
//   '/unassign',
//   authenticateUser,
//   isUserRoleHavePermission('assignPermissions.delete'),
//   unAssignPermissionToRole,
// );
router.post('/update-assign', authenticateUser, isUserRoleHavePermission('assignPermissions.create'), assignPermissionUpdateToRole);

export default router;
