import { Router } from 'express';
import { autoFeeReminders, attendanceAnalytics } from '../controllers/automationController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.post('/fee-reminders', roleMiddleware('admin', 'principal'), autoFeeReminders);
router.get('/attendance-analytics', roleMiddleware('admin', 'principal'), attendanceAnalytics);

export default router;
