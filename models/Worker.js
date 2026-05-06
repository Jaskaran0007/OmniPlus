import mongoose from 'mongoose';

const WorkerSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Please provide a full name'],
  },
  profession: {
    type: String,
    required: [true, 'Please select a profession'],
  },
  aadhaarNumber: {
    type: String,
    required: [true, 'Please provide a 12-digit Aadhaar number'],
    unique: true,
    match: [/^[0-9]{12}$/, 'Please provide a valid 12-digit Aadhaar number'],
  },
  phone: {
    type: String,
    // Optional initially, can be populated via Firebase Auth later
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.models.Worker || mongoose.model('Worker', WorkerSchema);
