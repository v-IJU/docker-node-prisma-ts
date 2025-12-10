import { Router } from 'express';
import { login, register } from '../../../controllers/admin/auth.admin.controller';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { upload } from '../../../middleware/admin/upload.admin.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

router.post('/register', authenticateUser, isUserRoleHavePermission('users.create'), upload('profileImage'), register);
router.post('/login', login);

export default router;
