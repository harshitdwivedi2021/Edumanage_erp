import { Response } from 'express';
import { NotificationModel } from '../models/Notification';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getNotifications(req: TenantRequest, res: Response) {
  try {
    const notifications = await NotificationModel.find({ 
      userId: req.user?.id, 
      ...(req.instituteId ? { instituteId: req.instituteId } : {}) 
    }).sort({ createdAt: -1 });
    
    res.json(notifications.map(n => ({ ...n.toObject(), id: n._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch notifications.' });
  }
}

export async function markAsRead(req: TenantRequest, res: Response) {
  try {
    const notification = await NotificationModel.findOneAndUpdate(
      { _id: req.params.id, userId: req.user?.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      { read: true },
      { new: true }
    );
    if (!notification) return res.status(404).json({ error: 'Notification not found' });
    res.json({ ...notification.toObject(), id: notification._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark notification as read.' });
  }
}
