import { Router } from 'express';
import { getTeachers, createTeacher, updateTeacher, deleteTeacher } from '../controllers/teacherController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod'), getTeachers);
router.post('/', roleMiddleware('admin', 'principal'), createTeacher);
router.put('/:id', roleMiddleware('admin', 'principal'), updateTeacher);
router.delete('/:id', roleMiddleware('admin', 'principal'), deleteTeacher);

export default router;
