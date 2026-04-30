import { Request, Response } from 'express';
import { StudentModel } from '../models/Student';
import { FeeRecordModel } from '../models/Payment';
import { sendWhatsApp, formatFeeReminder } from '../utils/whatsapp';

export async function sendWhatsAppMessage(req: Request, res: Response) {
  try {
    const { phone, message } = req.body;
    const sent = await sendWhatsApp(phone, message);
    if (sent) {
      res.json({ success: true, message: 'WhatsApp message sent.' });
    } else {
      res.status(503).json({ error: 'WhatsApp API not configured or failed.' });
    }
  } catch (err) {
    res.status(500).json({ error: 'Failed to send WhatsApp notification.' });
  }
}

export async function sendFeeReminder(req: Request, res: Response) {
  try {
    const { studentId } = req.body;
    const student = await StudentModel.findById(studentId);
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const pendingFees = await FeeRecordModel.find({ studentId, status: { $in: ['pending', 'overdue'] } });
    if (pendingFees.length === 0) return res.json({ message: 'No pending fees.' });

    for (const fee of pendingFees) {
      const message = formatFeeReminder(student.name || '', fee.title || '', fee.amount || 0, fee.dueDate || '');
      await sendWhatsApp(student.phone || '', message);
    }
    res.json({ success: true, message: `Sent ${pendingFees.length} fee reminders.` });
  } catch (err) {
    res.status(500).json({ error: 'Failed to send fee reminders.' });
  }
}
