const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');

const ESSENTIAL_CATEGORIES = ['Bills', 'Healthcare', 'Education'];
const DISCRETIONARY_CATEGORIES = ['Entertainment', 'Shopping', 'Food', 'Travel', 'Others'];

function getCurrencySymbol(currency = 'INR') {
  const symbols = { INR: '₹', USD: '$', EUR: '€', GBP: '£' };
  return symbols[currency] || '₹';
}

function buildFinancialContext(transactions, budget, currency = 'INR') {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const prevMonthDate = new Date(currentYear, currentMonth - 1, 1);
  const prevMonth = prevMonthDate.getMonth();
  const prevYear = prevMonthDate.getFullYear();

  const currentMonthTx = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  const prevMonthTx = transactions.filter((t) => {
    const d = new Date(t.date);
    return d.getMonth() === prevMonth && d.getFullYear() === prevYear;
  });

  const sumByType = (list, type) =>
    list.filter((t) => t.type === type).reduce((acc, t) => acc + t.amount, 0);

  const currentIncome = sumByType(currentMonthTx, 'income');
  const currentExpense = sumByType(currentMonthTx, 'expense');
  const prevIncome = sumByType(prevMonthTx, 'income');
  const prevExpense = sumByType(prevMonthTx, 'expense');

  const allExpenses = transactions.filter((t) => t.type === 'expense');
  const currentExpenses = currentMonthTx.filter((t) => t.type === 'expense');
  const activeExpenses = currentExpenses.length > 0 ? currentExpenses : allExpenses;

  const categoryTotals = {};
  const categoryCounts = {};
  for (const tx of activeExpenses) {
    categoryTotals[tx.category] = (categoryTotals[tx.category] || 0) + tx.amount;
    categoryCounts[tx.category] = (categoryCounts[tx.category] || 0) + 1;
  }

  const totalActiveExpense = Object.values(categoryTotals).reduce((a, b) => a + b, 0);

  const highestCategories = Object.entries(categoryTotals)
    .map(([category, amount]) => ({
      category,
      amount: Math.round(amount * 100) / 100,
      count: categoryCounts[category],
      percentage: totalActiveExpense > 0 ? Math.round((amount / totalActiveExpense) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    currency,
    symbol: getCurrencySymbol(currency),
    currentIncome,
    currentExpense,
    prevIncome,
    prevExpense,
    savings: currentIncome - currentExpense,
    savingsRate: currentIncome > 0 ? Math.round(((currentIncome - currentExpense) / currentIncome) * 1000) / 10 : 0,
    highestCategories,
    activeExpenses,
    allExpenses,
    budget,
    totalTransactions: transactions.length,
    currentMonthTxCount: currentMonthTx.length,
  };
}

function generateRuleBasedInsights(ctx) {
  const {
    symbol,
    currentIncome,
    currentExpense,
    prevExpense,
    savings,
    savingsRate,
    highestCategories,
    activeExpenses,
    budget,
    totalTransactions,
  } = ctx;

  if (totalTransactions === 0) {
    return {
      mode: 'rule-based',
      generatedAt: new Date().toISOString(),
      healthScore: 70,
      healthLabel: 'Getting Started',
      monthlySummary:
        'No transactions recorded yet. Add your income and daily expenses to unlock personalized AI spending patterns, anomaly detection, and savings recommendations.',
      highestCategories: [],
      spendingPatterns: [
        {
          title: 'Ready to Track',
          detail: 'Start by logging your salary/income and 3–5 recent expenses to build your baseline.',
          impact: 'neutral',
        },
      ],
      unnecessaryExpenses: [],
      unusualSpending: [],
      savingSuggestions: [
        {
          title: 'Set a Monthly Budget Target',
          description: 'Define a monthly spending limit in the Budget section to enable real-time burn-rate predictions.',
          potentialSavings: 0,
        },
      ],
    };
  }

  // 1. Essential vs Discretionary split
  let essentialTotal = 0;
  let discretionaryTotal = 0;
  for (const cat of highestCategories) {
    if (ESSENTIAL_CATEGORIES.includes(cat.category)) {
      essentialTotal += cat.amount;
    } else {
      discretionaryTotal += cat.amount;
    }
  }
  const totalTracked = essentialTotal + discretionaryTotal;
  const discretionaryPct = totalTracked > 0 ? Math.round((discretionaryTotal / totalTracked) * 100) : 0;

  // 2. Spending patterns
  const spendingPatterns = [];
  if (highestCategories.length > 0) {
    const top = highestCategories[0];
    spendingPatterns.push({
      title: `Top Spend Driver: ${top.category}`,
      detail: `${top.category} accounts for ${top.percentage}% (${symbol}${top.amount.toLocaleString()}) across ${top.count} transaction${top.count > 1 ? 's' : ''}.`,
      impact: top.percentage > 40 ? 'warning' : 'info',
    });
  }

  spendingPatterns.push({
    title: 'Essential vs. Discretionary Balance',
    detail: `${100 - discretionaryPct}% of your spending goes to essentials (Bills, Education, Healthcare), while ${discretionaryPct}% is discretionary.`,
    impact: discretionaryPct > 65 ? 'warning' : 'positive',
  });

  if (prevExpense > 0 && currentExpense > 0) {
    const changePct = Math.round(((currentExpense - prevExpense) / prevExpense) * 100);
    spendingPatterns.push({
      title: 'Month-over-Month Trajectory',
      detail:
        changePct > 0
          ? `Your spending is up ${changePct}% compared to last month (${symbol}${prevExpense.toLocaleString()} → ${symbol}${currentExpense.toLocaleString()}).`
          : `Great discipline! Your spending is down ${Math.abs(changePct)}% compared to last month.`,
      impact: changePct > 10 ? 'warning' : 'positive',
    });
  }

  // 3. Unnecessary / discretionary flags
  const unnecessaryExpenses = [];
  for (const cat of highestCategories) {
    if (DISCRETIONARY_CATEGORIES.includes(cat.category) && cat.percentage >= 18) {
      unnecessaryExpenses.push({
        category: cat.category,
        amount: cat.amount,
        reason: `${cat.category} represents ${cat.percentage}% of total expenses (${cat.count} transactions). Trimming 15–20% here is a quick win.`,
      });
    }
  }

  // Frequent small discretionary transactions
  const smallFrequent = activeExpenses.filter(
    (t) => DISCRETIONARY_CATEGORIES.includes(t.category) && t.amount <= 500
  );
  if (smallFrequent.length >= 4) {
    const smallSum = smallFrequent.reduce((a, b) => a + b.amount, 0);
    unnecessaryExpenses.push({
      category: 'Micro-Spends',
      amount: Math.round(smallSum),
      reason: `${smallFrequent.length} small discretionary purchases add up to ${symbol}${Math.round(smallSum).toLocaleString()}.`,
    });
  }

  // 4. Unusual spending detection (statistical outlier)
  const unusualSpending = [];
  if (activeExpenses.length >= 3) {
    const amounts = activeExpenses.map((t) => t.amount);
    const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const variance = amounts.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);
    const threshold = mean + 1.35 * stdDev;

    for (const tx of activeExpenses) {
      if (tx.amount > threshold && tx.amount > mean * 1.6) {
        unusualSpending.push({
          id: tx._id,
          title: tx.title,
          category: tx.category,
          amount: tx.amount,
          date: tx.date,
          reason: `${Math.round((tx.amount / mean) * 10) / 10}x higher than your average expense (${symbol}${Math.round(mean).toLocaleString()}).`,
        });
      }
    }
  }

  // 5. Personalized saving suggestions
  const savingSuggestions = [];
  if (highestCategories[0]) {
    const top = highestCategories[0];
    const targetCut = Math.round(top.amount * 0.15);
    savingSuggestions.push({
      title: `Optimize ${top.category} Spending by 15%`,
      description: `Setting a weekly cap on ${top.category} could save you approximately ${symbol}${targetCut.toLocaleString()} this month without major lifestyle changes.`,
      potentialSavings: targetCut,
    });
  }

  if (currentIncome > 0 && savingsRate < 20) {
    const targetSavings = Math.round(currentIncome * 0.2);
    const gap = Math.max(0, targetSavings - savings);
    savingSuggestions.push({
      title: 'Follow the 50/30/20 Savings Rule',
      description: `Your current savings rate is ${savingsRate}%. Aim to save at least 20% (${symbol}${targetSavings.toLocaleString()}/month) — an extra ${symbol}${gap.toLocaleString()} monthly.`,
      potentialSavings: gap,
    });
  } else if (currentIncome > 0 && savingsRate >= 20) {
    savingSuggestions.push({
      title: 'Channel Surplus into Investments',
      description: `You are saving ${savingsRate}% of your income (${symbol}${savings.toLocaleString()}). Consider automating a monthly SIP or emergency fund transfer.`,
      potentialSavings: Math.round(savings * 0.5),
    });
  }

  if (budget && currentExpense > budget.totalBudget * 0.85) {
    savingSuggestions.push({
      title: 'Budget Guardrail Alert',
      description: `You have utilized ${Math.round((currentExpense / budget.totalBudget) * 100)}% of your ${symbol}${budget.totalBudget.toLocaleString()} monthly budget. Pause non-essential purchases for the rest of the month.`,
      potentialSavings: Math.round(currentExpense * 0.1),
    });
  } else if (!budget) {
    savingSuggestions.push({
      title: 'Activate Monthly Budget Tracking',
      description: 'You do not have a monthly budget set for this month. Creating one unlocks proactive overspend alerts.',
      potentialSavings: Math.round(currentExpense * 0.08),
    });
  }

  // 6. Health Score (0 - 100)
  let score = 65;
  if (savingsRate >= 30) score += 20;
  else if (savingsRate >= 20) score += 14;
  else if (savingsRate >= 10) score += 6;
  else if (savingsRate < 0) score -= 18;

  if (discretionaryPct <= 50) score += 8;
  else if (discretionaryPct > 70) score -= 8;

  if (budget) {
    const util = currentExpense / budget.totalBudget;
    if (util <= 0.8) score += 7;
    else if (util > 1) score -= 12;
  }

  score = Math.max(20, Math.min(98, Math.round(score)));
  const healthLabel =
    score >= 80 ? 'Excellent' : score >= 65 ? 'Good' : score >= 45 ? 'Needs Attention' : 'Critical';

  const monthlySummary =
    currentIncome > 0
      ? `This month you earned ${symbol}${currentIncome.toLocaleString()} and spent ${symbol}${currentExpense.toLocaleString()}, resulting in net savings of ${symbol}${savings.toLocaleString()} (${savingsRate}% savings rate). ${
          highestCategories[0]
            ? `Your largest expense category is ${highestCategories[0].category} at ${highestCategories[0].percentage}%.`
            : ''
        }`
      : `You have recorded ${symbol}${currentExpense.toLocaleString()} in expenses across ${activeExpenses.length} transactions. Log your monthly income to calculate your savings rate and personalized 50/30/20 allocation.`;

  return {
    mode: 'rule-based',
    generatedAt: new Date().toISOString(),
    healthScore: score,
    healthLabel,
    monthlySummary,
    highestCategories: highestCategories.slice(0, 5),
    spendingPatterns,
    unnecessaryExpenses,
    unusualSpending: unusualSpending.slice(0, 4),
    savingSuggestions,
  };
}

async function callExternalAI(ctx, ruleBasedBaseline) {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey || apiKey.trim() === '') {
    return null;
  }

  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();
  const prompt = `You are FinWise AI, a senior personal finance advisor. Analyze the user's real financial data and return ONLY valid JSON matching this exact structure:
{
  "monthlySummary": "2-3 sentence summary",
  "healthScore": number (0-100),
  "healthLabel": "Excellent" | "Good" | "Needs Attention" | "Critical",
  "spendingPatterns": [{"title": string, "detail": string, "impact": "positive"|"info"|"warning"}],
  "unnecessaryExpenses": [{"category": string, "amount": number, "reason": string}],
  "savingSuggestions": [{"title": string, "description": string, "potentialSavings": number}]
}

User Financial Snapshot (${ctx.currency}, symbol ${ctx.symbol}):
- Current Month Income: ${ctx.currentIncome}
- Current Month Expense: ${ctx.currentExpense}
- Previous Month Expense: ${ctx.prevExpense}
- Savings Rate: ${ctx.savingsRate}%
- Monthly Budget: ${ctx.budget ? ctx.budget.totalBudget : 'Not set'}
- Top Categories: ${JSON.stringify(ctx.highestCategories.slice(0, 5))}
- Unusual Outliers: ${JSON.stringify(ruleBasedBaseline.unusualSpending)}`;

  try {
    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' },
          temperature: 0.4,
        }),
      });
      if (!response.ok) return null;
      const data = await response.json();
      const content = data?.choices?.[0]?.message?.content;
      if (!content) return null;
      const parsed = JSON.parse(content);
      return {
        ...ruleBasedBaseline,
        ...parsed,
        mode: 'ai',
        provider: 'openai',
        generatedAt: new Date().toISOString(),
      };
    } else {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.4 },
        }),
      });
      if (!response.ok) return null;
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) return null;
      const parsed = JSON.parse(text);
      return {
        ...ruleBasedBaseline,
        ...parsed,
        mode: 'ai',
        provider: 'gemini',
        generatedAt: new Date().toISOString(),
      };
    }
  } catch (err) {
    console.warn('External AI API unavailable, using rule-based fallback:', err.message);
    return null;
  }
}

async function generateFinancialInsights(userId, currency = 'INR') {
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const [transactions, budget] = await Promise.all([
    Transaction.find({ user: userId }).sort({ date: -1 }).lean(),
    Budget.findOne({ user: userId, month: currentMonth, year: currentYear }).lean(),
  ]);

  const ctx = buildFinancialContext(transactions, budget, currency);
  const ruleBased = generateRuleBasedInsights(ctx);

  if (transactions.length > 0 && process.env.AI_API_KEY) {
    const aiResult = await callExternalAI(ctx, ruleBased);
    if (aiResult) return aiResult;
  }

  return ruleBased;
}

module.exports = { generateFinancialInsights };
