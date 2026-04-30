import { Response } from 'express';
import { AnnouncementModel } from '../models/Announcement';
import { NotificationModel } from '../models/Notification';
import { UserModel } from '../models/User';
import { StudentModel } from '../models/Student';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getAnnouncements(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const announcements = await AnnouncementModel.find(filter).sort({ date: -1 });
    res.json(announcements.map(a => ({ ...a.toObject(), id: a._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
}

export async function createAnnouncement(req: TenantRequest, res: Response) {
  try {
    const { title, content, targetAudience, batchId } = req.body;
    const announcement = new AnnouncementModel({ ...req.body, instituteId: req.instituteId });
    await announcement.save();

    // TRIGGER IN-APP NOTIFICATIONS
    let targetUserIds: string[] = [];
    const instID = req.instituteId;

    if (targetAudience === 'all') {
      const users = await UserModel.find({ 
        instituteId: instID, 
        role: { $in: ['student', 'teacher', 'receptionist', 'parent'] } 
      });
      targetUserIds = users.map(u => u._id.toString());
    } else if (targetAudience === 'teachers') {
      const users = await UserModel.find({ instituteId: instID, role: 'teacher' });
      targetUserIds = users.map(u => u._id.toString());
    } else if (targetAudience === 'students') {
      const users = await UserModel.find({ instituteId: instID, role: 'student' });
      targetUserIds = users.map(u => u._id.toString());
    } else if (targetAudience === 'batch' && batchId) {
      const students = await StudentModel.find({ instituteId: instID, batchIds: batchId });
      const studentMongoIds = students.map(s => s._id.toString());
      const users = await UserModel.find({ instituteId: instID, studentId: { $in: studentMongoIds } });
      targetUserIds = users.map(u => u._id.toString());
    }

    if (targetUserIds.length > 0) {
      const notifications = targetUserIds.map(userId => ({
        userId,
        type: 'announcement',
        message: `New Announcement: ${title}`,
        instituteId: instID,
        link: '/communication'
      }));
      await NotificationModel.insertMany(notifications, { ordered: false });
    }

    res.json({ ...announcement.toObject(), id: announcement._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create announcement' });
  }
}

export async function updateAnnouncement(req: TenantRequest, res: Response) {
  try {
    const announcement = await AnnouncementModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!announcement) return res.status(404).json({ error: 'Announcement not found' });
    res.json({ ...announcement.toObject(), id: announcement._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update announcement' });
  }
}

export async function deleteAnnouncement(req: TenantRequest, res: Response) {
  try {
    await AnnouncementModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
}
