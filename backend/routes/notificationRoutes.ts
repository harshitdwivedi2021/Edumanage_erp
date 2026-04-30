import { Router } from 'express';
import { getNotifications, markAsRead } from '../controllers/notificationController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student', 'parent', 'receptionist'), getNotifications);
router.put('/:id/read', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student', 'parent', 'receptionist'), markAsRead);

export default router;
