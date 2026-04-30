import { Router } from 'express';
import { getBatches, createBatch, updateBatch, deleteBatch } from '../controllers/batchController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'hod', 'teacher'), getBatches);
router.post('/', roleMiddleware('admin', 'principal', 'hod'), createBatch);
router.put('/:id', roleMiddleware('admin', 'principal', 'hod'), updateBatch);
router.delete('/:id', roleMiddleware('admin', 'principal', 'hod'), deleteBatch);

export default router;
