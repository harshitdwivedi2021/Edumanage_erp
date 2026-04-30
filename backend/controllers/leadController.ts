import { Response } from 'express';
import { AuthRequest } from '../middleware/authMiddleware';
import { Lead } from '../models/Lead';
import { UserModel } from '../models/User';
import { StudentModel } from '../models/Student';
import bcrypt from 'bcryptjs';
import { generateAdminUserTempPassword } from '../utils/passwordGen';

export async function createLead(req: AuthRequest, res: Response) {
  try {
    const { name, phone, email, courseOfInterest, status, notes, source } = req.body;
    const instId = (req as any).instituteId || req.user?.instituteId;
    
    if (!name || !phone || !courseOfInterest) {
      return res.status(400).json({ error: 'Name, phone, and courseOfInterest are required.' });
    }

    // Duplicate Check
    const existingLead = await Lead.findOne({ phone, instituteId: instId });
    if (existingLead) {
      return res.status(400).json({ error: 'A lead with this phone number already exists in your institute.' });
    }

    const lead = new Lead({
      name, phone, email, courseOfInterest, 
      status: status || 'New', 
      source: source || 'Direct',
      notes,
      instituteId: instId,
      handledBy: req.user?.id
    });
    
    await lead.save();
    return res.status(201).json({ 
      message: 'Lead created successfully', 
      lead: { ...lead.toObject(), id: lead._id.toString() } 
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to create lead' });
  }
}

export async function getLeads(req: AuthRequest, res: Response) {
  try {
    const instId = (req as any).instituteId || req.user?.instituteId;
    const leads = await Lead.find({ instituteId: instId }).sort({ createdAt: -1 });
    return res.json(leads.map(l => ({ ...l.toObject(), id: l._id.toString() })));
  } catch (error) {
    return res.status(500).json({ error: 'Failed to retrieve leads' });
  }
}

export async function updateLeadStatus(req: AuthRequest, res: Response) {
  try {
    const { leadId } = req.params;
    const { status } = req.body;
    const instId = (req as any).instituteId || req.user?.instituteId;
    
    const validStatuses = ['New', 'Very Important', 'Admission Requested', 'Admitted', 'Rejected'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid lead status' });
    }

    const lead = await Lead.findOneAndUpdate(
      { _id: leadId, instituteId: instId },
      { status },
      { new: true }
    );

    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    return res.json({ 
      message: `Lead updated to ${status}`, 
      lead: { ...lead.toObject(), id: lead._id.toString() } 
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to update lead status' });
  }
}

export async function approveLead(req: AuthRequest, res: Response) {
  try {
    const { leadId } = req.params;
    if (req.user?.role !== 'admin') return res.status(403).json({ error: 'Only Admin can approve admissions.' });

    const lead: any = await Lead.findOne({ _id: leadId, instituteId: req.user.instituteId });
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    if (lead.status === 'Admitted') return res.status(400).json({ error: 'Lead is already admitted.' });

    // Status is 'Admission Requested' or similar
    lead.status = 'Admitted';
    await lead.save();

    // The actual user creation is usually handled via the createUser logic, 
    // but here we automate it. We'll return the lead data so the frontend can pre-fill 
    // or we can call the service logic here.
    // For simplicity, we'll mark it as admitted and let the Admin finalize the student creation 
    // if requested, OR we auto-create a student profile.
    
    // v3 plan says: "Approve -> auto-creates Student record, lead status -> 'Admitted'"
    // 1. Create Student record
    const student = new StudentModel({
      name: lead.name,
      email: lead.email || `${lead.phone}@institute.com`, // fallback if email is missing
      phone: lead.phone,
      instituteId: req.user.instituteId,
      enrollmentDate: new Date().toISOString().split('T')[0],
      status: 'active'
    });
    await student.save();

    // 2. Create User record
    const plainPassword = generateAdminUserTempPassword(lead.name);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    const user = new UserModel({
      name: lead.name,
      email: student.email,
      password: hashedPassword,
      role: 'student',
      phone: lead.phone,
      instituteId: req.user.instituteId,
      studentId: student._id.toString(),
      createdBy: req.user.id,
      mustChangePassword: true
    });
    await user.save();
    
    return res.json({ 
      message: 'Lead approved and Student account created.', 
      lead,
      generatedPassword: plainPassword // Shown once to admin
    });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to approve lead' });
  }
}

export async function deleteLead(req: AuthRequest, res: Response) {
  try {
    const { leadId } = req.params;
    const instId = (req as any).instituteId || req.user?.instituteId;
    
    const lead = await Lead.findOneAndDelete({ _id: leadId, instituteId: instId });
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    
    return res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    return res.status(500).json({ error: 'Failed to delete lead' });
  }
}
