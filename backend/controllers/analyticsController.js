const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const { generateFinancialInsights } = require('../services/aiService');

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// @desc    Get main dashboard metrics & charts from MongoDB
// @route   GET /api/analytics/dashboard
// @access  Private
const getDashboardData = async (req, res, next) => {
  try {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const [allTransactions, currentBudget] = await Promise.all([
      Transaction.find({ user: req.user._id }).sort({ date: -1 }).lean(),
      Budget.findOne({
        user: req.user._id,
        month: currentMonth + 1,
        year: currentYear,
      }).lean(),
    ]);

    let totalIncome = 0;
    let totalExpenses = 0;
    let monthlyIncome = 0;
    let monthlyExpenses = 0;

    const expenseCategoryMap = {};

    for (const tx of allTransactions) {
      const txDate = new Date(tx.date);
      const isCurrentMonth =
        txDate.getMonth() === currentMonth && txDate.getFullYear() === currentYear;

      if (tx.type === 'income') {
        totalIncome += tx.amount;
        if (isCurrentMonth) monthlyIncome += tx.amount;
      } else {
        totalExpenses += tx.amount;
        if (isCurrentMonth) monthlyExpenses += tx.amount;
        expenseCategoryMap[tx.category] = (expenseCategoryMap[tx.category] || 0) + tx.amount;
      }
    }

    const totalBalance = totalIncome - totalExpenses;
    const monthlySavings = monthlyIncome - monthlyExpenses;
    const savingsRate =
      monthlyIncome > 0 ? Math.round((monthlySavings / monthlyIncome) * 1000) / 10 : 0;

    const expenseBreakdown = Object.entries(expenseCategoryMap)
      .map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
      }))
      .sort((a, b) => b.value - a.value);

    // Last 6 months Income vs Expense & Spending trends
    const monthlySeries = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      let inc = 0;
      let exp = 0;

      for (const tx of allTransactions) {
        const td = new Date(tx.date);
        if (td.getMonth() === m && td.getFullYear() === y) {
          if (tx.type === 'income') inc += tx.amount;
          else exp += tx.amount;
        }
      }

      monthlySeries.push({
        month: `${MONTH_NAMES[m]} ${String(y).slice(-2)}`,
        income: Math.round(inc * 100) / 100,
        expense: Math.round(exp * 100) / 100,
        savings: Math.round((inc - exp) * 100) / 100,
      });
    }

    const budgetProgress = currentBudget
      ? {
          totalBudget: currentBudget.totalBudget,
          spent: Math.round(monthlyExpenses * 100) / 100,
          remaining: Math.round((currentBudget.totalBudget - monthlyExpenses) * 100) / 100,
          percentage:
            currentBudget.totalBudget > 0
              ? Math.round((monthlyExpenses / currentBudget.totalBudget) * 1000) / 10
              : 0,
          alertThreshold: currentBudget.alertThreshold,
        }
      : null;

    const aiInsights = await generateFinancialInsights(req.user._id, req.user.currency);

    res.status(200).json({
      success: true,
      summary: {
        totalBalance: Math.round(totalBalance * 100) / 100,
        totalIncome: Math.round(totalIncome * 100) / 100,
        totalExpenses: Math.round(totalExpenses * 100) / 100,
        monthlyIncome: Math.round(monthlyIncome * 100) / 100,
        monthlyExpenses: Math.round(monthlyExpenses * 100) / 100,
        monthlySavings: Math.round(monthlySavings * 100) / 100,
        savingsRate,
      },
      recentTransactions: allTransactions.slice(0, 6),
      expenseBreakdown,
      monthlySeries,
      budgetProgress,
      aiHighlights: {
        mode: aiInsights.mode,
        healthScore: aiInsights.healthScore,
        healthLabel: aiInsights.healthLabel,
        monthlySummary: aiInsights.monthlySummary,
        topSuggestions: aiInsights.savingSuggestions.slice(0, 2),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed financial analytics & monthly reports
// @route   GET /api/analytics/reports
// @access  Private
const getFinancialReports = async (req, res, next) => {
  try {
    const monthsCount = Math.min(12, Math.max(3, parseInt(req.query.months, 10) || 6));
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const transactions = await Transaction.find({ user: req.user._id }).sort({ date: -1 }).lean();

    const monthlyReports = [];
    for (let i = monthsCount - 1; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();

      let income = 0;
      let expense = 0;
      let txCount = 0;

      for (const tx of transactions) {
        const td = new Date(tx.date);
        if (td.getMonth() === m && td.getFullYear() === y) {
          txCount += 1;
          if (tx.type === 'income') income += tx.amount;
          else expense += tx.amount;
        }
      }

      const savings = income - expense;
      const savingsRate = income > 0 ? Math.round((savings / income) * 1000) / 10 : 0;

      monthlyReports.push({
        monthKey: `${y}-${String(m + 1).padStart(2, '0')}`,
        month: `${MONTH_NAMES[m]} ${y}`,
        shortMonth: MONTH_NAMES[m],
        income: Math.round(income * 100) / 100,
        expense: Math.round(expense * 100) / 100,
        savings: Math.round(savings * 100) / 100,
        savingsRate,
        txCount,
      });
    }

    const expenseByCategory = {};
    const incomeByCategory = {};
    let totalExpense = 0;
    let totalIncome = 0;

    for (const tx of transactions) {
      if (tx.type === 'expense') {
        totalExpense += tx.amount;
        expenseByCategory[tx.category] = (expenseByCategory[tx.category] || 0) + tx.amount;
      } else {
        totalIncome += tx.amount;
        incomeByCategory[tx.category] = (incomeByCategory[tx.category] || 0) + tx.amount;
      }
    }

    const categoryBreakdown = Object.entries(expenseByCategory)
      .map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
        percentage: totalExpense > 0 ? Math.round((value / totalExpense) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    const incomeBreakdown = Object.entries(incomeByCategory)
      .map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
        percentage: totalIncome > 0 ? Math.round((value / totalIncome) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.value - a.value);

    res.status(200).json({
      success: true,
      totals: {
        totalIncome: Math.round(totalIncome * 100) / 100,
        totalExpense: Math.round(totalExpense * 100) / 100,
        netSavings: Math.round((totalIncome - totalExpense) * 100) / 100,
        transactionCount: transactions.length,
      },
      monthlyReports,
      categoryBreakdown,
      incomeBreakdown,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardData, getFinancialReports };
