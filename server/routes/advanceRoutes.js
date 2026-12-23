const express = require('express');
const router = express.Router();
const {
  addAdvance,
  getWorkerMonthlySummary,
} = require('../controllers/advanceController');

router.post('/', addAdvance);
router.get('/summary/:workerId', getWorkerMonthlySummary);

module.exports = router;