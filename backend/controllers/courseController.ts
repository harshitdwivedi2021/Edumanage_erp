import { Request, Response } from 'express';
import { CourseModel } from '../models/Course';

interface TenantRequest extends Request {
  instituteId?: string;
}

export async function getCourses(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const courses = await CourseModel.find(filter);
    res.json(courses.map(c => ({ ...c.toObject(), id: c._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
}

export async function createCourse(req: TenantRequest, res: Response) {
  try {
    const course = new CourseModel({ ...req.body, instituteId: req.instituteId });
    await course.save();
    res.json({ ...course.toObject(), id: course._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create course' });
  }
}

export async function updateCourse(req: TenantRequest, res: Response) {
  try {
    const course = await CourseModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!course) return res.status(404).json({ error: 'Course not found' });
    res.json({ ...course.toObject(), id: course._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update course' });
  }
}

export async function deleteCourse(req: TenantRequest, res: Response) {
  try {
    await CourseModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete course' });
  }
}
