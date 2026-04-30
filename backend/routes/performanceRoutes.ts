import { Router } from 'express';
import { getPerformance, createPerformance, updatePerformance, deletePerformance } from '../controllers/performanceController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student', 'parent'), getPerformance);
router.post('/', roleMiddleware('admin', 'principal', 'teacher'), createPerformance);
router.put('/:id', roleMiddleware('admin', 'principal', 'teacher'), updatePerformance);
router.delete('/:id', roleMiddleware('admin', 'principal', 'teacher'), deletePerformance);

export default router;
