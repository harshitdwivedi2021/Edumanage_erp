import { Response } from 'express';
import { AttendanceRecordModel } from '../models/Attendance';
import { BatchModel } from '../models/Batch';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getAttendance(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    
    if (req.user?.role === 'teacher' && req.user.teacherId) {
      const teacherBatches = await BatchModel.find({ teacherId: req.user.teacherId, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
      const batchIds = teacherBatches.map(b => b._id.toString());
      filter.batchId = { $in: batchIds };
    }
    
    const records = await AttendanceRecordModel.find(filter);
    res.json(records.map(r => ({ ...r.toObject(), id: r._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch attendance records' });
  }
}

export async function markAttendance(req: TenantRequest, res: Response) {
  try {
    const { batchId, date, presentStudentIds } = req.body;
    // Upsert: update if exists for same batch+date, otherwise create
    const existing = await AttendanceRecordModel.findOne({
      batchId, date, ...(req.instituteId ? { instituteId: req.instituteId } : {})
    });
    if (existing) {
      existing.presentStudentIds = presentStudentIds;
      await existing.save();
      return res.json({ ...existing.toObject(), id: existing._id.toString() });
    }
    const record = new AttendanceRecordModel({ ...req.body, instituteId: req.instituteId });
    await record.save();
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
}

export async function updateAttendance(req: TenantRequest, res: Response) {
  try {
    const record = await AttendanceRecordModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!record) return res.status(404).json({ error: 'Attendance record not found' });
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update attendance' });
  }
}

export async function deleteAttendance(req: TenantRequest, res: Response) {
  try {
    await AttendanceRecordModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete attendance record' });
  }
}
