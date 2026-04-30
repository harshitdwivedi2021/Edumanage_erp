import { Router } from 'express';
import { getAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement } from '../controllers/announcementController';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();
router.use(authMiddleware, tenantMiddleware);

router.get('/', getAnnouncements);
router.post('/', roleMiddleware('admin', 'principal', 'hod', 'teacher'), createAnnouncement);
router.put('/:id', roleMiddleware('admin', 'principal', 'hod', 'teacher'), updateAnnouncement);
router.delete('/:id', roleMiddleware('admin', 'principal', 'hod', 'teacher'), deleteAnnouncement);

export default router;
