import mongoose from 'mongoose';

const instituteSchema = new mongoose.Schema({
  instituteName: { type: String, required: true },
  instituteCode: { type: String, required: true, unique: true, uppercase: true },
  address: String,
  phone: String,
  email: String,
  logo: String,
  brandColor: { type: String, default: '#3b82f6' },
  tagline: String,
  plan: { type: String, enum: ['starter', 'growth', 'enterprise'], default: 'starter' },
  status: { type: String, enum: ['active', 'suspended', 'inactive'], default: 'active' },
  maxStudents: { type: Number, default: 200 },
  createdAt: { type: Date, default: Date.now },
});

export const InstituteModel = mongoose.model('Institute', instituteSchema);

const subscriptionSchema = new mongoose.Schema({
  instituteId: { type: String, required: true },
  plan: { type: String, enum: ['starter', 'growth', 'enterprise'], required: true },
  price: { type: Number, required: true },
  startDate: { type: Date, default: Date.now },
  endDate: Date,
  status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
  maxStudents: { type: Number, default: 200 },
});

export const SubscriptionModel = mongoose.model('Subscription', subscriptionSchema);
