import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: String, default: '' },
    ticketId: { type: String, default: 'GENERAL' },
    raisedBy: { type: String, required: true },
    role: { type: String, default: 'Customer' },
    subject: { type: String, required: true },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
    createdAt: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);
