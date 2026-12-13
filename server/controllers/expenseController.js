import Expense from '../models/Expense.js';
import Notification from '../models/Notification.js';
import Budget from '../models/Budget.js';

// @desc    Get all expenses (with filters, search, pagination)
// @route   GET /api/expenses
// @access  Private
export const getExpenses = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      category,
      paymentMethod,
      search,
      startDate,
      endDate,
      sort = 'newest',
      minAmount,
      maxAmount,
    } = req.query;

    const query = { userId: req.user._id };

    if (category) query.category = category;
    if (paymentMethod) query.paymentMethod = paymentMethod;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (minAmount || maxAmount) {
      query.amount = {};
      if (minAmount) query.amount.$gte = parseFloat(minAmount);
      if (maxAmount) query.amount.$lte = parseFloat(maxAmount);
    }
    if (search) {
      query.$or = [
        { description: { $regex: search, $options: 'i' } },
        { notes: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } },
      ];
    }

    const sortOptions = {
      newest: { date: -1 },
      oldest: { date: 1 },
      highest: { amount: -1 },
      lowest: { amount: 1 },
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Expense.countDocuments(query);

    const expenses = await Expense.find(query)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.status(200).json({
      success: true,
      data: {
        expenses,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
          limit: parseInt(limit),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single expense
// @route   GET /api/expenses/:id
// @access  Private
export const getExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    res.status(200).json({ success: true, data: { expense } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create expense
// @route   POST /api/expenses
// @access  Private
export const createExpense = async (req, res, next) => {
  try {
    const expense = await Expense.create({
      ...req.body,
      userId: req.user._id,
    });

    // Check if budget exceeded
    const now = new Date(expense.date);
    const budget = await Budget.findOne({
      userId: req.user._id,
      category: expense.category,
      month: now.getMonth() + 1,
      year: now.getFullYear(),
    });

    if (budget) {
      const totalSpent = await Expense.aggregate([
        {
          $match: {
            userId: req.user._id,
            category: expense.category,
            date: {
              $gte: new Date(now.getFullYear(), now.getMonth(), 1),
              $lt: new Date(now.getFullYear(), now.getMonth() + 1, 1),
            },
          },
        },
        { $group: { _id: null, total: { $sum: '$amount' } } },
      ]);

      const spent = totalSpent[0]?.total || 0;
      if (spent > budget.amount) {
        await Notification.create({
          userId: req.user._id,
          type: 'budget_exceeded',
          title: 'Budget Exceeded! 🚨',
          message: `Your ${expense.category} budget of ₹${budget.amount.toLocaleString()} has been exceeded. Total spent: ₹${spent.toLocaleString()}`,
          metadata: { category: expense.category, budget: budget.amount, spent },
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Expense added successfully.',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update expense
// @route   PUT /api/expenses/:id
// @access  Private
export const updateExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Expense updated successfully.',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete expense
// @route   DELETE /api/expenses/:id
// @access  Private
export const deleteExpense = async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!expense) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    res.status(200).json({
      success: true,
      message: 'Expense deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Duplicate expense
// @route   POST /api/expenses/:id/duplicate
// @access  Private
export const duplicateExpense = async (req, res, next) => {
  try {
    const original = await Expense.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!original) {
      return res.status(404).json({ success: false, message: 'Expense not found.' });
    }

    delete original._id;
    delete original.createdAt;
    delete original.updatedAt;
    original.date = new Date();
    original.description = `${original.description || ''} (copy)`.trim();

    const expense = await Expense.create(original);

    res.status(201).json({
      success: true,
      message: 'Expense duplicated successfully.',
      data: { expense },
    });
  } catch (error) {
    next(error);
  }
};
