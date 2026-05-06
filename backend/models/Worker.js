const mongoose = require('mongoose');

const WorkerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  profession: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  experience: {
    type: Number,
    required: true,
  },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  }
});

// Name matches what the frontend Next.js app registered 'Worker'
module.exports = mongoose.models.Worker || mongoose.model('Worker', WorkerSchema);
