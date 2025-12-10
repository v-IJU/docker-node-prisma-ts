import { Router } from 'express';
import { createRole, deleteRole, getRoles, updateRole } from '../../../controllers/admin/role.admin.controllers';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

router.post('/create', authenticateUser, isUserRoleHavePermission('roles.create'), createRole);
router.get('/get-roles', authenticateUser, isUserRoleHavePermission('roles.read'), getRoles);
router.put('/update/:id', authenticateUser, isUserRoleHavePermission('roles.update'), updateRole);
router.delete('/remove-role/:id', authenticateUser, isUserRoleHavePermission('roles.delete'), deleteRole);

export default router;
