import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { StudentModel } from '../models/Student';
import { TeacherModel } from '../models/Teacher';
import { BatchModel } from '../models/Batch';
import { FeeRecordModel } from '../models/Payment';
import { AttendanceRecordModel } from '../models/Attendance';
import { ExamModel } from '../models/Exam';
import { AnnouncementModel } from '../models/Announcement';
import { StudyMaterialModel } from '../models/StudyMaterial';

export async function seedDatabase(req: AuthRequest, res: Response) {
  try {
    const instituteId = req.user?.instituteId;
    if (!instituteId) return res.status(400).json({ error: 'Institute context required.' });

    // Check if already seeded
    const existingStudents = await StudentModel.countDocuments({ instituteId });
    if (existingStudents > 0) {
      return res.status(400).json({ error: 'Database already has data. Clear existing data first or add records manually.' });
    }

    // Seed Teachers
    const teachers = await TeacherModel.insertMany([
      { name: 'Dr. Alan Turing', email: 'alan@example.com', phone: '555-0201', subject: 'Mathematics', status: 'active', instituteId },
      { name: 'Marie Curie', email: 'marie@example.com', phone: '555-0202', subject: 'Physics', status: 'active', instituteId },
      { name: 'Isaac Newton', email: 'isaac@example.com', phone: '555-0203', subject: 'Calculus', status: 'active', instituteId },
    ]);

    // Seed Batches
    const batches = await BatchModel.insertMany([
      { name: 'Batch A', course: 'Class 10 Maths', teacherId: teachers[0]._id.toString(), schedule: 'Mon, Wed 10:00 AM', capacity: 20, enrolled: 5, instituteId },
      { name: 'Batch B', course: 'Python Programming', teacherId: teachers[1]._id.toString(), schedule: 'Tue, Thu 2:00 PM', capacity: 15, enrolled: 5, instituteId },
      { name: 'Batch C', course: 'Calculus 101', teacherId: teachers[0]._id.toString(), schedule: 'Fri 9:00 AM', capacity: 30, enrolled: 5, instituteId },
    ]);

    // Seed Students
    const studentEmails = ['alice', 'bob', 'charlie', 'diana', 'evan'];
    const students = await StudentModel.insertMany([
      { name: 'Alice Johnson', email: `alice@${instituteId.substring(0,6)}.com`, phone: '555-0101', enrollmentDate: '2025-01-15', status: 'active', batchIds: [batches[0]._id.toString(), batches[1]._id.toString()], instituteId },
      { name: 'Bob Smith', email: `bob@${instituteId.substring(0,6)}.com`, phone: '555-0102', enrollmentDate: '2025-02-01', status: 'active', batchIds: [batches[0]._id.toString()], instituteId },
      { name: 'Charlie Brown', email: `charlie@${instituteId.substring(0,6)}.com`, phone: '555-0103', enrollmentDate: '2025-03-10', status: 'active', batchIds: [batches[1]._id.toString()], instituteId },
      { name: 'Diana Prince', email: `diana@${instituteId.substring(0,6)}.com`, phone: '555-0104', enrollmentDate: '2025-04-20', status: 'active', batchIds: [batches[2]._id.toString()], instituteId },
      { name: 'Evan Wright', email: `evan@${instituteId.substring(0,6)}.com`, phone: '555-0105', enrollmentDate: '2025-05-05', status: 'active', batchIds: [batches[1]._id.toString(), batches[2]._id.toString()], instituteId },
    ]);

    // Seed Fees
    await FeeRecordModel.insertMany([
      { studentId: students[0]._id.toString(), title: 'Tuition Fee - Term 1', amount: 5000, dueDate: '2026-03-01', status: 'paid', paymentDate: '2026-02-28', instituteId },
      { studentId: students[1]._id.toString(), title: 'Full Course Fee', amount: 15000, dueDate: '2026-03-01', status: 'pending', instituteId },
      { studentId: students[3]._id.toString(), title: 'Tuition Fee - Term 1', amount: 6000, dueDate: '2026-02-15', status: 'overdue', instituteId },
      { studentId: students[4]._id.toString(), title: 'Registration Fee', amount: 5500, dueDate: '2026-04-01', status: 'pending', instituteId },
    ]);

    // Seed Attendance
    await AttendanceRecordModel.insertMany([
      { batchId: batches[0]._id.toString(), date: '2026-03-02', presentStudentIds: [students[0]._id.toString(), students[1]._id.toString()], instituteId },
      { batchId: batches[1]._id.toString(), date: '2026-03-03', presentStudentIds: [students[0]._id.toString(), students[4]._id.toString()], instituteId },
    ]);

    // Seed Exams
    await ExamModel.insertMany([
      { title: 'Mid-Term Mathematics', subject: 'Mathematics', date: '2026-04-10', batchId: batches[0]._id.toString(), totalMarks: 100, results: [{ studentId: students[0]._id.toString(), marks: 92 }, { studentId: students[1]._id.toString(), marks: 78 }], instituteId },
      { title: 'Physics Practical', subject: 'Physics', date: '2026-04-15', batchId: batches[1]._id.toString(), totalMarks: 50, results: [{ studentId: students[0]._id.toString(), marks: 45 }, { studentId: students[4]._id.toString(), marks: 38 }], instituteId },
    ]);

    // Seed Announcements
    await AnnouncementModel.insertMany([
      { title: 'Mid-Term Exam Schedule Released', content: 'Mid-term examinations will begin from April 10th. Please check the exam schedule on the notice board.', date: new Date().toISOString(), type: 'exam_schedule', targetAudience: 'all', channels: ['email'], instituteId },
      { title: 'Parent-Teacher Meeting', content: 'PTM scheduled for March 20th, 2026 from 10 AM to 1 PM. All parents are requested to attend.', date: new Date().toISOString(), type: 'general', targetAudience: 'all', channels: ['email', 'whatsapp'], instituteId },
    ]);

    // Seed Study Materials
    await StudyMaterialModel.insertMany([
      { title: 'Algebra Fundamentals', subject: 'Mathematics', type: 'PDF', url: '#', uploadedBy: teachers[0]._id.toString(), description: 'Complete guide to algebra basics for Class 10', instituteId },
      { title: 'Newton\'s Laws of Motion', subject: 'Physics', type: 'Video', url: '#', uploadedBy: teachers[1]._id.toString(), description: 'Video lecture covering all three laws of motion with examples', instituteId },
    ]);

    res.json({
      message: 'Database seeded successfully!',
      counts: {
        students: students.length,
        teachers: teachers.length,
        batches: batches.length,
        fees: 4,
        attendance: 2,
        exams: 2,
        announcements: 2,
        studyMaterials: 2,
      },
    });
  } catch (err: any) {
    console.error('Seed error:', err);
    let errorMessage = err.message || 'Unknown error';
    if (err.code === 11000) {
      errorMessage = 'Duplicate key error: Some data being seeded already exists (possibly in another institute). The system has been updated to prevent this; please try again.';
    }
    res.status(500).json({ error: 'Failed to seed database: ' + errorMessage });
  }
}
