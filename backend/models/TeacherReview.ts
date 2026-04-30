import mongoose from 'mongoose';

const teacherReviewSchema = new mongoose.Schema({
  teacherId: { type: String, required: true },
  studentId: { type: String, required: true },
  studentName: String,
  rating: { type: Number, required: true, min: 1, max: 5 },
  feedback: { type: String, required: true },
  date: { type: String, required: true },
  instituteId: { type: String, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' }
}, { timestamps: true });

export const TeacherReviewModel = mongoose.model('TeacherReview', teacherReviewSchema);
