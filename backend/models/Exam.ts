import mongoose from 'mongoose';

const examSchema = new mongoose.Schema({
  title: String,
  batchId: String,
  date: String,
  maxScore: Number,
  questionPaperUrl: String,
  instituteId: String,
  supportedFormats: { type: String, default: 'PDF, DOCX, Images' },
  assignmentType: { type: String, enum: ['exam', 'assignment', 'test'], default: 'exam' },
  submissions: [{
    studentId: String,
    submittedAt: String,
    fileUrl: String,
    score: Number,
    feedback: String
  }]
});

export const ExamModel = mongoose.model('Exam', examSchema);

const performanceRecordSchema = new mongoose.Schema({
  studentId: String,
  batchId: String,
  examId: String,
  examName: String,
  score: Number,
  maxScore: Number,
  date: String,
  remarks: String,
  instituteId: String,
});

export const PerformanceRecordModel = mongoose.model('PerformanceRecord', performanceRecordSchema);
