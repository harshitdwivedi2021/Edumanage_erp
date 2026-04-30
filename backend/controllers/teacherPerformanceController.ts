import { Response } from 'express';
import { TeacherPerformanceModel } from '../models/Salary';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getTeacherPerformances(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const records = await TeacherPerformanceModel.find(filter);
    res.json(records.map(r => ({ ...r.toObject(), id: r._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch teacher performance records' });
  }
}

export async function createTeacherPerformance(req: TenantRequest, res: Response) {
  try {
    const record = new TeacherPerformanceModel({ ...req.body, instituteId: req.instituteId });
    await record.save();
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create teacher performance record' });
  }
}

export async function updateTeacherPerformance(req: TenantRequest, res: Response) {
  try {
    const record = await TeacherPerformanceModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!record) return res.status(404).json({ error: 'Teacher performance record not found' });
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update teacher performance' });
  }
}

export async function deleteTeacherPerformance(req: TenantRequest, res: Response) {
  try {
    await TeacherPerformanceModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete teacher performance' });
  }
}
