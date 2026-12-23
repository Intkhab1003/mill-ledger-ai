const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Worker name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    photoUrl: {
      type: String,
      default: '', // Kam parhe likhe users ke liye photo se pehchan!
    },
    dailyRate: {
      type: Number,
      required: [true, 'Daily wage rate is required'],
    },
    defaultShift: {
      type: String,
      enum: ['A', 'B', 'C'], // Spinning mill shifts
      default: 'A',
    },
    pinCode: {
      type: String,
      required: true, // Worker ke portal ke liye 4-digit easy PIN
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Worker', workerSchema);