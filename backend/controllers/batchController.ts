import { Response } from 'express';
import { BatchModel } from '../models/Batch';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getBatches(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    if (req.user?.role === 'teacher' && req.user.teacherId) filter.teacherId = req.user.teacherId;
    const batches = await BatchModel.find(filter);
    res.json(batches.map(b => ({ ...b.toObject(), id: b._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch batches' });
  }
}

export async function createBatch(req: TenantRequest, res: Response) {
  try {
    const batch = new BatchModel({ ...req.body, instituteId: req.instituteId });
    await batch.save();
    res.json({ ...batch.toObject(), id: batch._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create batch' });
  }
}

export async function updateBatch(req: TenantRequest, res: Response) {
  try {
    const batch = await BatchModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!batch) return res.status(404).json({ error: 'Batch not found' });
    res.json({ ...batch.toObject(), id: batch._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update batch' });
  }
}

export async function deleteBatch(req: TenantRequest, res: Response) {
  try {
    await BatchModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete batch' });
  }
}
