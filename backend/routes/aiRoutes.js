const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const auth = require('../middleware/authMiddleware');

// Chat endpoint (protected)
router.post('/chat', auth, aiController.chat);

module.exports = router;
