import { Response } from 'express';
import { FeeRecordModel } from '../models/Payment';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getFees(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    
    // Data isolation for students
    if (req.user?.role === 'student' && req.user.studentId) {
      filter.studentId = req.user.studentId;
    }

    const fees = await FeeRecordModel.find(filter);
    res.json(fees.map(f => ({ ...f.toObject(), id: f._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch fees' });
  }
}

export async function createFee(req: TenantRequest, res: Response) {
  try {
    const fee = new FeeRecordModel({ ...req.body, instituteId: req.instituteId });
    await fee.save();
    res.json({ ...fee.toObject(), id: fee._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create fee record' });
  }
}

export async function updateFee(req: TenantRequest, res: Response) {
  try {
    const fee = await FeeRecordModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!fee) return res.status(404).json({ error: 'Fee record not found' });
    res.json({ ...fee.toObject(), id: fee._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update fee record' });
  }
}

export async function deleteFee(req: TenantRequest, res: Response) {
  try {
    await FeeRecordModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete fee record' });
  }
}
