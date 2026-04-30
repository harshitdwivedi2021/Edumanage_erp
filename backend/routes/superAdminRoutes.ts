import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import {
  getInstitutes, createInstitute, updateInstitute, deleteInstitute,
  platformAnalytics,
  getSubscriptions, updateSubscription,
  getAllUsers,
} from '../controllers/superAdminController';

const router = Router();

// All routes require superadmin
router.use(authMiddleware, roleMiddleware('superadmin'));

// Platform analytics
router.get('/analytics', platformAnalytics);

// Institute management
router.get('/institutes', getInstitutes);
router.post('/institutes', createInstitute);
router.put('/institutes/:id', updateInstitute);
router.delete('/institutes/:id', deleteInstitute);

// Subscription management
router.get('/subscriptions', getSubscriptions);
router.put('/subscriptions/:id', updateSubscription);

// Users overview
router.get('/users', getAllUsers);

export default router;
