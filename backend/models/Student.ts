import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: String,
  enrollmentDate: String,
  status: { type: String, default: 'active' },
  course: String, // legacy or primary course
  batch: String,  // legacy or primary batch
  batchIds: [{ type: String }],
  feeStatus: { type: String, enum: ['paid', 'pending'] },
  attendance: Number,
  instituteId: { type: String, required: true },
  displayId: { type: String, unique: true, sparse: true },
  parentId: String,
});

// Compound unique: same email can exist in different institutes
studentSchema.index({ email: 1, instituteId: 1 }, { unique: true });

export const StudentModel = mongoose.model('Student', studentSchema);
