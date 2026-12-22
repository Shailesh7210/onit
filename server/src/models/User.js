import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['customer', 'client', 'oem', 'provider', 'admin'],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    mobile: { type: String, trim: true, default: '' },
    passwordHash: { type: String, required: true },
    contactPerson: { type: String, default: '' },
    gstin: { type: String, default: '' },
    categories: [{ type: String }],
    addresses: [
      {
        id: String,
        label: String,
        pinCode: String,
        address: String,
      },
    ],
    sites: [
      {
        id: String,
        name: String,
        pinCode: String,
        address: String,
      },
    ],
    rbacPermissions: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.User || mongoose.model('User', userSchema);
