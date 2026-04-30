import { Router } from 'express';
import { getAttendance, markAttendance, updateAttendance, deleteAttendance } from '../controllers/attendanceController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student', 'parent'), getAttendance);
router.post('/', roleMiddleware('admin', 'principal', 'teacher'), markAttendance);
router.put('/:id', roleMiddleware('admin', 'principal', 'teacher'), updateAttendance);
router.delete('/:id', roleMiddleware('admin', 'principal', 'teacher'), deleteAttendance);

export default router;
