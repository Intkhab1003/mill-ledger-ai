const Advance = require('../models/Advance');
const Attendance = require('../models/Attendance');
const Worker = require('../models/Worker');

// @desc    Add an advance (peshgi) for a worker
// @route   POST /api/advances
const addAdvance = async (req, res) => {
  try {
    const { workerId, amount, date, note } = req.body;

    const workerExists = await Worker.findById(workerId);
    if (!workerExists) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found',
      });
    }

    const advance = await Advance.create({
      worker: workerId,
      amount,
      date,
      note: note || 'Peshgi',
    });

    res.status(201).json({
      success: true,
      message: 'Advance recorded successfully',
      data: advance,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get monthly salary & advance summary for a worker
// @route   GET /api/advances/summary/:workerId?month=2026-12
const getWorkerMonthlySummary = async (req, res) => {
  try {
    const { workerId } = req.params;
    const { month } = req.query; // Format: "YYYY-MM" e.g. "2026-12"

    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found',
      });
    }

    // Regex filter taake us mahine ki saari dates match hon (e.g. ^2026-12)
    const dateFilter = month ? { $regex: `^${month}` } : { $exists: true };

    // 1. Us mahine ki hazri nikalen
    const attendances = await Attendance.find({
      worker: workerId,
      date: dateFilter,
    });

    let presentDays = 0;
    let halfDays = 0;
    let absentDays = 0;

    attendances.forEach((record) => {
      if (record.status === 'present') presentDays += 1;
      else if (record.status === 'half-day') halfDays += 1;
      else if (record.status === 'absent') absentDays += 1;
    });

    // Total payable days (half-day = 0.5)
    const totalPayableDays = presentDays + halfDays * 0.5;
    const totalEarned = totalPayableDays * worker.dailyRate;

    // 2. Us mahine ka advance (peshgi) nikalen
    const advances = await Advance.find({
      worker: workerId,
      date: dateFilter,
    });

    const totalAdvance = advances.reduce((sum, item) => sum + item.amount, 0);
    const netPayableSalary = totalEarned - totalAdvance;

    // Smart Alert agar advance kamai ke 80% se zyada ho jaye
    const isHighAdvance = totalEarned > 0 && totalAdvance >= totalEarned * 0.8;

    res.status(200).json({
      success: true,
      data: {
        workerName: worker.name,
        month: month || 'All Time',
        dailyRate: worker.dailyRate,
        presentDays,
        halfDays,
        absentDays,
        totalPayableDays,
        totalEarned,
        totalAdvance,
        netPayableSalary,
        alert: isHighAdvance
          ? 'Warning: Advance has reached 80% or more of earned wages!'
          : null,
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addAdvance,
  getWorkerMonthlySummary,
};