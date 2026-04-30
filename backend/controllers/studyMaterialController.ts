import { Response } from 'express';
import { StudyMaterialModel } from '../models/StudyMaterial';
import { TenantRequest } from '../middleware/tenantMiddleware';

export async function getStudyMaterials(req: TenantRequest, res: Response) {
  try {
    const filter: Record<string, unknown> = {};
    if (req.instituteId) filter.instituteId = req.instituteId;
    const materials = await StudyMaterialModel.find(filter).sort({ dateAdded: -1 });
    res.json(materials.map(m => ({ ...m.toObject(), id: m._id.toString() })));
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch study materials' });
  }
}

export async function createStudyMaterial(req: TenantRequest, res: Response) {
  try {
    const material = new StudyMaterialModel({ ...req.body, instituteId: req.instituteId });
    await material.save();
    res.json({ ...material.toObject(), id: material._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create study material' });
  }
}

export async function updateStudyMaterial(req: TenantRequest, res: Response) {
  try {
    const material = await StudyMaterialModel.findOneAndUpdate(
      { _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) },
      req.body, { new: true }
    );
    if (!material) return res.status(404).json({ error: 'Study material not found' });
    res.json({ ...material.toObject(), id: material._id.toString() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update study material' });
  }
}

export async function deleteStudyMaterial(req: TenantRequest, res: Response) {
  try {
    await StudyMaterialModel.findOneAndDelete({ _id: req.params.id, ...(req.instituteId ? { instituteId: req.instituteId } : {}) });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete study material' });
  }
}
