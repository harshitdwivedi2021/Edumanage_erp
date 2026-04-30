import express from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/authMiddleware';
import { tenantMiddleware } from '../middleware/tenantMiddleware';
import { createLead, getLeads, updateLeadStatus, approveLead, deleteLead } from '../controllers/leadController';

const router = express.Router();

router.use(authMiddleware, tenantMiddleware);

// Receptionists can create leads
router.post('/', roleMiddleware('receptionist', 'admin', 'teacher'), createLead);

// Everyone permitted to view leads
router.get('/', roleMiddleware('receptionist', 'admin', 'teacher'), getLeads);

// Receptionists can update to "Very Important" / "Admission Requested"
// Admins can upgrade to "Admitted" or "Rejected"
router.put('/:leadId/status', roleMiddleware('receptionist', 'admin'), updateLeadStatus);
router.post('/:leadId/approve', roleMiddleware('admin'), approveLead);
router.delete('/:leadId', roleMiddleware('receptionist', 'admin'), deleteLead);

export default router;
