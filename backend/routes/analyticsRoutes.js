const express = require('express');
const router = express.Router();
const { getDashboardData, getFinancialReports } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/dashboard', getDashboardData);
router.get('/reports', getFinancialReports);

module.exports = router;
