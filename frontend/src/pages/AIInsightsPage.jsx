import { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  RefreshCw,
  AlertTriangle,
  TrendingUp,
  Lightbulb,
  ShieldAlert,
  Cpu,
} from 'lucide-react';
import { aiAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/formatters';

export default function AIInsightsPage() {
  const { user } = useAuth();
  const currency = user?.currency || 'INR';

  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchInsights = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await aiAPI.getInsights();
      setInsights(data.insights);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to generate AI financial insights.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInsights();
  }, [fetchInsights]);

  if (loading) {
    return (
      <div className="p-12 text-center space-y-3">
        <Sparkles className="w-8 h-8 text-indigo-600 mx-auto animate-pulse" />
        <p className="text-sm font-medium text-slate-500">
          Analyzing your MongoDB transaction patterns...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 rounded-2xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              AI Spending Analysis
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-700 dark:bg-purple-950/70 dark:text-purple-300">
              <Cpu className="w-3 h-3" />
              {insights?.mode === 'ai' ? 'LLM AI Engine' : 'Rule-Based Engine'}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Personalized analysis computed directly from your authenticated transaction ledger.
          </p>
        </div>

        <button
          onClick={fetchInsights}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition self-start sm:self-auto"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Analysis
        </button>
      </div>

      {/* Executive Summary + Health Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-indigo-950 text-white p-6 shadow-lg flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-3">
              <Sparkles className="w-4 h-4" />
              Monthly Financial Summary
            </div>
            <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
              {insights?.monthlySummary}
            </p>
          </div>
          <p className="mt-4 text-xs text-slate-400">
            Generated at {insights?.generatedAt ? new Date(insights.generatedAt).toLocaleString() : 'just now'}
          </p>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 flex flex-col items-center justify-center text-center shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Financial Health Score
          </p>
          <div className="mt-3 w-28 h-28 rounded-full border-8 border-emerald-500/20 flex flex-col items-center justify-center relative">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-white">
              {insights?.healthScore}
            </span>
            <span className="text-[11px] font-semibold text-slate-400">out of 100</span>
          </div>
          <span className="mt-3 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
            {insights?.healthLabel}
          </span>
        </div>
      </div>

      {/* Spending Patterns & Highest Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Detected Spending Patterns
            </h2>
          </div>
          <div className="space-y-3">
            {(insights?.spendingPatterns || []).map((p, idx) => (
              <div
                key={idx}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70"
              >
                <p className="text-sm font-bold text-slate-900 dark:text-white">{p.title}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                  {p.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Highest Spending Categories
          </h2>
          {insights?.highestCategories?.length > 0 ? (
            <div className="space-y-3.5">
              {insights.highestCategories.map((cat) => (
                <div key={cat.category} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {cat.category}{' '}
                      <span className="text-xs font-normal text-slate-400">({cat.count} tx)</span>
                    </span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatCurrency(cat.amount, currency)} ({cat.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600"
                      style={{ width: `${Math.min(100, cat.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6">No expense categories recorded yet.</p>
          )}
        </div>
      </div>

      {/* Unnecessary Expenses & Unusual Spending */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Unnecessary / Discretionary Flags
            </h2>
          </div>
          {insights?.unnecessaryExpenses?.length > 0 ? (
            <div className="space-y-3">
              {insights.unnecessaryExpenses.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/70 dark:border-amber-800/50"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-amber-900 dark:text-amber-300">
                      {item.category}
                    </span>
                    <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
                      {formatCurrency(item.amount, currency)}
                    </span>
                  </div>
                  <p className="text-xs text-amber-800/90 dark:text-amber-200/80 mt-1">
                    {item.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              No excessive discretionary spending detected. Great job!
            </p>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-rose-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Unusual Spending Spikes
            </h2>
          </div>
          {insights?.unusualSpending?.length > 0 ? (
            <div className="space-y-3">
              {insights.unusualSpending.map((tx, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-rose-50/70 dark:bg-rose-950/30 border border-rose-200/70 dark:border-rose-800/50"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-rose-900 dark:text-rose-300">
                      {tx.title}
                    </span>
                    <span className="text-sm font-bold text-rose-600 dark:text-rose-400">
                      {formatCurrency(tx.amount, currency)}
                    </span>
                  </div>
                  <p className="text-xs text-rose-800/80 dark:text-rose-200/80 mt-1">
                    {tx.category} • {formatDate(tx.date)} — {tx.reason}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
              No unusual spending spikes detected in your recent transactions.
            </p>
          )}
        </div>
      </div>

      {/* Personalized Saving Suggestions */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-emerald-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Personalized Saving Recommendations
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(insights?.savingSuggestions || []).map((tip, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl bg-emerald-50/60 dark:bg-emerald-950/25 border border-emerald-200/70 dark:border-emerald-800/50 flex flex-col justify-between"
            >
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">{tip.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                  {tip.description}
                </p>
              </div>
              {tip.potentialSavings > 0 && (
                <p className="mt-3 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  Est. Monthly Impact: +{formatCurrency(tip.potentialSavings, currency)}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
