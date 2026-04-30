import { Router } from 'express';
import { seedDatabase } from '../controllers/seedController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

// Only admin and principal can seed the database
router.post('/', roleMiddleware('admin', 'principal'), seedDatabase);

export default router;
