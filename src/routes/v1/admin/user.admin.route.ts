import { Router } from 'express';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { isAdmin } from '../../../middleware/admin/isAdmin.middleware';
import { getUser, getUsers, updateUser } from '../../../controllers/admin/user.admin.controller';
import { upload } from '../../../middleware/admin/upload.admin.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

router.get('/get', authenticateUser, isUserRoleHavePermission('users.read'), getUsers);
router.get('/get-user', authenticateUser, getUser);
router.post(
  '/update/:id',
  authenticateUser,
  isUserRoleHavePermission('users.update'),
  upload('profileImage'),
  updateUser,
);

export default router;
