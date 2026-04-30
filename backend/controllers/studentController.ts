import { Request, Response } from 'express';
import { StudentModel } from '../models/Student';
import { BatchModel } from '../models/Batch';

interface TenantRequest extends Request {
  instituteId?: string;
  user?: { id: string; role: string; email: string; instituteId?: string };
}

export async function getStudents(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    
    if (req.user?.role === 'teacher' && req.user.teacherId) {
      const teacherBatches = await BatchModel.find({ teacherId: req.user.teacherId, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
      const batchIds = teacherBatches.map(b => b._id.toString());
      filter.batchIds = { $in: batchIds };
    }

    const students = await StudentModel.find(filter);
    res.json(students.map(s => ({ ...s.toObject(), id: s._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
}

export async function createStudent(req: TenantRequest, res: Response) {
  try {
    const student = new StudentModel({ ...req.body, instituteId: req.instituteId });
    await student.save();
    res.json({ ...student.toObject(), id: student._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create student' });
  }
}

export async function updateStudent(req: TenantRequest, res: Response) {
  try {
    const student = await StudentModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!student) return res.status(404).json({ error: 'Student not found' });
    res.json({ ...student.toObject(), id: student._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update student' });
  }
}

import { FeeRecordModel } from '../models/Payment';
import { PerformanceRecordModel } from '../models/Exam';
import { TeacherReviewModel } from '../models/TeacherReview';

export async function deleteStudent(req: TenantRequest, res: Response) {
  try {
    const studentId = req.params.id;
    const filter = { _id: studentId, ...(req.instituteId ? { instituteId: req.instituteId } : {}) };
    
    // Find student to get their email/id for other deletes if needed
    const student = await StudentModel.findOne(filter);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    // Cascade delete
    await Promise.all([
      StudentModel.deleteOne(filter),
      FeeRecordModel.deleteMany({ studentId, instituteId: req.instituteId }),
      PerformanceRecordModel.deleteMany({ studentId, instituteId: req.instituteId }),
      TeacherReviewModel.deleteMany({ studentId, instituteId: req.instituteId })
    ]);

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete student and its associated data' });
  }
}

