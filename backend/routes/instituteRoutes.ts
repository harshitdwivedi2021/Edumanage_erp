import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';
import { getMyInstitute, updateMyInstitute } from '../controllers/instituteController';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/my', roleMiddleware('admin', 'superadmin'), getMyInstitute);
router.put('/my', roleMiddleware('admin', 'superadmin'), updateMyInstitute);

export default router;
