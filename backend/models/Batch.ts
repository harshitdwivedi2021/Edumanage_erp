import mongoose from 'mongoose';

const batchSchema = new mongoose.Schema({
  name: String,
  course: String,
  teacherId: String,
  schedule: String,
  capacity: Number,
  enrolled: Number,
  instituteId: String,
});

export const BatchModel = mongoose.model('Batch', batchSchema);
