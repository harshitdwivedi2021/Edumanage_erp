import { Router } from 'express';
import { getTeacherAttendance, markTeacherAttendance, deleteTeacherAttendance } from '../controllers/teacherAttendanceController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod'), getTeacherAttendance);
router.post('/', roleMiddleware('admin', 'principal'), markTeacherAttendance);
router.delete('/:id', roleMiddleware('admin', 'principal'), deleteTeacherAttendance);

export default router;
