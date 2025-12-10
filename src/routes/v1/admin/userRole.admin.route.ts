import { Router } from 'express';
import { assignRoleToUser, unAssignRoleToUser } from '../../../controllers/admin/userRole.admin.controller';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

router.post('/create', authenticateUser, isUserRoleHavePermission('assignRoles.create'), assignRoleToUser);
router.post('/remove', authenticateUser, isUserRoleHavePermission('assignRoles.delete'), unAssignRoleToUser);

export default router;
