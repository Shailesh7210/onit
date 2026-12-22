import mongoose from 'mongoose';

const providerProfileSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, default: '' },
    name: { type: String, required: true },
    skills: [{ type: String }],
    pinCodes: [{ type: String }],
    rating: { type: Number, default: 5.0 },
    completedJobs: { type: Number, default: 0 },
    availability: { type: String, enum: ['Available', 'Busy', 'Offline'], default: 'Available' },
    kycStatus: { type: String, enum: ['Pending', 'Verified', 'Rejected'], default: 'Pending' },
    kycDocumentName: { type: String, default: '' },
    kycDocumentUrl: { type: String, default: '' },
    earnings: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.ProviderProfile ||
  mongoose.model('ProviderProfile', providerProfileSchema);
