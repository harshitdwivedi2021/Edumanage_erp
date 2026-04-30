import { Router } from 'express';
import { getTeacherPerformances, createTeacherPerformance, updateTeacherPerformance, deleteTeacherPerformance } from '../controllers/teacherPerformanceController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod'), getTeacherPerformances);
router.post('/', roleMiddleware('admin', 'principal'), createTeacherPerformance);
router.put('/:id', roleMiddleware('admin', 'principal'), updateTeacherPerformance);
router.delete('/:id', roleMiddleware('admin', 'principal'), deleteTeacherPerformance);

export default router;
