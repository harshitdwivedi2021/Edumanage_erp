import { Response } from 'express';
import { ExamModel } from '../models/Exam';
import { BatchModel } from '../models/Batch';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getExams(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    
    if (req.user?.role === 'teacher' && req.user.teacherId) {
      const teacherBatches = await BatchModel.find({ teacherId: req.user.teacherId, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
      const batchIds = teacherBatches.map(b => b._id.toString());
      filter.batchId = { $in: batchIds };
    }
    
    const exams = await ExamModel.find(filter);
    res.json(exams.map(e => ({ ...e.toObject(), id: e._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch exams' });
  }
}

export async function createExam(req: TenantRequest, res: Response) {
  try {
    const exam = new ExamModel({ ...req.body, instituteId: req.instituteId });
    await exam.save();
    res.json({ ...exam.toObject(), id: exam._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create exam' });
  }
}

export async function updateExam(req: TenantRequest, res: Response) {
  try {
    const exam = await ExamModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!exam) return res.status(404).json({ error: 'Exam not found' });
    res.json({ ...exam.toObject(), id: exam._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update exam' });
  }
}

export async function deleteExam(req: TenantRequest, res: Response) {
  try {
    await ExamModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete exam' });
  }
}

export async function submitExam(req: TenantRequest, res: Response) {
  try {
    const { fileUrl } = req.body;
    const studentId = req.user?.studentId; // Assuming studentId is in JWT
    
    if (!studentId) return res.status(403).json({ error: 'Only students can submit answers.' });

    const exam = await ExamModel.findOne({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    if (!exam) return res.status(404).json({ error: 'Exam not found' });

    // Remove old submission if exists
    exam.submissions = exam.submissions.filter((s:any) => s.studentId !== studentId);
    
    exam.submissions.push({
      studentId,
      submittedAt: new Date().toISOString(),
      fileUrl,
      score: 0,
      feedback: ''
    });

    await exam.save();
    res.json({ ...exam.toObject(), id: exam._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit exam' });
  }
}

export async function gradeSubmission(req: TenantRequest, res: Response) {
  try {
    const { studentId, score, feedback } = req.body;
    
    const exam = await ExamModel.findOne({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    if (!exam) return res.status(404).json({ error: 'Exam not found' });

    const submission = exam.submissions.find((s:any) => s.studentId === studentId);
    if (!submission) return res.status(404).json({ error: 'Submission not found' });

    submission.score = score;
    submission.feedback = feedback;

    await exam.save();
    res.json({ ...exam.toObject(), id: exam._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to grade submission' });
  }
}
