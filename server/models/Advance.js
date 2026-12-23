const mongoose = require('mongoose');

const advanceSchema = new mongoose.Schema(
  {
    worker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      required: true,
    },
    amount: {
      type: Number,
      required: [true, 'Advance amount is required'],
      min: [1, 'Amount must be greater than 0'],
    },
    date: {
      type: String, // Format: "2026-12-23"
      required: true,
    },
    note: {
      type: String,
      default: 'Peshgi',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Advance', advanceSchema);