import { Router } from 'express';
import { getCourses, createCourse, updateCourse, deleteCourse } from '../controllers/courseController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student'), getCourses);
router.post('/', roleMiddleware('admin', 'principal', 'hod'), createCourse);
router.put('/:id', roleMiddleware('admin', 'principal', 'hod'), updateCourse);
router.delete('/:id', roleMiddleware('admin', 'principal', 'hod'), deleteCourse);

export default router;
