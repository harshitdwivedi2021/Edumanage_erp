import { Response } from 'express';
import { TeacherModel } from '../models/Teacher';
import { BatchModel } from '../models/Batch';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getTeachers(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const teachers = await TeacherModel.find(filter);
    res.json(teachers.map(t => ({ ...t.toObject(), id: t._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch teachers' });
  }
}

export async function createTeacher(req: TenantRequest, res: Response) {
  try {
    const teacher = new TeacherModel({ ...req.body, instituteId: req.instituteId });
    await teacher.save();
    res.json({ ...teacher.toObject(), id: teacher._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create teacher' });
  }
}

export async function updateTeacher(req: TenantRequest, res: Response) {
  try {
    const teacher = await TeacherModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    res.json({ ...teacher.toObject(), id: teacher._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update teacher' });
  }
}

import { SalaryRecordModel, TeacherPerformanceModel } from '../models/Salary';
import { TeacherReviewModel } from '../models/TeacherReview';

export async function deleteTeacher(req: TenantRequest, res: Response) {
  try {
    const teacherId = req.params.id;
    const filter = { _id: teacherId, ...(req.instituteId ? { instituteId: req.instituteId } : {}) };

    const teacher = await TeacherModel.findOne(filter);
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });

    // Cascade delete / Unassign
    await Promise.all([
      TeacherModel.deleteOne(filter),
      SalaryRecordModel.deleteMany({ teacherId, instituteId: req.instituteId }),
      TeacherPerformanceModel.deleteMany({ teacherId, instituteId: req.instituteId }),
      TeacherReviewModel.deleteMany({ teacherId, instituteId: req.instituteId }),
      BatchModel.updateMany({ teacherId, instituteId: req.instituteId }, { $set: { teacherId: '' } })
    ]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete teacher and its associated data' });
  }
}

