import mongoose from 'mongoose';

const teacherSchema = new mongoose.Schema({
  name: String,
  email: { type: String, required: true },
  phone: String,
  subject: String,
  status: String,
  salary: { type: Number, default: 0 },
  displayId: { type: String, unique: true, sparse: true },
  instituteId: String,
});

// Compound unique: same email can exist in different institutes
teacherSchema.index({ email: 1, instituteId: 1 }, { unique: true });

export const TeacherModel = mongoose.model('Teacher', teacherSchema);
