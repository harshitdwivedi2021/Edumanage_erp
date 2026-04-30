import mongoose from 'mongoose';

const studyMaterialSchema = new mongoose.Schema({
  title: String,
  description: String,
  type: String,
  url: String,
  batchId: String,
  teacherId: String,
  dateAdded: String,
  dueDate: String,
  instituteId: String,
});

export const StudyMaterialModel = mongoose.model('StudyMaterial', studyMaterialSchema);
