import { Router } from 'express';
import { getExams, createExam, updateExam, deleteExam, submitExam, gradeSubmission } from '../controllers/examController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student'), getExams);
router.post('/', roleMiddleware('admin', 'principal', 'hod', 'teacher'), createExam);
router.put('/:id', roleMiddleware('admin', 'principal', 'hod', 'teacher'), updateExam);
router.delete('/:id', roleMiddleware('admin', 'principal', 'hod', 'teacher'), deleteExam);

router.post('/:id/submit', roleMiddleware('student'), submitExam);
router.put('/:id/grade', roleMiddleware('admin', 'principal', 'hod', 'teacher'), gradeSubmission);

export default router;
