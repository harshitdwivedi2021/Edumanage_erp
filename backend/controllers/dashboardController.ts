import { Response } from 'express';
import { StudentModel } from '../models/Student';
import { TeacherModel } from '../models/Teacher';
import { BatchModel } from '../models/Batch';
import { FeeRecordModel } from '../models/Payment';
import { AttendanceRecordModel } from '../models/Attendance';
import { ExamModel } from '../models/Exam';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getDashboardStats(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;

    const [totalStudents, totalTeachers, totalBatches, totalExams] = await Promise.all([
      StudentModel.countDocuments({ ...filter, status: 'active' }),
      TeacherModel.countDocuments({ ...filter, status: 'active' }),
      BatchModel.countDocuments(filter),
      ExamModel.countDocuments(filter),
    ]);

    // Revenue stats
    const fees = await FeeRecordModel.find(filter);
    const totalRevenue = fees.filter(f => f.status === 'paid').reduce((s, f) => s + (f.amount || 0), 0);
    const pendingFees = fees.filter(f => f.status === 'pending').reduce((s, f) => s + (f.amount || 0), 0);
    const overdueFees = fees.filter(f => f.status === 'overdue').reduce((s, f) => s + (f.amount || 0), 0);

    // Attendance stats (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentAttendance = await AttendanceRecordModel.find({
      ...filter,
      date: { $gte: thirtyDaysAgo.toISOString().split('T')[0] }
    });

    res.json({
      totalStudents,
      totalTeachers,
      totalBatches,
      totalExams,
      totalRevenue,
      pendingFees,
      overdueFees,
      recentAttendanceSessions: recentAttendance.length,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
}
