const EXPENSE_CATEGORIES = [
  'Food',
  'Shopping',
  'Travel',
  'Education',
  'Healthcare',
  'Entertainment',
  'Bills',
  'Others',
];

const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Investments',
  'Business',
  'Gift',
  'Others',
];

const EXPENSE_KEYWORD_MAP = {
  Food: [
    'food', 'lunch', 'dinner', 'breakfast', 'coffee', 'cafe', 'tea', 'restaurant',
    'swiggy', 'zomato', 'pizza', 'burger', 'grocery', 'groceries', 'supermarket',
    'bakery', 'snack', 'meal', 'biryani', 'milk', 'vegetables', 'fruits',
  ],
  Shopping: [
    'amazon', 'flipkart', 'myntra', 'shopping', 'clothes', 'shirt', 'shoes',
    'electronics', 'gadget', 'mall', 'store', 'watch', 'bag', 'cosmetics', 'order',
  ],
  Travel: [
    'uber', 'ola', 'rapido', 'metro', 'bus', 'train', 'flight', 'fuel', 'petrol',
    'diesel', 'parking', 'toll', 'taxi', 'cab', 'travel', 'hotel', 'trip', 'ticket',
  ],
  Education: [
    'course', 'udemy', 'coursera', 'book', 'books', 'tuition', 'college', 'school',
    'exam', 'fee', 'stationery', 'notebook', 'workshop', 'certification', 'study',
  ],
  Healthcare: [
    'pharmacy', 'medicine', 'doctor', 'hospital', 'clinic', 'medical', 'health',
    'dental', 'lab', 'test', 'checkup', 'apollo', '1mg', 'pharmeasy', 'gym',
  ],
  Entertainment: [
    'netflix', 'spotify', 'prime', 'hotstar', 'movie', 'cinema', 'pvr', 'inox',
    'game', 'gaming', 'concert', 'party', 'youtube', 'subscription', 'bowling',
  ],
  Bills: [
    'electricity', 'water', 'gas', 'wifi', 'broadband', 'internet', 'recharge',
    'mobile', 'jio', 'airtel', 'rent', 'emi', 'insurance', 'tax', 'utility', 'bill',
  ],
};

const INCOME_KEYWORD_MAP = {
  Salary: ['salary', 'payroll', 'stipend', 'wages', 'paycheck', 'monthly pay'],
  Freelance: ['freelance', 'client', 'project', 'consulting', 'contract', 'gig', 'upwork', 'fiverr'],
  Investments: ['dividend', 'interest', 'stock', 'mutual fund', 'crypto', 'return', 'profit'],
  Business: ['sales', 'revenue', 'business', 'shop', 'invoice', 'store'],
  Gift: ['gift', 'bonus', 'reward', 'cashback', 'refund', 'prize'],
};

function autoCategorizeTransaction(title = '', notes = '', type = 'expense') {
  const text = `${title} ${notes}`.toLowerCase();
  const map = type === 'income' ? INCOME_KEYWORD_MAP : EXPENSE_KEYWORD_MAP;

  for (const [category, keywords] of Object.entries(map)) {
    if (keywords.some((kw) => text.includes(kw))) {
      return { category, confidence: 'high', matched: true };
    }
  }

  return { category: 'Others', confidence: 'low', matched: false };
}

function isValidCategory(type, category) {
  if (type === 'income') {
    return INCOME_CATEGORIES.includes(category);
  }
  return EXPENSE_CATEGORIES.includes(category);
}

module.exports = {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  autoCategorizeTransaction,
  isValidCategory,
};
