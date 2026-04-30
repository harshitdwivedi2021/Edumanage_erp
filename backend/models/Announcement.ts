import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  title: String,
  content: String,
  date: String,
  targetAudience: String,
  batchId: String,
  channels: [String],
  type: String,
  instituteId: String,
});

export const AnnouncementModel = mongoose.model('Announcement', announcementSchema);
