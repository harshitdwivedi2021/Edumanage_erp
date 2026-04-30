import mongoose from 'mongoose';

const visitorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: String,
  email: String,
  purpose: String,
  visitingTeacher: String,
  instituteId: { type: String, required: true },
  entryTime: { type: Date, default: Date.now },
  exitTime: Date,
  notes: String,
  meetingWith: { userId: String, role: String },
  reason: String,
  gatePassId: String,
  gatePassStatus: { type: String, enum: ['Issued', 'Pending', 'Scanned'] },
  issuedBy: String, // Receptionist User ID
  studentPickup: { studentId: String, relationship: String, expectedExitTime: Date }
});

export const VisitorModel = mongoose.model('Visitor', visitorSchema);
