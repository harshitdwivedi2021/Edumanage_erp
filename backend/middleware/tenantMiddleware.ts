import { Request, Response, NextFunction } from 'express';
import { InstituteModel } from '../models/Institute';

export interface TenantRequest extends Request {
  instituteId?: string;
  user?: { id: string; role: string; email: string; instituteId?: string };
}

/**
 * Extracts InstituteId from the authenticated user's JWT payload.
 * Super admins bypass tenant filtering.
 */
export function tenantMiddleware(req: TenantRequest, res: Response, next: NextFunction) {
  if (req.method === 'OPTIONS') {
    return next();
  }

  if (req.user?.role === 'superadmin') {
    // Super admin can optionally filter by instituteId via query param
    req.instituteId = (req.query.instituteId as string) || undefined;
    return next();
  }

  const instituteId = req.user?.instituteId;
  if (!instituteId) {
    return res.status(403).json({ error: 'No institute context. Access denied.' });
  }

  req.instituteId = instituteId;
  next();
}

/**
 * Verifies an institute code exists and is active, used during login flow.
 */
export async function verifyInstituteCode(instituteCode: string) {
  const institute = await InstituteModel.findOne({
    instituteCode: instituteCode.toUpperCase(),
    status: 'active',
  });
  return institute;
}
