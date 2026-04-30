import { Request, Response } from 'express';
import { InstituteModel, SubscriptionModel } from '../models/Institute';
import { UserModel } from '../models/User';
import { StudentModel } from '../models/Student';
import { TeacherModel } from '../models/Teacher';
import { FeeRecordModel } from '../models/Payment';

// ─── Institute CRUD (Super Admin) ─────────────────────────────────
export async function getInstitutes(_req: Request, res: Response) {
  try {
    const Institutes = await InstituteModel.find().sort({ createdAt: -1 });
    // Enrich with counts
    const enriched = await Promise.all(
      Institutes.map(async (s) => {
        const studentCount = await StudentModel.countDocuments({ instituteId: s.instituteCode });
        const teacherCount = await TeacherModel.countDocuments({ instituteId: s.instituteCode });
        const userCount = await UserModel.countDocuments({ instituteId: s.instituteCode });
        return {
          ...s.toObject(),
          id: s._id.toString(),
          studentCount,
          teacherCount,
          userCount,
        };
      })
    );
    res.json(enriched);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch Institutes.' });
  }
}

export async function createInstitute(req: Request, res: Response) {
  try {
    const { instituteName, instituteCode, address, phone, email, plan } = req.body;
    if (!instituteName || !instituteCode) {
      return res.status(400).json({ error: 'instituteName and instituteCode are required.' });
    }

    const existing = await InstituteModel.findOne({ instituteCode: instituteCode.toUpperCase() });
    if (existing) return res.status(400).json({ error: 'Institute code already exists.' });

    const planLimits: Record<string, number> = { starter: 200, growth: 1000, enterprise: 99999 };
    const planPrices: Record<string, number> = { starter: 999, growth: 2999, enterprise: 9999 };
    const selectedPlan = plan || 'starter';

    const Institute = new InstituteModel({
      instituteName,
      instituteCode: instituteCode.toUpperCase(),
      address, phone, email,
      plan: selectedPlan,
      maxStudents: planLimits[selectedPlan] || 200,
      status: 'active',
    });
    await Institute.save();

    // Create subscription
    const sub = new SubscriptionModel({
      instituteId: Institute.instituteCode,
      plan: selectedPlan,
      price: planPrices[selectedPlan] || 999,
      maxStudents: planLimits[selectedPlan] || 200,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      status: 'active',
    });
    await sub.save();

    res.json({ ...Institute.toObject(), id: Institute._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create Institute.' });
  }
}

export async function updateInstitute(req: Request, res: Response) {
  try {
    const Institute = await InstituteModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!Institute) return res.status(404).json({ error: 'Institute not found.' });
    res.json({ ...Institute.toObject(), id: Institute._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update Institute.' });
  }
}

export async function deleteInstitute(req: Request, res: Response) {
  try {
    await InstituteModel.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete Institute.' });
  }
}

// ─── Platform Analytics (Super Admin) ──────────────────────────
export async function platformAnalytics(_req: Request, res: Response) {
  try {
    const totalInstitutes = await InstituteModel.countDocuments();
    const activeInstitutes = await InstituteModel.countDocuments({ status: 'active' });
    const totalStudents = await StudentModel.countDocuments();
    const totalTeachers = await TeacherModel.countDocuments();
    const totalUsers = await UserModel.countDocuments({ role: { $ne: 'superadmin' } });

    // Revenue from subscriptions
    const subs = await SubscriptionModel.find({ status: 'active' });
    const monthlyRevenue = subs.reduce((s, sub) => s + (sub.price || 0), 0);

    // Fee collection across all Institutes
    const paidFees = await FeeRecordModel.find({ status: 'paid' });
    const totalFeeCollection = paidFees.reduce((s, f) => s + (f.amount || 0), 0);

    // Institutes by plan
    const starterCount = await InstituteModel.countDocuments({ plan: 'starter' });
    const growthCount = await InstituteModel.countDocuments({ plan: 'growth' });
    const enterpriseCount = await InstituteModel.countDocuments({ plan: 'enterprise' });

    // Recent Institutes
    const recentInstitutes = await InstituteModel.find().sort({ createdAt: -1 }).limit(5);

    res.json({
      totalInstitutes,
      activeInstitutes,
      totalStudents,
      totalTeachers,
      totalUsers,
      monthlyRevenue,
      totalFeeCollection,
      planDistribution: { starter: starterCount, growth: growthCount, enterprise: enterpriseCount },
      recentInstitutes: recentInstitutes.map(i => ({ ...i.toObject(), id: i._id.toString() })),
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analytics.' });
  }
}

// ─── Subscription Management ───────────────────────────────────
export async function getSubscriptions(_req: Request, res: Response) {
  try {
    const subs = await SubscriptionModel.find().sort({ startDate: -1 });
    res.json(subs.map(s => ({ ...s.toObject(), id: s._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch subscriptions.' });
  }
}

export async function updateSubscription(req: Request, res: Response) {
  try {
    const sub = await SubscriptionModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sub) return res.status(404).json({ error: 'Subscription not found.' });

    // Also update Institute plan
    if (req.body.plan) {
      const planLimits: Record<string, number> = { starter: 200, growth: 1000, enterprise: 99999 };
      await InstituteModel.findOneAndUpdate(
        { instituteCode: sub.instituteId },
        { plan: req.body.plan, maxStudents: planLimits[req.body.plan] || 200 }
      );
    }

    res.json({ ...sub.toObject(), id: sub._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update subscription.' });
  }
}

// ─── Users Overview (Super Admin) ──────────────────────────────
export async function getAllUsers(_req: Request, res: Response) {
  try {
    const users = await UserModel.find({ role: { $ne: 'superadmin' } })
      .select('-password')
      .sort({ createdAt: -1 });
    res.json(users.map(u => ({ ...u.toObject(), id: u._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
}
