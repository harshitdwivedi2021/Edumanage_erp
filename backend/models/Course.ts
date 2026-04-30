import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  courseName: String,
  duration: String,
  fee: Number,
  instructor: String,
  description: String,
  status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  instituteId: String,
});

export const CourseModel = mongoose.model('Course', courseSchema);
