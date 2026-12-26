const Transaction = require('../models/Transaction');
const { autoCategorizeTransaction, isValidCategory } = require('../utils/validators');

// @desc    Get all transactions for authenticated user with search & filters
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res, next) => {
  try {
    const {
      type,
      category,
      search,
      startDate,
      endDate,
      minAmount,
      maxAmount,
      sort = '-date',
      page = 1,
      limit = 50,
    } = req.query;

    const query = { user: req.user._id };

    if (type && ['income', 'expense'].includes(type)) {
      query.type = type;
    }

    if (category && category !== 'All') {
      query.category = category;
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ title: regex }, { notes: regex }, { category: regex }];
    }

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        query.date.$lte = end;
      }
    }

    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = Number(minAmount);
      if (maxAmount) query.amount.$lte = Number(maxAmount);
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(200, Math.max(1, parseInt(limit, 10) || 50));
    const skip = (pageNum - 1) * limitNum;

    const [transactions, total] = await Promise.all([
      Transaction.find(query).sort(sort).skip(skip).limit(limitNum),
      Transaction.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: transactions.length,
      total,
      page: pageNum,
      pages: Math.ceil(total / limitNum),
      transactions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to access this transaction');
    }

    res.status(200).json({ success: true, transaction });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new transaction (expense or income)
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res, next) => {
  try {
    const { type, title, amount, category, date, notes, paymentMethod, isRecurring } = req.body;

    if (!type || !['income', 'expense'].includes(type)) {
      res.status(400);
      throw new Error('Transaction type must be income or expense');
    }

    if (!title || !title.trim()) {
      res.status(400);
      throw new Error('Transaction title is required');
    }

    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) {
      res.status(400);
      throw new Error('Amount must be a positive number');
    }

    let finalCategory = category;
    let autoCategorized = false;

    if (!finalCategory || finalCategory === 'Auto') {
      const suggestion = autoCategorizeTransaction(title, notes, type);
      finalCategory = suggestion.category;
      autoCategorized = true;
    } else if (!isValidCategory(type, finalCategory)) {
      res.status(400);
      throw new Error(`Invalid ${type} category: ${finalCategory}`);
    }

    const transaction = await Transaction.create({
      user: req.user._id,
      type,
      title: title.trim(),
      amount: numericAmount,
      category: finalCategory,
      date: date ? new Date(date) : new Date(),
      notes: notes ? notes.trim() : '',
      paymentMethod: paymentMethod || 'UPI',
      isRecurring: Boolean(isRecurring),
      autoCategorized,
    });

    res.status(201).json({
      success: true,
      transaction,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to modify this transaction');
    }

    const { type, title, amount, category, date, notes, paymentMethod, isRecurring } = req.body;

    const nextType = type || transaction.type;
    if (!['income', 'expense'].includes(nextType)) {
      res.status(400);
      throw new Error('Transaction type must be income or expense');
    }

    if (amount !== undefined) {
      const numericAmount = Number(amount);
      if (!numericAmount || numericAmount <= 0) {
        res.status(400);
        throw new Error('Amount must be a positive number');
      }
      transaction.amount = numericAmount;
    }

    if (title !== undefined) transaction.title = title.trim();
    if (notes !== undefined) transaction.notes = notes.trim();
    if (date !== undefined) transaction.date = new Date(date);
    if (paymentMethod !== undefined) transaction.paymentMethod = paymentMethod;
    if (isRecurring !== undefined) transaction.isRecurring = Boolean(isRecurring);
    transaction.type = nextType;

    if (category !== undefined) {
      if (category === 'Auto') {
        const suggestion = autoCategorizeTransaction(transaction.title, transaction.notes, nextType);
        transaction.category = suggestion.category;
        transaction.autoCategorized = true;
      } else if (!isValidCategory(nextType, category)) {
        res.status(400);
        throw new Error(`Invalid ${nextType} category: ${category}`);
      } else {
        transaction.category = category;
        transaction.autoCategorized = false;
      }
    }

    const updated = await transaction.save();
    res.status(200).json({ success: true, transaction: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findById(req.params.id);

    if (!transaction) {
      res.status(404);
      throw new Error('Transaction not found');
    }

    if (transaction.user.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete this transaction');
    }

    await transaction.deleteOne();
    res.status(200).json({ success: true, message: 'Transaction deleted successfully', id: req.params.id });
  } catch (error) {
    next(error);
  }
};

// @desc    Preview auto-categorization for a title/notes
// @route   POST /api/transactions/auto-categorize
// @access  Private
const previewAutoCategorize = async (req, res) => {
  const { title = '', notes = '', type = 'expense' } = req.body;
  const result = autoCategorizeTransaction(title, notes, type);
  res.status(200).json({ success: true, ...result });
};

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  updateTransaction,
  deleteTransaction,
  previewAutoCategorize,
};
