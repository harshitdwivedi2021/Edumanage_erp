import mongoose from 'mongoose';

const salaryRecordSchema = new mongoose.Schema({
  teacherId: String,
  amount: Number,
  month: String,
  year: String,
  status: String,
  paymentDate: { type: Date, default: Date.now },
  transactionId: String,
  instituteId: String,
});

export const SalaryRecordModel = mongoose.model('SalaryRecord', salaryRecordSchema);

const teacherPerformanceSchema = new mongoose.Schema({
  teacherId: String,
  reviewDate: String,
  rating: Number,
  feedback: String,
  instituteId: String,
});

export const TeacherPerformanceModel = mongoose.model('TeacherPerformance', teacherPerformanceSchema);
