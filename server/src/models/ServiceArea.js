import mongoose from 'mongoose';

const serviceAreaSchema = new mongoose.Schema(
  {
    pinCode: { type: String, required: true, unique: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.models.ServiceArea ||
  mongoose.model('ServiceArea', serviceAreaSchema);
