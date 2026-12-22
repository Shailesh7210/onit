import mongoose from 'mongoose';

const cmsContentSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    heroHeading: { type: String, required: true },
    qrTitle: { type: String, required: true },
    qrSubtitle: { type: String, required: true },
    aboutSummary: { type: String, required: true },
    termsText: { type: String, required: true },
    privacyText: { type: String, required: true },
    chatbotFaqs: [
      {
        id: String,
        q: String,
        a: String,
      },
    ],
    notificationSettings: {
      whatsapp: { type: Boolean, default: true },
      email: { type: Boolean, default: true },
      sms: { type: Boolean, default: false },
    },
    teamMembers: [
      {
        id: String,
        name: String,
        email: String,
        access: String,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.models.CmsContent || mongoose.model('CmsContent', cmsContentSchema);
