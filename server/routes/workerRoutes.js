const express = require('express');
const router = express.Router();
const {
  createWorker,
  getWorkers,
  getWorkerById,
  updateWorker,
  deleteWorker,
} = require('../controllers/workerController');

router.route('/').post(createWorker).get(getWorkers);
router.route('/:id').get(getWorkerById).put(updateWorker).delete(deleteWorker);

module.exports = router;