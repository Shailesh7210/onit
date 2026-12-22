import mongoose from 'mongoose';

const vlogSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, default: '' },
    youtubeUrl: { type: String, required: true },
    thumbnailLabel: { type: String, default: 'ONIT Video' },
    publishedAt: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Vlog || mongoose.model('Vlog', vlogSchema);
