import { Request, Response } from 'express';
import { FeeRecordModel, PaymentModel } from '../models/Payment';
import { getRazorpay, verifyRazorpaySignature } from '../utils/razorpay';

interface TenantRequest extends Request {
  instituteId?: string;
}

export async function getFees(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const fees = await FeeRecordModel.find(filter);
    res.json(fees.map(f => ({ ...f.toObject(), id: f._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch fees' });
  }
}

export async function createFee(req: TenantRequest, res: Response) {
  try {
    const fee = new FeeRecordModel({ ...req.body, instituteId: req.instituteId });
    await fee.save();
    res.json({ ...fee.toObject(), id: fee._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create fee' });
  }
}

export async function updateFee(req: TenantRequest, res: Response) {
  try {
    const fee = await FeeRecordModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!fee) return res.status(404).json({ error: 'Fee not found' });
    res.json({ ...fee.toObject(), id: fee._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update fee' });
  }
}

export async function deleteFee(req: TenantRequest, res: Response) {
  try {
    await FeeRecordModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete fee' });
  }
}

// Razorpay: Create payment order
export async function createPaymentOrder(req: Request, res: Response) {
  try {
    const razorpay = getRazorpay();
    if (!razorpay) {
      return res.status(503).json({ error: 'Razorpay not configured. Set RAZORPAY_KEY and RAZORPAY_SECRET.' });
    }

    const { amount, feeRecordId, studentId } = req.body;
    const options = {
      amount: amount * 100, // Razorpay expects paise
      currency: 'INR',
      receipt: `fee_${feeRecordId}`
    };

    const order = await razorpay.orders.create(options);

    // Save payment record
    const payment = new PaymentModel({
      studentId,
      feeRecordId,
      amount,
      razorpayOrderId: order.id,
      status: 'created'
    });
    await payment.save();

    res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      key: process.env.RAZORPAY_KEY
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create payment order' });
  }
}

// Razorpay: Verify payment
export async function verifyPayment(req: Request, res: Response) {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, feeRecordId } = req.body;

    const isValid = verifyRazorpaySignature(razorpayOrderId, razorpayPaymentId, razorpaySignature);
    if (!isValid) {
      return res.status(400).json({ error: 'Invalid payment signature.' });
    }

    // Update payment record
    await PaymentModel.findOneAndUpdate(
      { razorpayOrderId },
      { razorpayPaymentId, razorpaySignature, status: 'paid' }
    );

    // Update fee record
    await FeeRecordModel.findByIdAndUpdate(feeRecordId, {
      status: 'paid',
      paymentDate: new Date().toISOString().split('T')[0],
      razorpayOrderId,
      razorpayPaymentId
    });

    res.json({ success: true, message: 'Payment verified successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Payment verification failed.' });
  }
}
// Manual Payment: Record payment (Cash, UPI, etc.)
export async function recordPayment(req: TenantRequest, res: Response) {
  try {
    const { feeRecordId, studentId, amount, mode, referenceNo } = req.body;
    
    // Create payment record
    const payment = new PaymentModel({
      studentId,
      feeRecordId,
      amount,
      mode,
      referenceNo,
      status: 'paid',
      instituteId: req.instituteId
    });
    await payment.save();

    // Update fee record
    await FeeRecordModel.findByIdAndUpdate(feeRecordId, {
      status: 'paid',
      paymentDate: new Date().toISOString().split('T')[0]
    });

    res.json({ success: true, message: 'Payment recorded successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record payment.' });
  }
}
