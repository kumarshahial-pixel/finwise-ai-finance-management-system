export const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Travel',
  'Education',
  'Healthcare',
  'Entertainment',
  'Bills',
  'Others',
];

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Business',
  'Gift',
  'Others',
];

export const PAYMENT_METHODS = [
  'UPI',
  'Card',
  'Bank Transfer',
  'Net Banking',
  'Cash',
  'Other',
];

export const CATEGORY_COLORS = {
  Food: '#10b981',
  Shopping: '#6366f1',
  Travel: '#0ea5e9',
  Education: '#8b5cf6',
  Healthcare: '#ef4444',
  Entertainment: '#f59e0b',
  Bills: '#14b8a6',
  Others: '#64748b',
  Salary: '#10b981',
  Freelance: '#6366f1',
  Investments: '#8b5cf6',
  Business: '#0ea5e9',
  Gift: '#f59e0b',
};

export function formatCurrency(amount, currency = 'INR') {
  const num = Number(amount) || 0;
  const localeMap = {
    INR: 'en-IN',
    USD: 'en-US',
    EUR: 'de-DE',
    GBP: 'en-GB',
  };
  return new Intl.NumberFormat(localeMap[currency] || 'en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function toInputDate(dateString) {
  const d = dateString ? new Date(dateString) : new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
