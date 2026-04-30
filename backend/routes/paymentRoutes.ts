import { Router } from 'express';
import { getFees, createFee, updateFee, deleteFee, createPaymentOrder, verifyPayment, recordPayment } from '../controllers/paymentController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

// Fee CRUD - admin & accounts only
router.get('/', roleMiddleware('admin', 'principal', 'accounts'), getFees);
router.post('/', roleMiddleware('admin', 'accounts'), createFee);
router.put('/:id', roleMiddleware('admin', 'accounts'), updateFee);
router.delete('/:id', roleMiddleware('admin', 'accounts'), deleteFee);

// Manual Payment
router.post('/record', roleMiddleware('admin', 'accounts'), recordPayment);

// Razorpay payment - also allow students/parents to pay
router.post('/create-order', roleMiddleware('admin', 'accounts', 'student', 'parent'), createPaymentOrder);
router.post('/verify-payment', roleMiddleware('admin', 'accounts', 'student', 'parent'), verifyPayment);

export default router;
