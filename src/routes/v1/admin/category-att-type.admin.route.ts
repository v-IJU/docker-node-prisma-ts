import { Router } from 'express';
import { isUserRoleHavePermission } from '../../../middleware/admin/isUserRoleHavePermission.admin.middleware';
import { authenticateUser } from '../../../middleware/admin/user.middleware';
import {
  createCategoryAttributeType,
  getCategoryAttributeTypes,
  getCategoryAttributeTypeValues,
  updateCategoryAttributeType,
} from '../../../controllers/admin/category-att-type.admin.controller';

const router = Router();

router.post(
  '/create',
  authenticateUser,
  isUserRoleHavePermission('categories.create'),
  createCategoryAttributeType,
);
router.put(
  '/update/:id',
  authenticateUser,
  isUserRoleHavePermission('categories.update'),
  updateCategoryAttributeType,
);
router.get(
  '/get',
  authenticateUser,
  isUserRoleHavePermission('categories.read'),
  getCategoryAttributeTypes,
);
router.get(
  '/get-values/:id',
  authenticateUser,
  isUserRoleHavePermission('categories.create'),
  getCategoryAttributeTypeValues,
);

export default router;
