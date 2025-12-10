import { Router } from 'express';
import { getMe, login, register } from '../../../controllers/customer/auth.customer.controller';
import { authenticateCustomer } from '../../../middleware/customer/customerAuth.middleware';
import { upload } from '../../../middleware/admin/upload.admin.middleware';

const router = Router();

router.post('/register', upload('profileImage'), register);
router.post('/login', login);
router.get('/me', authenticateCustomer, getMe);

export default router;
