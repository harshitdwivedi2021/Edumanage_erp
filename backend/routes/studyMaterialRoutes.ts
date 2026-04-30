import { Router } from 'express';
import { getStudyMaterials, createStudyMaterial, updateStudyMaterial, deleteStudyMaterial } from '../controllers/studyMaterialController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher', 'student'), getStudyMaterials);
router.post('/', roleMiddleware('admin', 'principal', 'hod', 'teacher'), createStudyMaterial);
router.put('/:id', roleMiddleware('admin', 'principal', 'hod', 'teacher'), updateStudyMaterial);
router.delete('/:id', roleMiddleware('admin', 'principal', 'hod', 'teacher'), deleteStudyMaterial);

export default router;
