import { Router } from 'express';
import { getStudents, createStudent, updateStudent, deleteStudent } from '../controllers/studentController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'accounts'), getStudents);
router.post('/', roleMiddleware('admin', 'principal'), createStudent);
router.put('/:id', roleMiddleware('admin', 'principal'), updateStudent);
router.delete('/:id', roleMiddleware('admin', 'principal'), deleteStudent);

export default router;
