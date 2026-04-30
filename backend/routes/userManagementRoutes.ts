import { Router } from 'express';
import { createAdmin, createUser, listUsers, resetPassword } from '../controllers/userManagementController';
import { authMiddleware } from '../middleware/authMiddleware';

const router = Router();

// Super Admin → create admin
router.post('/create-admin', authMiddleware, createAdmin);

// Admin → create teacher/student/parent/receptionist
router.post('/create-user', authMiddleware, createUser);

// List users (admin sees their institute, superadmin sees all)
router.get('/users', authMiddleware, listUsers);

// Reset password
router.post('/reset-password/:userId', authMiddleware, resetPassword);

export default router;
