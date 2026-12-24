import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import * as users from '../controllers/user.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireAuth, auth.me);

router.get('/users', requireAuth, requireRole('admin'), users.list);
router.post('/users', requireAuth, requireRole('admin'), users.create);
router.get('/engineers', requireAuth, requireRole('admin', 'manager'), users.engineers);

export default router;