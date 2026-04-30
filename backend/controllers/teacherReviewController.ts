import { Response } from 'express';
import { TeacherReviewModel } from '../models/TeacherReview';
import { TenantRequest } from '../middleware/tenantMiddleware';

const ABUSE_WORDS = ['stupid', 'idiot', 'dumb', 'hate', 'terrible', 'awful', 'trash', 'bad', 'worst', 'useless'];

export async function submitReview(req: TenantRequest, res: Response) {
  try {
    const { teacherId, rating, feedback } = req.body;
    const studentId = req.user?.studentId || req.user?.id;
    const studentName = req.user?.name || 'Anonymous Student';

    if (!teacherId || !rating || !feedback) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Abuse Blocklist Check
    const lowerFeedback = feedback.toLowerCase();
    const isAbusive = ABUSE_WORDS.some(word => lowerFeedback.includes(word));

    if (isAbusive) {
      return res.status(400).json({ error: 'Your review contains inappropriate language. Please maintain a professional tone.' });
    }

    const review = new TeacherReviewModel({
      teacherId,
      studentId,
      studentName,
      rating,
      feedback,
      date: new Date().toISOString(),
      instituteId: req.instituteId,
      status: 'approved' // Automatically approving for now to match CMS flow, can be set to 'pending' for moderation
    });

    await review.save();
    res.json({ ...review.toObject(), id: review._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit review' });
  }
}

export async function getTeacherReviews(req: TenantRequest, res: Response) {
  try {
    const { teacherId } = req.params;
    const filter: any = { instituteId: req.instituteId };
    if (teacherId) filter.teacherId = teacherId;

    const reviews = await TeacherReviewModel.find(filter).sort({ createdAt: -1 });
    res.json(reviews.map(r => ({ ...r.toObject(), id: r._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
}

export async function deleteReview(req: TenantRequest, res: Response) {
  try {
    await TeacherReviewModel.findOneAndDelete({ _id: req.params.id, instituteId: req.instituteId });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete review' });
  }
}
