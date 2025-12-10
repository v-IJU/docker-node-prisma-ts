import { Router } from 'express';
import { createTag, getTags, updateTag } from '../../../controllers/admin/tag.admin.controller';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';

const router = Router();

router.post('/create', authenticateUser, isUserRoleHavePermission('tag.create'), createTag);
router.put('/update/:id', authenticateUser, isUserRoleHavePermission('tag.update'), updateTag);
router.get('/get', authenticateUser, isUserRoleHavePermission('tag.read'), getTags);

export default router;
