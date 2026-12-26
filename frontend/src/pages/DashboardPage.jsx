import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Sparkles,
  ArrowRight,
  Target,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { analyticsAPI, transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate, CATEGORY_COLORS } from '../utils/formatters';
import StatCard from '../components/StatCard';
import TransactionModal from '../components/TransactionModal';

export default function DashboardPage() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await analyticsAPI.getDashboard();
      setData(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleSaveTransaction = async (payload) => {
    await transactionAPI.create(payload);
    await fetchDashboard();
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-56 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
          <div className="h-80 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
        {error}
      </div>
    );
  }

  const { summary, recentTransactions, expenseBreakdown, monthlySeries, budgetProgress, aiHighlights } =
    data || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Financial Overview
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Live metrics, cashflow charts, and AI insights from your MongoDB ledger.
          </p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Transaction
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Balance"
          value={formatCurrency(summary?.totalBalance, currency)}
          subtitle="Net cumulative balance"
          icon={Wallet}
          accent="indigo"
        />
        <StatCard
          title="Total Income"
          value={formatCurrency(summary?.totalIncome, currency)}
          subtitle={`This month: ${formatCurrency(summary?.monthlyIncome, currency)}`}
          icon={TrendingUp}
          accent="emerald"
        />
        <StatCard
          title="Total Expenses"
          value={formatCurrency(summary?.totalExpenses, currency)}
          subtitle={`This month: ${formatCurrency(summary?.monthlyExpenses, currency)}`}
          icon={TrendingDown}
          accent="rose"
        />
        <StatCard
          title="Monthly Savings"
          value={formatCurrency(summary?.monthlySavings, currency)}
          subtitle={`Savings rate: ${summary?.savingsRate ?? 0}%`}
          icon={PiggyBank}
          accent="purple"
        />
      </div>

      {/* Charts Row 1: Income vs Expense & Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Income vs. Expenses (6 Months)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Monthly cash inflow compared against total spending
              </p>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlySeries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  formatter={(val) => formatCurrency(val, currency)}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                  }}
                />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm flex flex-col">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Expense Breakdown
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
            Distribution across spending categories
          </p>
          {expenseBreakdown && expenseBreakdown.length > 0 ? (
            <div className="h-64 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={expenseBreakdown}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {expenseBreakdown.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={CATEGORY_COLORS[entry.name] || '#64748b'}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400 text-center py-10">
              Add expense transactions to visualize your category breakdown.
            </div>
          )}
        </div>
      </div>

      {/* Charts Row 2: Monthly Spending Trends + Budget & AI Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Monthly Spending &amp; Savings Trend
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Track spending momentum and net monthly savings over time
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeries || []}>
                <defs>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="expense"
                  name="Expenses"
                  stroke="#6366f1"
                  fill="url(#expenseGrad)"
                  strokeWidth={2.5}
                />
                <Area
                  type="monotone"
                  dataKey="savings"
                  name="Net Savings"
                  stroke="#10b981"
                  fill="url(#savingsGrad)"
                  strokeWidth={2.5}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Budget Progress & AI Highlight */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-emerald-500" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Monthly Budget Progress
                </h3>
              </div>
              <Link to="/budget" className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
                Manage
              </Link>
            </div>
            {budgetProgress ? (
              <div className="space-y-2.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-500 dark:text-slate-400">
                    Spent: <strong className="text-slate-900 dark:text-white">{formatCurrency(budgetProgress.spent, currency)}</strong>
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    Limit: <strong className="text-slate-900 dark:text-white">{formatCurrency(budgetProgress.totalBudget, currency)}</strong>
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      budgetProgress.percentage >= 100
                        ? 'bg-rose-500'
                        : budgetProgress.percentage >= budgetProgress.alertThreshold
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, budgetProgress.percentage)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {budgetProgress.percentage}% used • Remaining:{' '}
                  <strong className={budgetProgress.remaining < 0 ? 'text-rose-500' : 'text-emerald-600 dark:text-emerald-400'}>
                    {formatCurrency(budgetProgress.remaining, currency)}
                  </strong>
                </p>
              </div>
            ) : (
              <div className="text-xs text-slate-500 dark:text-slate-400 space-y-2">
                <p>No budget configured for this month yet.</p>
                <Link
                  to="/budget"
                  className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Set Monthly Budget <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-gradient-to-br from-navy-900 to-indigo-950 text-white p-5 shadow-md">
            <div className="flex items-center justify-between mb-2">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-300">
                <Sparkles className="w-3.5 h-3.5" />
                AI Financial Insights
              </div>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 font-semibold">
                Score: {aiHighlights?.healthScore ?? 70}/100
              </span>
            </div>
            <p className="text-xs text-slate-200 leading-relaxed line-clamp-4">
              {aiHighlights?.monthlySummary}
            </p>
            <Link
              to="/ai-insights"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300"
            >
              Open Full AI Analysis <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Recent Transactions
          </h2>
          <Link
            to="/transactions"
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            View All <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentTransactions && recentTransactions.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentTransactions.map((tx) => (
              <div key={tx._id} className="py-3 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[tx.category] || '#64748b' }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {tx.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {tx.category} • {formatDate(tx.date)} • {tx.paymentMethod}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-bold whitespace-nowrap ${
                    tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {tx.type === 'income' ? '+' : '-'}
                  {formatCurrency(tx.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-6 text-center">
            No transactions yet. Click &ldquo;Add Transaction&rdquo; to record your first income or expense.
          </p>
        )}
      </div>

      <TransactionModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveTransaction}
      />
    </div>
  );
}
