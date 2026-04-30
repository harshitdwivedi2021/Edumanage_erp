import { Request, Response } from 'express';
import { VisitorModel } from '../models/Visitor';
import { NotificationModel } from '../models/Notification';
import { StudentModel } from '../models/Student';

interface AuthRequest extends Request {
  instituteId?: string;
  user?: { id: string; role: string };
}

export async function getVisitors(req: AuthRequest, res: Response) {
  try {
    const { date } = req.query;
    const filter: Record<string, unknown> = { instituteId: req.instituteId };
    if (date) {
      const d = new Date(date as string);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      filter.entryTime = { $gte: d, $lt: next };
    }
    const visitors = await VisitorModel.find(filter).sort({ entryTime: -1 });
    res.json(visitors.map(v => ({ ...v.toObject(), id: v._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch visitors.' });
  }
}

export async function createVisitor(req: AuthRequest, res: Response) {
  try {
    const visitor = new VisitorModel({ ...req.body, instituteId: req.instituteId, entryTime: new Date() });
    await visitor.save();

    // Create Notification Alert
    if (visitor.meetingWith && visitor.meetingWith.userId) {
      const notification = new NotificationModel({
        userId: visitor.meetingWith.userId,
        type: 'visitor_alert',
        message: `Someone is here to meet you — ${visitor.name}${visitor.purpose ? `, Purpose: ${visitor.purpose}` : ''}`,
        instituteId: req.instituteId
      });
      await notification.save();
    }

    res.json({ ...visitor.toObject(), id: visitor._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register visitor.' });
  }
}

export async function checkoutVisitor(req: AuthRequest, res: Response) {
  try {
    const visitor = await VisitorModel.findOneAndUpdate(
      { _id: req.params.id, instituteId: req.instituteId },
      { exitTime: new Date() },
      { new: true }
    );
    if (!visitor) return res.status(404).json({ error: 'Visitor not found.' });
    res.json({ ...visitor.toObject(), id: visitor._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to checkout visitor.' });
  }
}

export async function updateGatePassStatus(req: AuthRequest, res: Response) {
  try {
    const { status } = req.body;
    const updateData: any = { 
      gatePassStatus: status,
      gatePassId: status === 'Issued' ? `GP-${Math.random().toString(36).substring(2, 8).toUpperCase()}` : undefined
    };

    if (status === 'Issued') {
      updateData.issuedBy = req.user?.id;
    }

    const visitor = await VisitorModel.findOneAndUpdate(
      { _id: req.params.id, instituteId: req.instituteId },
      updateData,
      { new: true }
    );
    if (!visitor) return res.status(404).json({ error: 'Visitor not found.' });

    // Generate comprehensive gatePassData for QR code when gate pass is issued
    let gatePassData = null;
    if (status === 'Issued') {
      // Get student information if this is related to a student
      const student = visitor.meetingWith?.userId 
        ? await StudentModel.findOne({ _id: visitor.meetingWith.userId }) 
        : null;
      
      const now = new Date();
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      
      gatePassData = {
        id: visitor.gatePassId,
        studentName: student?.name || visitor.name || 'Unknown',
        guardianName: visitor.name || 'Unknown',
        class: student?.batch || 'N/A',
        rollNo: student?.displayId || (visitor.id ? visitor.id.substring(0, 6) : 'N/A'),
        date: now.toLocaleDateString(),
        time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        day: dayNames[now.getDay()],
        reason: visitor.purpose || 'Official Visit'
      };
    }

    const visitorData = { ...visitor.toObject(), id: visitor._id.toString() };
    if (gatePassData) {
      visitorData.gatePassData = gatePassData;
    }
    
    res.json(visitorData);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update gate pass status.' });
  }
}

export async function deleteVisitor(req: AuthRequest, res: Response) {
  try {
    await VisitorModel.findOneAndDelete({ _id: req.params.id, instituteId: req.instituteId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete visitor.' });
  }
}
