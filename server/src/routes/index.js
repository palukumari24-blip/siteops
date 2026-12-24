import { Router } from 'express';
import * as sites from '../controllers/site.controller.js';
import * as tickets from '../controllers/ticket.controller.js';
import * as auth from '../controllers/auth.controller.js';
import * as users from '../controllers/user.controller.js';
import { requireAuth, requireRole } from '../middleware/auth.js';


const router = Router();

const staff = requireRole('admin', 'manager');

router.get('/sites', requireAuth, sites.list);
router.post('/sites', requireAuth, staff, sites.create);
router.patch('/sites/:id', requireAuth, staff, sites.update);

router.get('/tickets', requireAuth, tickets.list);
router.post('/tickets', requireAuth, staff, tickets.create);
router.get('/tickets/:id', requireAuth, tickets.detail);

router.post('/auth/login', auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', requireAuth, auth.me);

router.get('/users', requireAuth, requireRole('admin'), users.list);
router.post('/users', requireAuth, requireRole('admin'), users.create);
router.get('/engineers', requireAuth, requireRole('admin', 'manager'), users.engineers);

router.patch('/tickets/:id/assign', requireAuth, staff, tickets.assign);
router.patch('/tickets/:id/status', requireAuth, tickets.changeStatus);
router.post('/tickets/:id/comments', requireAuth, tickets.addComment);

export default router;