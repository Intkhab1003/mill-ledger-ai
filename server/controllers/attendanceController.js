const Attendance = require('../models/Attendance');
const Worker = require('../models/Worker');

// @desc    Mark or update worker attendance (present / absent / half-day)
// @route   POST /api/attendance
const markAttendance = async (req, res) => {
  try {
    const { workerId, date, shift, status, machineNo } = req.body;

    // Check karein ke worker database me mojood hai ya nahi
    const workerExists = await Worker.findById(workerId);
    if (!workerExists) {
      return res.status(404).json({
        success: false,
        message: 'Worker not found',
      });
    }

    // Agar us date + shift ki hazri pehle se hai to update karo, warna nayi banao
    const attendance = await Attendance.findOneAndUpdate(
      { worker: workerId, date, shift },
      { status, machineNo: machineNo || '' },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: `Attendance marked as ${status}`,
      data: attendance,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get attendance by date (e.g. /api/attendance?date=2026-12-23)
// @route   GET /api/attendance
const getAttendanceByDate = async (req, res) => {
  try {
    const { date, shift } = req.query;
    const filter = {};

    if (date) filter.date = date;
    if (shift) filter.shift = shift;

    const records = await Attendance.find(filter)
      .populate('worker', 'name phone photoUrl dailyRate defaultShift')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  markAttendance,
  getAttendanceByDate,
};