const express = require('express');
const router = express.Router();
const { getAIInsights } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/insights', getAIInsights);
router.post('/insights', getAIInsights);

module.exports = router;
