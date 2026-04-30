import mongoose from 'mongoose';

const attendanceRecordSchema = new mongoose.Schema({
  batchId: String,
  date: String,
  presentStudentIds: [String],
  instituteId: String,
});

export const AttendanceRecordModel = mongoose.model('AttendanceRecord', attendanceRecordSchema);

const teacherAttendanceRecordSchema = new mongoose.Schema({
  date: String,
  presentTeacherIds: [String],
  instituteId: String,
});

export const TeacherAttendanceRecordModel = mongoose.model('TeacherAttendanceRecord', teacherAttendanceRecordSchema);
