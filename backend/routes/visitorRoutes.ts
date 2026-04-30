import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';
import { getVisitors, createVisitor, checkoutVisitor, updateGatePassStatus, deleteVisitor } from '../controllers/visitorController';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'teacher', 'accounts', 'receptionist'), getVisitors);
router.post('/', roleMiddleware('admin', 'teacher', 'accounts', 'receptionist'), createVisitor);
router.put('/:id/checkout', roleMiddleware('admin', 'teacher', 'accounts', 'receptionist'), checkoutVisitor);
router.patch('/:id/gate-pass', roleMiddleware('admin', 'receptionist'), updateGatePassStatus);
router.delete('/:id', roleMiddleware('admin', 'receptionist'), deleteVisitor);

export default router;
