import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String },
  courseOfInterest: { type: String, required: true },
  status: { 
    type: String, 
    enum: ['New', 'Very Important', 'Admission Requested', 'Admitted', 'Rejected'], 
    default: 'New' 
  },
  source: {
    type: String,
    enum: ['Direct', 'Phone', 'Social Media', 'Walk-in', 'Referral', 'Other'],
    default: 'Direct'
  },
  lastFollowUp: { type: Date },
  notes: { type: String },
  instituteId: { type: String, required: true },
  handledBy: { type: String }, // User ID of receptionist
}, { timestamps: true });

export const Lead = mongoose.model('Lead', leadSchema);
