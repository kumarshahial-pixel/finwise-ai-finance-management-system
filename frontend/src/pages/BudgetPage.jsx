import { useState, useEffect, useCallback } from 'react';
import { Target, AlertTriangle, TrendingUp, Save, CheckCircle2, Info } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { budgetAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { EXPENSE_CATEGORIES, formatCurrency } from '../utils/formatters';

export default function BudgetPage() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [totalBudget, setTotalBudget] = useState('');
  const [alertThreshold, setAlertThreshold] = useState(80);
  const [categoryBudgets, setCategoryBudgets] = useState({});

  const fetchBudget = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await budgetAPI.getOverview({ month, year });
      setOverview(data);

      if (data.budget) {
        setTotalBudget(String(data.budget.totalBudget));
        setAlertThreshold(data.budget.alertThreshold || 80);
        const catMap = {};
        for (const cb of data.budget.categoryBudgets || []) {
          catMap[cb.category] = String(cb.limit);
        }
        setCategoryBudgets(catMap);
      } else {
        setTotalBudget('');
        setAlertThreshold(80);
        setCategoryBudgets({});
      }
    } catch {
      // handled silently
    } finally {
      setLoading(false);
    }
  }, [month, year]);

  useEffect(() => {
    fetchBudget();
  }, [fetchBudget]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!totalBudget || Number(totalBudget) <= 0) return;

    setSaving(true);
    setMessage('');
    try {
      const catArray = Object.entries(categoryBudgets)
        .filter(([, val]) => val !== '' && Number(val) > 0)
        .map(([category, limit]) => ({ category, limit: Number(limit) }));

      await budgetAPI.upsert({
        month,
        year,
        totalBudget: Number(totalBudget),
        alertThreshold: Number(alertThreshold),
        categoryBudgets: catArray,
      });
      setMessage('Monthly budget saved successfully.');
      await fetchBudget();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save budget.');
    } finally {
      setSaving(false);
    }
  };

  const actuals = overview?.actuals || {};
  const predictions = overview?.predictions || {};
  const warnings = overview?.warnings || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Monthly Budget &amp; Predictions
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track actual spend against limits and view AI-estimated month-end projections.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
          >
            {[
              'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
              'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
            ].map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-medium"
          >
            {[now.getFullYear() - 1, now.getFullYear(), now.getFullYear() + 1].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Warnings */}
      {warnings.length > 0 && (
        <div className="space-y-2.5">
          {warnings.map((w, idx) => (
            <div
              key={idx}
              className={`p-4 rounded-2xl border flex items-start gap-3 ${
                w.level === 'danger'
                  ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
                  : 'bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
              }`}
            >
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-sm">
                <span className="font-bold mr-2">
                  {w.isEstimate ? '[Estimated Forecast]' : '[Actual Spend]'}
                </span>
                {w.message}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Actual vs Estimated Cards */}
      {!loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Actual Spent
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                ACTUAL DATA
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(actuals.actualSpent, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Previous month: {formatCurrency(actuals.previousMonthSpent, currency)}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Remaining Budget
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                ACTUAL DATA
              </span>
            </div>
            <p
              className={`mt-2 text-2xl font-bold ${
                actuals.remainingBudget < 0
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {overview?.budget ? formatCurrency(actuals.remainingBudget, currency) : 'Not Set'}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {overview?.budget ? `${actuals.utilizationPct}% utilized` : 'Set a monthly budget below'}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Predicted Month-End
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                ESTIMATE
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {formatCurrency(predictions.predictedMonthEndSpend, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Daily burn rate: {formatCurrency(predictions.dailyBurnRate, currency)}/day
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Safe Daily Cap
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                ESTIMATE
              </span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              {formatCurrency(predictions.recommendedDailyCap, currency)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              For remaining {predictions.daysRemaining} days this month
            </p>
          </div>
        </div>
      )}

      {/* Comparison Chart + Budget Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Monthly Comparison: Actual vs. Predicted
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Previous months (actual) compared with current month projection (estimate)
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-indigo-500" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={overview?.comparisonSeries || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.4} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip formatter={(val) => formatCurrency(val, currency)} />
                <Legend />
                <Bar dataKey="actual" name="Actual Spend" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="predicted" name="Estimated Month-End" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
            <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <span>
              Predictions blend your current month&apos;s daily burn rate (65%) with your 3-month
              historical average (35%) and are always labeled as estimates.
            </span>
          </div>
        </div>

        {/* Configure Budget Form */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4"
        >
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Configure Monthly Budget
            </h2>
          </div>

          {message && (
            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Total Monthly Budget ({currency})
              </label>
              <input
                type="number"
                required
                min="1"
                value={totalBudget}
                onChange={(e) => setTotalBudget(e.target.value)}
                placeholder="e.g. 25000"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
                Alert Threshold (%)
              </label>
              <input
                type="number"
                min="10"
                max="100"
                value={alertThreshold}
                onChange={(e) => setAlertThreshold(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 mb-2">
              Optional Category Limits
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {EXPENSE_CATEGORIES.map((cat) => (
                <div key={cat} className="flex items-center gap-2">
                  <span className="text-xs text-slate-600 dark:text-slate-400 w-24 truncate">
                    {cat}
                  </span>
                  <input
                    type="number"
                    min="0"
                    placeholder="Limit"
                    value={categoryBudgets[cat] || ''}
                    onChange={(e) =>
                      setCategoryBudgets((prev) => ({ ...prev, [cat]: e.target.value }))
                    }
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white outline-none"
                  />
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Budget Plan'}
          </button>
        </form>
      </div>

      {/* Category Progress Bars */}
      {overview?.categoryProgress?.length > 0 && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Category Budget Progress (Actual Spend)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {overview.categoryProgress.map((cp) => (
              <div key={cp.category} className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-800 dark:text-slate-200">{cp.category}</span>
                  <span className="text-slate-600 dark:text-slate-400">
                    {formatCurrency(cp.actualSpent, currency)} / {formatCurrency(cp.limit, currency)} ({cp.percentage}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      cp.status === 'exceeded'
                        ? 'bg-rose-500'
                        : cp.status === 'warning'
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${Math.min(100, cp.percentage)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
