import mongoose from 'mongoose';

const serviceCategorySchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true, unique: true },
    icon: { type: String, default: 'Wrench' },
    requiresAppliance: { type: Boolean, default: false },
    requiresBrand: { type: Boolean, default: false },
    applianceLabel: { type: String, default: '' },
    basePrice: { type: Number, default: 249 },
    subServices: [{ type: String }],
    brands: [{ type: String }],
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.ServiceCategory ||
  mongoose.model('ServiceCategory', serviceCategorySchema);
