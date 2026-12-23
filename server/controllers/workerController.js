const Worker = require('../models/Worker');

// @desc    Add a new worker
// @route   POST /api/workers
const createWorker = async (req, res) => {
  try {
    const { name, phone, photoUrl, dailyRate, defaultShift, pinCode } = req.body;

    const worker = await Worker.create({
      name,
      phone,
      photoUrl,
      dailyRate,
      defaultShift,
      pinCode,
    });

    res.status(201).json({
      success: true,
      message: 'Worker added successfully',
      data: worker,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get all active workers
// @route   GET /api/workers
const getWorkers = async (req, res) => {
  try {
    const workers = await Worker.find({ isActive: true }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: workers.length,
      data: workers,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Get single worker by ID
// @route   GET /api/workers/:id
const getWorkerById = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);

    if (!worker) {
      return res.status(404).json({ success: false, message: 'Worker not found' });
    }

    res.status(200).json({ success: true, data: worker });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Invalid Worker ID' });
  }
};

// @desc    Update worker details
// @route   PUT /api/workers/:id
const updateWorker = async (req, res) => {
  try {
    const worker = await Worker.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!worker) {
      return res.status(404).json({ success: false, message: 'Worker not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Worker updated successfully',
      data: worker,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Soft delete a worker (hide instead of permanently deleting history)
// @route   DELETE /api/workers/:id
const deleteWorker = async (req, res) => {
  try {
    const worker = await Worker.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!worker) {
      return res.status(404).json({ success: false, message: 'Worker not found' });
    }

    res.status(200).json({
      success: true,
      message: 'Worker removed from active list',
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createWorker,
  getWorkers,
  getWorkerById,
  updateWorker,
  deleteWorker,
};