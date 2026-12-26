import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Sparkles,
  PieChart,
  TrendingUp,
  ShieldCheck,
  Wallet,
  Target,
  BrainCircuit,
  Github,
  Mail,
  Phone,
  User,
  Sun,
  Moon,
  CheckCircle2,
  BarChart3,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Wallet,
    title: 'Expense & Income Tracking',
    description:
      'Log daily expenses and income streams with instant search, multi-filter controls, and automatic categorization.',
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400',
  },
  {
    icon: BrainCircuit,
    title: 'AI Spending Analysis',
    description:
      'Detect unusual transactions, uncover unnecessary discretionary habits, and receive tailored saving recommendations.',
    color: 'text-purple-600 bg-purple-50 dark:bg-purple-950/60 dark:text-purple-400',
  },
  {
    icon: Target,
    title: 'Monthly Budget Predictions',
    description:
      'Forecast month-end spend from your live daily burn rate and historical patterns, with clear actual vs. estimate labels.',
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    icon: PieChart,
    title: 'Interactive Financial Charts',
    description:
      'Visualize category breakdowns, income vs. expense bars, and multi-month savings trends powered by live MongoDB data.',
    color: 'text-sky-600 bg-sky-50 dark:bg-sky-950/60 dark:text-sky-400',
  },
  {
    icon: Sparkles,
    title: 'Smart Auto-Categorization',
    description:
      'Automatically classify merchants and descriptions into Food, Travel, Bills, Education, Healthcare, and more.',
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400',
  },
  {
    icon: ShieldCheck,
    title: 'JWT-Secured Architecture',
    description:
      'End-to-end user isolation with bcrypt password hashing, protected REST APIs, and strict ownership verification.',
    color: 'text-teal-600 bg-teal-50 dark:bg-teal-950/60 dark:text-teal-400',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create Your Secure Account',
    description: 'Sign up in seconds with encrypted credentials and choose your preferred currency.',
  },
  {
    step: '02',
    title: 'Log Income & Expenses',
    description: 'Add transactions manually or let FinWise auto-categorize them into clean financial buckets.',
  },
  {
    step: '03',
    title: 'Unlock AI Insights & Forecasts',
    description: 'View live Recharts analytics, budget burn-rate predictions, and personalized AI saving tips.',
  },
];

export default function LandingPage() {
  const { user, darkMode, toggleDarkMode } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              How It Works
            </a>
            <a href="#analytics-preview" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Analytics
            </a>
            <a href="#developer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition">
              Developer
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
              >
                Dashboard
                <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition"
                >
                  Get Started
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-16 pb-20 sm:pt-24 sm:pb-28">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100/70 via-slate-50 to-emerald-50/50 dark:from-indigo-950/40 dark:via-slate-950 dark:to-emerald-950/20" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200/80 dark:border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            MERN Stack + AI Financial Intelligence
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white max-w-4xl mx-auto leading-[1.1]">
            Take Control of Your Money with{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-emerald-500 bg-clip-text text-transparent">
              AI.
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
            FinWise is a full-stack AI-powered personal finance management system that tracks your
            income and expenses, predicts month-end budgets, and delivers actionable spending
            insights in real time.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Link
              to={user ? '/dashboard' : '/register'}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-lg shadow-indigo-600/25 transition"
            >
              Get Started
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-800 dark:text-slate-200 font-semibold shadow-sm transition"
            >
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Feature Cards */}
      <section id="features" className="py-20 bg-white dark:bg-slate-900/50 border-y border-slate-200/70 dark:border-slate-800/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Everything You Need for Smarter Finances
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Built for clarity, speed, and real-world financial decision-making.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="p-6 rounded-2xl bg-slate-50/70 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700 hover:shadow-md transition-all"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 ${f.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              How FinWise Works
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Three simple steps from raw transactions to AI-guided financial clarity.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div
                key={s.step}
                className="relative p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm"
              >
                <span className="text-4xl font-extrabold text-indigo-600/20 dark:text-indigo-400/20">
                  {s.step}
                </span>
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Analytics & AI Insights Preview */}
      <section
        id="analytics-preview"
        className="py-20 bg-navy-950 text-white border-y border-white/10"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Analytics Preview Card */}
          <div className="rounded-2xl bg-white/5 border border-white/10 p-6 backdrop-blur-md">
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Financial Analytics Preview
                </p>
                <h3 className="text-xl font-bold mt-1">Cashflow & Category Breakdown</h3>
              </div>
              <BarChart3 className="w-6 h-6 text-indigo-400" />
            </div>

            <div className="space-y-4">
              {[
                { label: 'Food & Dining', pct: 32, color: 'bg-emerald-500' },
                { label: 'Bills & Utilities', pct: 26, color: 'bg-indigo-500' },
                { label: 'Travel & Commute', pct: 18, color: 'bg-sky-500' },
                { label: 'Shopping & Lifestyle', pct: 14, color: 'bg-purple-500' },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex justify-between text-xs font-medium text-slate-300 mb-1.5">
                    <span>{item.label}</span>
                    <span>{item.pct}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                    <div className={`h-full rounded-full ${item.color}`} style={{ width: `${item.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights Preview Card */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              AI-Powered Insights Preview
            </div>
            <h2 className="text-3xl font-bold leading-tight">
              Actionable Financial Intelligence, Not Just Static Tables
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              FinWise analyzes your real MongoDB transaction history to surface spending anomalies,
              calculate your financial health score, and project month-end budget utilization.
            </p>
            <ul className="space-y-3 text-sm text-slate-200">
              {[
                'Detects statistical spending spikes automatically',
                'Distinguishes live actuals from estimated month-end predictions',
                'Built-in rule-based engine works seamlessly even without an external AI key',
              ].map((point) => (
                <li key={point} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Meet the Developer Section */}
      <section id="developer" className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Creator & Architect
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
              Meet the Developer
            </h2>
          </div>

          <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg p-6 sm:p-10 flex flex-col sm:flex-row items-center gap-8">
            <div className="w-28 h-28 rounded-2xl bg-gradient-to-br from-indigo-600 via-navy-800 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
              <User className="w-14 h-14 text-white" />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Shahil Kumar
              </h3>
              <p className="mt-1 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                Full-Stack MERN Stack Developer
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center sm:justify-start gap-3">
                <a
                  href="https://github.com/kumarshahial-pixel"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white text-sm font-medium transition"
                >
                  <Github className="w-4 h-4" />
                  github.com/kumarshahial-pixel
                </a>

                <a
                  href="mailto:kumarshahial@gmail.com"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 text-sm font-medium transition"
                >
                  <Mail className="w-4 h-4" />
                  kumarshahial@gmail.com
                </a>

                <a
                  href="tel:7482933897"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 text-sm font-medium transition"
                >
                  <Phone className="w-4 h-4" />
                  7482933897
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <Logo />
          <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
            Designed &amp; Developed by Shahil Kumar | Full-Stack MERN Stack Developer
          </p>
        </div>
      </footer>
    </div>
  );
}
