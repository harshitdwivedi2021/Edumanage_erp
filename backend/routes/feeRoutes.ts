import { Router } from 'express';
import { getFees, createFee, updateFee, deleteFee } from '../controllers/feeController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'accounts', 'student', 'parent'), getFees);
router.post('/', roleMiddleware('admin', 'accounts'), createFee);
router.put('/:id', roleMiddleware('admin', 'accounts'), updateFee);
router.delete('/:id', roleMiddleware('admin', 'accounts'), deleteFee);

export default router;
