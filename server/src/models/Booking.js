import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    ticketId: { type: String, required: true, unique: true },
    createdByUserId: { type: String, default: '' },
    customerName: { type: String, required: true },
    customerEmail: { type: String, default: '' },
    mobile: { type: String, required: true },
    pinCode: { type: String, required: true },
    address: { type: String, required: true },
    serviceCategory: { type: String, required: true },
    serviceRequired: { type: String, required: true },
    applianceDetails: { type: String, default: '' },
    brandName: { type: String, default: '' },
    problemDescription: { type: String, default: '' },
    preferredDate: { type: String, required: true },
    preferredTime: { type: String, required: true },
    imageName: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    beforeAfterImage: { type: String, default: '' },
    beforeAfterImageUrl: { type: String, default: '' },
    rejectedTechIds: [{ type: String }],
    status: {
      type: String,
      enum: ['Pending', 'Assigned', 'In Progress', 'Completed', 'Cancelled'],
      default: 'Pending',
    },
    assignedTechId: { type: String, default: '' },
    assignedTechName: { type: String, default: 'Unassigned' },
    amount: { type: Number, default: 0 },
    paymentStatus: { type: String, default: 'Pending' },
    razorpayOrderId: { type: String, default: '' },
    razorpayPaymentId: { type: String, default: '' },
    createdAt: { type: String },
    source: { type: String, enum: ['Customer', 'Client B2B', 'OEM'], default: 'Customer' },
    warrantyType: { type: String, enum: ['Warranty', 'Non-Warranty'], default: 'Non-Warranty' },
    partsUsed: { type: String, default: '' },
    partsCost: { type: Number, default: 0 },
    tatHours: { type: Number, default: 24 },
    completionCode: { type: String, default: '0000' },
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model('Booking', bookingSchema);
