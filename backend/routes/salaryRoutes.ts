import { Router } from 'express';
import { getSalaries, createSalary, updateSalary, deleteSalary, bulkPaySalaries } from '../controllers/salaryController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', roleMiddleware('admin', 'principal', 'accounts'), getSalaries);
router.post('/bulk-pay', roleMiddleware('admin', 'accounts'), bulkPaySalaries);
router.post('/', roleMiddleware('admin', 'accounts'), createSalary);
router.put('/:id', roleMiddleware('admin', 'accounts'), updateSalary);
router.delete('/:id', roleMiddleware('admin', 'accounts'), deleteSalary);

export default router;
