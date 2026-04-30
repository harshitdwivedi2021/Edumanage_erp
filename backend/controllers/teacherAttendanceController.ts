import { Response } from 'express';
import { TeacherAttendanceRecordModel } from '../models/Attendance';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getTeacherAttendance(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const records = await TeacherAttendanceRecordModel.find(filter);
    res.json(records.map(r => ({ ...r.toObject(), id: r._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch teacher attendance records' });
  }
}

export async function markTeacherAttendance(req: TenantRequest, res: Response) {
  try {
    const { date, presentTeacherIds } = req.body;
    const existing = await TeacherAttendanceRecordModel.findOne({
      date, ...(req.instituteId ? { instituteId: req.instituteId } : {})
    });
    if (existing) {
      existing.presentTeacherIds = presentTeacherIds;
      await existing.save();
      return res.json({ ...existing.toObject(), id: existing._id.toString() });
    }
    const record = new TeacherAttendanceRecordModel({ ...req.body, instituteId: req.instituteId });
    await record.save();
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark teacher attendance' });
  }
}

export async function deleteTeacherAttendance(req: TenantRequest, res: Response) {
  try {
    await TeacherAttendanceRecordModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete teacher attendance' });
  }
}
