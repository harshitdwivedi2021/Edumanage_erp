import { Request, Response } from 'express';
import { SalaryRecordModel } from '../models/Salary';
import { TeacherModel } from '../models/Teacher';

interface AuthRequest extends Request {
  instituteId?: string;
  user?: { id: string; role: string };
}

export async function getSalaries(req: AuthRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = { instituteId: req.instituteId };
    const records = await SalaryRecordModel.find(filter).sort({ paymentDate: -1 });
    res.json(records.map(r => ({ ...r.toObject(), id: r._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch salary records' });
  }
}

export async function createSalary(req: AuthRequest, res: Response) {
  try {
    const record = new SalaryRecordModel({ ...req.body, instituteId: req.instituteId });
    await record.save();
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create salary record' });
  }
}

export async function bulkPaySalaries(req: AuthRequest, res: Response) {
  try {
    const { month, year, teacherIds } = req.body;
    
    // Get teacher salary info
    const teachers = await TeacherModel.find({ _id: { $in: teacherIds }, instituteId: req.instituteId });
    
    const records = teachers.map(teacher => ({
        teacherId: teacher._id.toString(),
        amount: (teacher as any).salary || 0,
        month,
        year,
        status: 'paid',
        paymentDate: new Date(),
        transactionId: `TXN-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        instituteId: req.instituteId
    }));

    await SalaryRecordModel.insertMany(records);
    res.json({ success: true, count: records.length });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process bulk salaries' });
  }
}

export async function updateSalary(req: AuthRequest, res: Response) {
  try {
    const record = await SalaryRecordModel.findOneAndUpdate(
      { _id: req.params.id, instituteId: req.instituteId },
      req.body, { new: true }
    );
    if (!record) return res.status(404).json({ error: 'Salary record not found' });
    res.json({ ...record.toObject(), id: record._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update salary record' });
  }
}

export async function deleteSalary(req: AuthRequest, res: Response) {
  try {
    await SalaryRecordModel.findOneAndDelete({ _id: req.params.id, instituteId: req.instituteId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete salary record' });
  }
}
