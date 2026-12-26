export default function Logo({ className = '', showText = true, lightText = false }) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-navy-700 to-emerald-500 shadow-md shadow-indigo-500/20">
        <svg
          className="w-5 h-5 text-white"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 17l6-6 4 4 8-8" />
          <path d="M17 7h4v4" />
        </svg>
      </div>
      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-lg font-extrabold tracking-tight ${
              lightText ? 'text-white' : 'text-slate-900 dark:text-white'
            }`}
          >
            Fin<span className="text-emerald-500">Wise</span>
          </span>
          <span
            className={`text-[10px] font-semibold uppercase tracking-widest ${
              lightText ? 'text-indigo-200' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            AI Finance
          </span>
        </div>
      )}
    </div>
  );
}
