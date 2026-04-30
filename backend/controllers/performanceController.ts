import { Response } from 'express';
import { PerformanceRecordModel } from '../models/Exam';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getPerformance(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    
    // Data isolation for students
    if (req.user?.role === 'student' && req.user.studentId) {
      filter.studentId = req.user.studentId;
    }

    const records = await PerformanceRecordModel.find(filter);
    res.json(records.map(r => ({ ...r.toObject(), id: r._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch performance records' });
  }
}

export async function createPerformance(req: TenantRequest, res: Response) {
  try {
    const record = new PerformanceRecordModel({ ...req.body, instituteId: req.instituteId });
    await record.save();
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create performance record' });
  }
}

export async function updatePerformance(req: TenantRequest, res: Response) {
  try {
    const record = await PerformanceRecordModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!record) return res.status(404).json({ error: 'Performance record not found' });
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update performance record' });
  }
}

export async function deletePerformance(req: TenantRequest, res: Response) {
  try {
    await PerformanceRecordModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete performance record' });
  }
}
