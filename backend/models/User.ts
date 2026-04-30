import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['superadmin', 'admin', 'teacher', 'student', 'parent', 'receptionist'],
    default: 'student',
  },
  phone: String,
  instituteId: String, // null for superadmin
  teacherId: String,
  studentId: String,
  parentOf: [String], // studentIds for parent role
  createdBy: String, // userId of the creator (superadmin creates admin, admin creates others)
  displayId: { type: String, unique: true, sparse: true },
  mustChangePassword: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

// Compound unique: same email can exist in different institutes
userSchema.index({ email: 1, instituteId: 1 }, { unique: true });

export const UserModel = mongoose.model('User', userSchema);
