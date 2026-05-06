require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import Routes
const workerRoutes = require('./routes/workerRoutes');

const app = express();

// Middleware
// Enable CORS middleware so frontend (localhost:3000) can access backend
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000']
}));
app.use(express.json());

// Main Route
// GET /workers
app.use('/workers', workerRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('OmniPlus Backend API is running on Port 5000');
});

// Database & Server Setup
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ CRITICAL ERROR: POST 5000 missing MONGODB_URI in .env file.");
  process.exit(1);
}

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log("✅ Successfully connected to MongoDB Atlas");
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err.message);
  });
