import { Response } from 'express';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/User';
import { InstituteModel } from '../models/Institute';
import { StudentModel } from '../models/Student';
import { TeacherModel } from '../models/Teacher';
import { AuthRequest } from '../middleware/authMiddleware';
import { generateAdminUserTempPassword, generateSuperAdminTempPassword } from '../utils/passwordGen';

// Super Admin creates Admin account
export async function createAdmin(req: AuthRequest, res: Response) {
  try {
    if (req.user?.role !== 'superadmin') {
      return res.status(403).json({ error: 'Only Super Admin can create admin accounts.' });
    }

    const { name, email, phone, instituteCode, password } = req.body;
    if (!name || !email || !instituteCode) {
      return res.status(400).json({ error: 'Name, email, and institute code are required.' });
    }

    const institute = await InstituteModel.findOne({ instituteCode: instituteCode.toUpperCase() });
    if (!institute) return res.status(404).json({ error: 'Institute not found.' });

    const existing = await UserModel.findOne({ email, instituteId: institute.instituteCode });
    if (existing) return res.status(400).json({ error: 'User with this email already exists in this institute.' });

    const plainPassword = password || generateSuperAdminTempPassword();
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    // Generate ADM-XXXX ID
    const displayId = `ADM-${Math.floor(1000 + Math.random() * 9000)}`;

    const user = new UserModel({
      name, email, password: hashedPassword,
      role: 'admin', phone,
      instituteId: institute.instituteCode,
      createdBy: req.user.id,
      displayId,
      mustChangePassword: true,
    });
    await user.save();

    res.json({
      message: 'Admin account created successfully.',
      user: { id: user._id.toString(), name, email, role: 'admin', instituteId: institute.instituteCode, instituteName: institute.instituteName },
      generatedPassword: plainPassword,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create admin account.' });
  }
}

// Admin creates Teacher/Student/Parent/Receptionist
export async function createUser(req: AuthRequest, res: Response) {
  try {
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Only Admin can create user accounts.' });
    }

    const { name, email, phone, role, subject, batchIds, parentOf, password } = req.body;
    const instituteId = req.user.instituteId;

    if (!name || !email || !role) {
      return res.status(400).json({ error: 'Name, email, and role are required.' });
    }

    const allowedRoles = ['teacher', 'student', 'parent', 'receptionist'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ error: `Invalid role. Allowed: ${allowedRoles.join(', ')}` });
    }

    const existing = await UserModel.findOne({ email, instituteId });
    if (existing) return res.status(400).json({ error: 'User with this email already exists in this institute.' });

    const plainPassword = password || generateAdminUserTempPassword(name);
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    let prefix = 'USR';
    if (role === 'teacher') prefix = 'TEA';
    else if (role === 'student') prefix = 'STD';
    else if (role === 'receptionist') prefix = 'REC';
    else if (role === 'parent') prefix = 'PAR';

    const displayId = `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;

    const userData: any = {
      name, email, password: hashedPassword,
      role, phone, instituteId,
      createdBy: req.user.id,
      displayId,
      mustChangePassword: true,
    };

    if (role === 'teacher') {
      const teacher = new TeacherModel({
        name, email, phone, subject: subject || 'General', status: 'active', instituteId,
        displayId: userData.displayId
      });
      await teacher.save();
      userData.teacherId = teacher._id.toString();
    }

    if (role === 'student') {
      const student = new StudentModel({
        name, email, phone, status: 'active', instituteId,
        enrollmentDate: new Date().toISOString().split('T')[0],
        batchIds: batchIds || [],
        displayId: userData.displayId
      });
      await student.save();
      userData.studentId = student._id.toString();
      if (batchIds) userData.batchIds = batchIds;
    }

    if (role === 'parent') {
      userData.parentOf = parentOf || [];
    }

    const user = new UserModel(userData);
    await user.save();

    res.json({
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      user: {
        id: user._id.toString(), name, email, role,
        instituteId, teacherId: userData.teacherId, studentId: userData.studentId,
      },
      generatedPassword: plainPassword,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create user account.' });
  }
}

export async function listUsers(req: AuthRequest, res: Response) {
  try {
    const { role: filterRole } = req.query;
    const query: any = { instituteId: req.user?.instituteId };
    if (filterRole) query.role = filterRole;

    const users = await UserModel.find(query).select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Failed to list users.' });
  }
}

export async function resetPassword(req: AuthRequest, res: Response) {
  try {
    const { userId } = req.params;
    const user = await UserModel.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (req.user?.role === 'superadmin' || 
        (req.user?.role === 'admin' && user.instituteId === req.user.instituteId)) {
    const plainPassword = generateAdminUserTempPassword(user.name);
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(plainPassword, salt);
      user.password = hashedPassword;
      await user.save();
      return res.json({ message: 'Password reset successfully.', generatedPassword: plainPassword });
    }

    return res.status(403).json({ error: 'Not authorized to reset this password.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset password.' });
  }
}
