const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
    getActiveWarnings,
    getWarningHistory,
    acknowledgeWarning,
    triggerHealthCheck
} = require('../controllers/healthWarningsController');

// All routes require authentication
router.use(authMiddleware);

// Get active warnings
router.get('/warnings', getActiveWarnings);

// Get warning history
router.get('/warnings/history', getWarningHistory);

// Acknowledge a warning
router.put('/warnings/:id/acknowledge', acknowledgeWarning);

// Trigger manual health check (for testing)
router.post('/check', triggerHealthCheck);

module.exports = router;
