import { Router } from 'express';
import { submitReview, getTeacherReviews, deleteReview } from '../controllers/teacherReviewController';
import { authMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';

const router = Router();

router.use(authMiddleware, tenantMiddleware);

router.get('/:teacherId?', getTeacherReviews);
router.post('/submit', submitReview);
router.delete('/:id', deleteReview);

export default router;
