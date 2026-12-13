import Budget from '../models/Budget.js';
import Expense from '../models/Expense.js';

// @desc    Get budgets for a month
// @route   GET /api/budgets
export const getBudgets = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const now = new Date();
    const m = parseInt(month) || now.getMonth() + 1;
    const y = parseInt(year) || now.getFullYear();

    const budgets = await Budget.find({
      userId: req.user._id,
      month: m,
      year: y,
    }).lean();

    // Calculate spent for each budget
    const startOfMonth = new Date(y, m - 1, 1);
    const endOfMonth = new Date(y, m, 0, 23, 59, 59);

    const categorySpending = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      { $group: { _id: '$category', spent: { $sum: '$amount' } } },
    ]);

    const spendingMap = {};
    categorySpending.forEach((c) => {
      spendingMap[c._id] = c.spent;
    });

    const enrichedBudgets = budgets.map((b) => ({
      ...b,
      spent: spendingMap[b.category] || 0,
      remaining: b.amount - (spendingMap[b.category] || 0),
      percentage: b.amount > 0
        ? Math.round(((spendingMap[b.category] || 0) / b.amount) * 100)
        : 0,
    }));

    res.status(200).json({ success: true, data: { budgets: enrichedBudgets, month: m, year: y } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create budget
export const createBudget = async (req, res, next) => {
  try {
    const { category, amount, month, year } = req.body;
    const now = new Date();

    const budget = await Budget.create({
      userId: req.user._id,
      category,
      amount,
      month: month || now.getMonth() + 1,
      year: year || now.getFullYear(),
    });

    res.status(201).json({ success: true, message: 'Budget created.', data: { budget } });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Budget for this category already exists this month.' });
    }
    next(error);
  }
};

// @desc    Update budget
export const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { amount: req.body.amount },
      { new: true, runValidators: true }
    );
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found.' });
    res.status(200).json({ success: true, message: 'Budget updated.', data: { budget } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete budget
export const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!budget) return res.status(404).json({ success: false, message: 'Budget not found.' });
    res.status(200).json({ success: true, message: 'Budget deleted.' });
  } catch (error) {
    next(error);
  }
};
