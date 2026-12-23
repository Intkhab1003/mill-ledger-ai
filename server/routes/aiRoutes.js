const express = require('express');
const multer = require('multer');
const router = express.Router();
const {
  parseVoiceCommand,
  scanRegisterImage,
} = require('../controllers/aiController');

// Image ko disk par save kiye bina memory me rakhne ke liye (max 5MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.post('/parse-voice', parseVoiceCommand);
router.post('/scan-register', upload.single('image'), scanRegisterImage);

module.exports = router;