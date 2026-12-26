const express = require('express');
const router = express.Router();
const { getBudgetOverview, upsertBudget } = require('../controllers/budgetController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.route('/').get(getBudgetOverview).post(upsertBudget).put(upsertBudget);

module.exports = router;
