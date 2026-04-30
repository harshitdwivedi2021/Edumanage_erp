import mongoose from 'mongoose';

const feeRecordSchema = new mongoose.Schema({
  studentId: String,
  title: String,
  amount: Number,
  dueDate: String,
  status: String,
  paymentDate: String,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  instituteId: String,
});

export const FeeRecordModel = mongoose.model('FeeRecord', feeRecordSchema);

const paymentSchema = new mongoose.Schema({
  studentId: String,
  feeRecordId: String,
  amount: Number,
  razorpayOrderId: String,
  razorpayPaymentId: String,
  razorpaySignature: String,
  status: { type: String, enum: ['created', 'paid', 'failed'], default: 'created' },
  mode: { type: String, enum: ['Cash', 'UPI', 'Bank Transfer', 'Cheque', 'Razorpay'], default: 'Razorpay' },
  referenceNo: String,
  date: { type: Date, default: Date.now },
  instituteId: String,
});

export const PaymentModel = mongoose.model('Payment', paymentSchema);
