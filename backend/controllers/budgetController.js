const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

// @desc    Get monthly budget, actual spend, predictions, and comparisons
// @route   GET /api/budgets
// @access  Private
const getBudgetOverview = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.query.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.query.year, 10) || now.getFullYear();

    const startOfMonth = new Date(year, month - 1, 1);
    const endOfMonth = new Date(year, month, 0, 23, 59, 59, 999);

    // Previous 3 months for historical baseline
    const threeMonthsAgo = new Date(year, month - 4, 1);

    const [budget, currentMonthExpenses, historicalExpenses] = await Promise.all([
      Budget.findOne({ user: req.user._id, month, year }).lean(),
      Transaction.find({
        user: req.user._id,
        type: 'expense',
        date: { $gte: startOfMonth, $lte: endOfMonth },
      }).lean(),
      Transaction.find({
        user: req.user._id,
        type: 'expense',
        date: { $gte: threeMonthsAgo, $lt: startOfMonth },
      }).lean(),
    ]);

    const actualSpent = currentMonthExpenses.reduce((sum, tx) => sum + tx.amount, 0);

    // Category breakdown (actual)
    const categoryActuals = {};
    for (const tx of currentMonthExpenses) {
      categoryActuals[tx.category] = (categoryActuals[tx.category] || 0) + tx.amount;
    }

    // Historical monthly totals for comparison
    const prevMonthDate = new Date(year, month - 2, 1);
    const prevMonth = prevMonthDate.getMonth() + 1;
    const prevYear = prevMonthDate.getFullYear();

    const monthlyHistoryMap = {};
    for (const tx of historicalExpenses) {
      const d = new Date(tx.date);
      const key = `${d.getFullYear()}-${d.getMonth() + 1}`;
      monthlyHistoryMap[key] = (monthlyHistoryMap[key] || 0) + tx.amount;
    }

    const previousMonthSpent = monthlyHistoryMap[`${prevYear}-${prevMonth}`] || 0;
    const historyValues = Object.values(monthlyHistoryMap);
    const historicalAvgSpent =
      historyValues.length > 0
        ? historyValues.reduce((a, b) => a + b, 0) / historyValues.length
        : 0;

    // Month-end prediction (explicitly marked as estimate)
    const totalDays = getDaysInMonth(year, month);
    const isCurrentMonth = month === now.getMonth() + 1 && year === now.getFullYear();
    const daysElapsed = isCurrentMonth ? Math.max(1, now.getDate()) : totalDays;
    const daysRemaining = isCurrentMonth ? Math.max(0, totalDays - now.getDate()) : 0;

    const dailyBurnRate = actualSpent / daysElapsed;
    const burnRateProjection = dailyBurnRate * totalDays;

    // Blend current month burn rate with historical average if available
    const predictedMonthEndSpend =
      isCurrentMonth && historicalAvgSpent > 0
        ? Math.round((burnRateProjection * 0.65 + historicalAvgSpent * 0.35) * 100) / 100
        : Math.round(burnRateProjection * 100) / 100;

    const totalBudget = budget ? budget.totalBudget : 0;
    const remainingBudget = budget ? Math.round((totalBudget - actualSpent) * 100) / 100 : 0;
    const utilizationPct =
      totalBudget > 0 ? Math.round((actualSpent / totalBudget) * 1000) / 10 : 0;
    const predictedUtilizationPct =
      totalBudget > 0 ? Math.round((predictedMonthEndSpend / totalBudget) * 1000) / 10 : 0;

    // Warnings
    const warnings = [];
    if (budget) {
      if (actualSpent > totalBudget) {
        warnings.push({
          level: 'danger',
          isEstimate: false,
          message: `Actual spending has exceeded your monthly budget by ${Math.round(actualSpent - totalBudget).toLocaleString()}.`,
        });
      } else if (utilizationPct >= budget.alertThreshold) {
        warnings.push({
          level: 'warning',
          isEstimate: false,
          message: `You have used ${utilizationPct}% of your monthly budget (alert threshold: ${budget.alertThreshold}%).`,
        });
      }

      if (isCurrentMonth && predictedMonthEndSpend > totalBudget && actualSpent <= totalBudget) {
        warnings.push({
          level: 'warning',
          isEstimate: true,
          message: `Estimated month-end spend (${Math.round(predictedMonthEndSpend).toLocaleString()}) is projected to exceed your budget by ${Math.round(predictedMonthEndSpend - totalBudget).toLocaleString()}.`,
        });
      }
    }

    // Category budget progress
    const categoryProgress = (budget?.categoryBudgets || []).map((cb) => {
      const spent = Math.round((categoryActuals[cb.category] || 0) * 100) / 100;
      const pct = cb.limit > 0 ? Math.round((spent / cb.limit) * 1000) / 10 : 0;
      return {
        category: cb.category,
        limit: cb.limit,
        actualSpent: spent,
        remaining: Math.round((cb.limit - spent) * 100) / 100,
        percentage: pct,
        status: pct >= 100 ? 'exceeded' : pct >= (budget?.alertThreshold || 80) ? 'warning' : 'on-track',
        isEstimate: false,
      };
    });

    // Month comparison series
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const comparisonSeries = [];
    for (let i = 3; i >= 1; i--) {
      const d = new Date(year, month - 1 - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      comparisonSeries.push({
        label: `${monthNames[m - 1]} ${y}`,
        actual: Math.round((monthlyHistoryMap[`${y}-${m}`] || 0) * 100) / 100,
        predicted: null,
        isEstimate: false,
      });
    }
    comparisonSeries.push({
      label: `${monthNames[month - 1]} ${year}`,
      actual: Math.round(actualSpent * 100) / 100,
      predicted: isCurrentMonth ? predictedMonthEndSpend : null,
      isEstimate: isCurrentMonth,
    });

    res.status(200).json({
      success: true,
      month,
      year,
      budget: budget || null,
      actuals: {
        isEstimate: false,
        actualSpent: Math.round(actualSpent * 100) / 100,
        remainingBudget,
        utilizationPct,
        previousMonthSpent: Math.round(previousMonthSpent * 100) / 100,
        categoryActuals,
      },
      predictions: {
        isEstimate: true,
        dailyBurnRate: Math.round(dailyBurnRate * 100) / 100,
        predictedMonthEndSpend,
        predictedUtilizationPct,
        historicalAvgSpent: Math.round(historicalAvgSpent * 100) / 100,
        daysElapsed,
        daysRemaining,
        recommendedDailyCap:
          budget && daysRemaining > 0
            ? Math.max(0, Math.round(((totalBudget - actualSpent) / daysRemaining) * 100) / 100)
            : 0,
      },
      categoryProgress,
      comparisonSeries,
      warnings,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or update monthly budget
// @route   POST /api/budgets
// @access  Private
const upsertBudget = async (req, res, next) => {
  try {
    const now = new Date();
    const month = parseInt(req.body.month, 10) || now.getMonth() + 1;
    const year = parseInt(req.body.year, 10) || now.getFullYear();
    const totalBudget = Number(req.body.totalBudget);
    const alertThreshold = Number(req.body.alertThreshold) || 80;
    const categoryBudgets = Array.isArray(req.body.categoryBudgets) ? req.body.categoryBudgets : [];
    const notes = req.body.notes ? String(req.body.notes).trim() : '';

    if (!totalBudget || totalBudget <= 0) {
      res.status(400);
      throw new Error('Total monthly budget must be greater than 0');
    }

    const sanitizedCategories = categoryBudgets
      .filter((c) => c.category && Number(c.limit) >= 0)
      .map((c) => ({ category: c.category, limit: Number(c.limit) }));

    const budget = await Budget.findOneAndUpdate(
      { user: req.user._id, month, year },
      {
        user: req.user._id,
        month,
        year,
        totalBudget,
        alertThreshold: Math.min(100, Math.max(10, alertThreshold)),
        categoryBudgets: sanitizedCategories,
        notes,
      },
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      budget,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getBudgetOverview, upsertBudget };
