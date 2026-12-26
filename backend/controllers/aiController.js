const { generateFinancialInsights } = require('../services/aiService');

// @desc    Get AI-powered spending analysis & recommendations
// @route   GET /api/ai/insights
// @access  Private
const getAIInsights = async (req, res, next) => {
  try {
    const insights = await generateFinancialInsights(req.user._id, req.user.currency);
    res.status(200).json({
      success: true,
      insights,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAIInsights };
