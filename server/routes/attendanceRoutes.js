const express = require('express');
const router = express.Router();
const {
  markAttendance,
  getAttendanceByDate,
} = require('../controllers/attendanceController');

router.route('/').post(markAttendance).get(getAttendanceByDate);

module.exports = router;