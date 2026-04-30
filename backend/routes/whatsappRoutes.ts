import { Router } from 'express';
import { sendWhatsAppMessage, sendFeeReminder } from '../controllers/whatsappController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.post('/whatsapp', roleMiddleware('admin', 'principal'), sendWhatsAppMessage);
router.post('/fee-reminder', roleMiddleware('admin', 'principal', 'accounts'), sendFeeReminder);

export default router;
