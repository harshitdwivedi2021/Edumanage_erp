import { Router } from 'express';
import {
  predictPerformance,
  generateTest,
  solveDoubt,
  generateStudyPlan,
  generateTimetable,
} from '../controllers/aiController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.post('/predict-performance', roleMiddleware('admin', 'teacher'), predictPerformance);
router.post('/generate-test', roleMiddleware('admin', 'teacher'), generateTest);
router.post('/solve-doubt', roleMiddleware('admin', 'teacher', 'student'), solveDoubt);
router.post('/generate-study-plan', roleMiddleware('admin', 'teacher', 'student'), generateStudyPlan);
router.post('/generate-timetable', roleMiddleware('admin'), generateTimetable);

export default router;
