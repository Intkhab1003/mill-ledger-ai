const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// .env file ki variables load karne ke liye
dotenv.config();

// MongoDB se connect karein
connectDB();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Test / Health Check Route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MillLedger AI Server is running smoothly!',
  });
});
const workerRoutes = require('./routes/workerRoutes');
app.use('/api/workers', workerRoutes);
const attendanceRoutes = require('./routes/attendanceRoutes');
const advanceRoutes = require('./routes/advanceRoutes');

app.use('/api/attendance', attendanceRoutes);
app.use('/api/advances', advanceRoutes);
const aiRoutes = require('./routes/aiRoutes');
app.use('/api/ai', aiRoutes);
// 404 Handler (agar koi galat URL hit kare)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

const PORT = process.env.PORT || 5000;
module.exports = app;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});