const express = require('express');
const router = express.Router();
const healthLogController = require('../controllers/healthLogController');
const authMiddleware = require('../middleware/authMiddleware');

// All routes are protected
router.use(authMiddleware);

// Logging routes
router.post('/vitals', healthLogController.logVitals);
router.post('/symptoms', healthLogController.logSymptoms);

// Retrieval routes
router.get('/', healthLogController.getLogHistory);
router.get('/trends', healthLogController.getTrends);
router.get('/summary', healthLogController.getRecentSummary);

module.exports = router;
