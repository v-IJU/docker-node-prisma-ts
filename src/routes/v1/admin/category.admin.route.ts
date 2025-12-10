import { Router } from 'express';
import {
  createCategory,
  deleteCategory,
  getCategories,
  getCategory,
  updateCategory,
} from '../../../controllers/admin/category.admin.controller';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';
import { uploadImages } from '../../../middleware/admin/uploadImages.middleware';

const router = Router();

router.post(
  '/create',
  authenticateUser,
  isUserRoleHavePermission('categories.create'),
  uploadImages('categoryImages', 5),
  createCategory,
);
router.put(
  '/update/:id',
  authenticateUser,
  isUserRoleHavePermission('categories.update'),
  // uploadImages('categoryImages', 5),
  updateCategory,
);
router.get('/get', authenticateUser, isUserRoleHavePermission('categories.read'), getCategories);
router.get('/get/:id', authenticateUser, isUserRoleHavePermission('categories.read'), getCategory);
router.delete(
  '/category/:id',
  authenticateUser,
  isUserRoleHavePermission('categories.delete'),
  deleteCategory,
);

export default router;
