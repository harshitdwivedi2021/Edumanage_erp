import { Router } from 'express';
import { register, login, getProfile, verifyInstitute, resetPassword } from '../controllers/authController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

router.post('/verify-institute', verifyInstitute);
router.post('/register', register);
router.post('/login', login);
router.get('/profile', authMiddleware, getProfile);
router.post('/reset-password', authMiddleware, resetPassword);

export default router;
