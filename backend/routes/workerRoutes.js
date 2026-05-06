const express = require('express');
const router = express.Router();
const { getWorkers } = require('../controllers/workerController');

// GET /workers
router.get('/', getWorkers);

module.exports = router;
