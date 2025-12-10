import { Router } from 'express';
import { createProduct } from '../../controllers/admin/product.admin.controller';
import { authenticateUser } from './user.middleware';
import { isUserRoleHavePermission } from './isUserRoleHavePermission.admin.middleware';

const router = Router();

router.post(
  '/create',
  authenticateUser,
  isUserRoleHavePermission('products.create'),
  createProduct,
);

export default router;
