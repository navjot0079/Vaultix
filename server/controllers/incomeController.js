import Income from '../models/Income.js';

// @desc    Get all incomes
// @route   GET /api/income
// @access  Private
export const getIncomes = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, source, startDate, endDate, sort = 'newest' } = req.query;
    const query = { userId: req.user._id };

    if (source) query.source = source;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const sortOptions = {
      newest: { date: -1 },
      oldest: { date: 1 },
      highest: { amount: -1 },
      lowest: { amount: 1 },
    };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Income.countDocuments(query);

    const incomes = await Income.find(query)
      .sort(sortOptions[sort] || sortOptions.newest)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    res.status(200).json({
      success: true,
      data: {
        incomes,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)), limit: parseInt(limit) },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single income
export const getIncome = async (req, res, next) => {
  try {
    const income = await Income.findOne({ _id: req.params.id, userId: req.user._id });
    if (!income) return res.status(404).json({ success: false, message: 'Income not found.' });
    res.status(200).json({ success: true, data: { income } });
  } catch (error) {
    next(error);
  }
};

// @desc    Create income
export const createIncome = async (req, res, next) => {
  try {
    const income = await Income.create({ ...req.body, userId: req.user._id });
    res.status(201).json({ success: true, message: 'Income added successfully.', data: { income } });
  } catch (error) {
    next(error);
  }
};

// @desc    Update income
export const updateIncome = async (req, res, next) => {
  try {
    const income = await Income.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!income) return res.status(404).json({ success: false, message: 'Income not found.' });
    res.status(200).json({ success: true, message: 'Income updated successfully.', data: { income } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete income
export const deleteIncome = async (req, res, next) => {
  try {
    const income = await Income.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!income) return res.status(404).json({ success: false, message: 'Income not found.' });
    res.status(200).json({ success: true, message: 'Income deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
