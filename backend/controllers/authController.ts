import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { UserModel } from '../models/User';
import { InstituteModel } from '../models/Institute';
import { generateToken, AuthRequest } from '../middleware/authMiddleware';

// Verify institute code exists and is active
export async function verifyInstitute(req: Request, res: Response) {
  try {
    const { instituteCode } = req.body;
    if (!instituteCode) return res.status(400).json({ error: 'Institute code is required.' });

    const institute = await InstituteModel.findOne({ instituteCode: instituteCode.toUpperCase(), status: 'active' });
    if (!institute) return res.status(404).json({ error: 'Invalid or inactive institute code.' });

    res.json({
      instituteCode: institute.instituteCode,
      instituteName: institute.instituteName,
      logo: institute.logo || null,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to verify institute.' });
  }
}

// Keep backward compat alias for routes
export async function verifySchool(req: Request, res: Response) {
  return verifyInstitute(req, res);
}

// Super admin self-registration (requires secret key)
export async function registerSuperAdmin(req: Request, res: Response) {
  try {
    const { name, email, password, superSecret } = req.body;

    if (superSecret !== (process.env.SUPER_ADMIN_SECRET || 'edumanage-super-secret')) {
      return res.status(403).json({ error: 'Invalid super admin secret.' });
    }
    const existing = await UserModel.findOne({ email, role: 'superadmin' });
    if (existing) return res.status(400).json({ error: 'Super admin with this email already exists.' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const user = new UserModel({ name, email, password: hashedPassword, role: 'superadmin' });
    await user.save();

    const token = generateToken({ id: user._id.toString(), role: user.role, email: user.email });
    return res.json({ token, user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed.' });
  }
}

// Login — no self-registration for regular users
export async function login(req: Request, res: Response) {
  try {
    const { email, password, instituteCode } = req.body;
    const code = instituteCode;

    // Super admin login (no institute code)
    if (!code) {
      const user = await UserModel.findOne({ email, role: 'superadmin' });
      if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(400).json({ error: 'Invalid email or password.' });

      const token = generateToken({ id: user._id.toString(), role: user.role, email: user.email });
      return res.json({ token, user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role } });
    }

    // Institute-level login
    const institute = await InstituteModel.findOne({ instituteCode: code.toUpperCase(), status: 'active' });
    if (!institute) return res.status(404).json({ error: 'Invalid or inactive institute code.' });

    const user = await UserModel.findOne({ email, instituteId: institute.instituteCode });
    if (!user) return res.status(400).json({ error: 'Invalid email or password.' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: 'Invalid email or password.' });

    const token = generateToken({
      id: user._id.toString(), role: user.role,
      email: user.email, instituteId: institute.instituteCode,
      teacherId: user.teacherId, studentId: user.studentId,
    });

    res.json({
      token,
      user: {
        id: user._id.toString(), name: user.name, email: user.email,
        role: user.role, instituteId: institute.instituteCode, instituteName: institute.instituteName,
        teacherId: user.teacherId, studentId: user.studentId,
        mustChangePassword: user.mustChangePassword,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed.' });
  }
}

// Keep backward compat register that blocks
export async function register(req: Request, res: Response) {
  // Only allow superadmin registration
  if (req.body.role === 'superadmin') {
    return registerSuperAdmin(req, res);
  }
  return res.status(403).json({ error: 'Self-registration is not allowed. Please contact your institute admin.' });
}

export async function getProfile(req: AuthRequest, res: Response) {
  try {
    const user = await UserModel.findById(req.user?.id).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found.' });

    let instituteName: string | undefined;
    if (user.instituteId) {
      const institute = await InstituteModel.findOne({ instituteCode: user.instituteId });
      instituteName = institute?.instituteName;
    }

    res.json({
      id: user._id.toString(), name: user.name, email: user.email,
      role: user.role, phone: user.phone, instituteId: user.instituteId, instituteName,
      teacherId: user.teacherId, studentId: user.studentId,
      mustChangePassword: user.mustChangePassword,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch profile.' });
  }
}

export async function resetPassword(req: AuthRequest, res: Response) {
  try {
    const { newPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await UserModel.findByIdAndUpdate(req.user?.id, {
      password: hashedPassword,
      mustChangePassword: false
    });

    res.json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to reset password.' });
  }
}
