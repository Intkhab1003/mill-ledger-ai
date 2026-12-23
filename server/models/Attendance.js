const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      required: true,
    },
    date: {
      type: String, // Format: "2026-12-23" (easy query ke liye)
      required: true,
    },
    shift: {
      type: String,
      enum: ['A', 'B', 'C'],
      required: true,
    },
    status: {
      type: String,
      enum: ['present', 'absent', 'half-day'],
      required: true,
    },
    machineNo: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

// Ek hi din aur ek hi shift me worker ki duplicate hazri rokne ke liye
attendanceSchema.index({ worker: 1, date: 1, shift: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);