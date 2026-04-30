import { Request, Response } from 'express';
import { InstituteModel } from '../models/Institute';

interface AuthRequest extends Request {
  instituteId?: string;
  user?: { id: string; role: string };
}

export async function getMyInstitute(req: AuthRequest, res: Response) {
  try {
    if (!req.instituteId) {
      if (req.user?.role === 'superadmin') {
         return res.status(400).json({ error: 'Please specify an instituteId query parameter to view settings as SuperAdmin.' });
      }
      return res.status(403).json({ error: 'No institute context.' });
    }

    const institute = await InstituteModel.findOne({ instituteCode: req.instituteId });
    if (!institute) return res.status(404).json({ error: 'Institute not found' });
    res.json(institute);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch institute settings' });
  }
}

export async function updateMyInstitute(req: AuthRequest, res: Response) {
  try {
    const institute = await InstituteModel.findOneAndUpdate(
      { instituteCode: req.instituteId },
      { $set: req.body },
      { new: true }
    );
    if (!institute) return res.status(404).json({ error: 'Institute not found' });
    res.json(institute);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update institute settings' });
  }
}
