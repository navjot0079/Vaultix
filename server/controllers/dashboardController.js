import Expense from '../models/Expense.js';
import Income from '../models/Income.js';
import Budget from '../models/Budget.js';
import SavingsGoal from '../models/SavingsGoal.js';

// @desc    Get dashboard statistics
// @route   GET /api/dashboard/stats
// @access  Private
export const getDashboardStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfToday);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Total income
    const totalIncomeAgg = await Income.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalIncome = totalIncomeAgg[0]?.total || 0;

    // Total expense
    const totalExpenseAgg = await Expense.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalExpense = totalExpenseAgg[0]?.total || 0;

    // Today's spending
    const todaySpendingAgg = await Expense.aggregate([
      { $match: { userId, date: { $gte: startOfToday } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const todaySpending = todaySpendingAgg[0]?.total || 0;

    // Weekly spending
    const weeklySpendingAgg = await Expense.aggregate([
      { $match: { userId, date: { $gte: startOfWeek } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const weeklySpending = weeklySpendingAgg[0]?.total || 0;

    // This month's expense
    const monthlyExpenseAgg = await Expense.aggregate([
      { $match: { userId, date: { $gte: startOfMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const monthlyExpense = monthlyExpenseAgg[0]?.total || 0;

    // Last month's expense (for trend)
    const lastMonthExpenseAgg = await Expense.aggregate([
      { $match: { userId, date: { $gte: startOfLastMonth, $lte: endOfLastMonth } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const lastMonthExpense = lastMonthExpenseAgg[0]?.total || 0;

    // Monthly budget total
    const budgetAgg = await Budget.aggregate([
      { $match: { userId, month: now.getMonth() + 1, year: now.getFullYear() } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const monthlyBudget = budgetAgg[0]?.total || 0;

    // Savings goals
    const savingsAgg = await SavingsGoal.aggregate([
      { $match: { userId } },
      { $group: { _id: null, total: { $sum: '$currentAmount' } } },
    ]);
    const totalSavings = savingsAgg[0]?.total || 0;

    // Category-wise expense this month
    const categoryExpenses = await Expense.aggregate([
      { $match: { userId, date: { $gte: startOfMonth } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]);

    // Monthly income vs expense (last 6 months)
    const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
    const monthlyData = await Promise.all([
      Expense.aggregate([
        { $match: { userId, date: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { month: { $month: '$date' }, year: { $year: '$date' } },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      Income.aggregate([
        { $match: { userId, date: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: { month: { $month: '$date' }, year: { $year: '$date' } },
            total: { $sum: '$amount' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
    ]);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const chartData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const m = d.getMonth() + 1;
      const y = d.getFullYear();
      const expense = monthlyData[0].find((e) => e._id.month === m && e._id.year === y);
      const income = monthlyData[1].find((e) => e._id.month === m && e._id.year === y);
      chartData.push({
        month: months[d.getMonth()],
        expense: expense?.total || 0,
        income: income?.total || 0,
      });
    }

    // Recent transactions (merged & sorted)
    const [recentExpenses, recentIncomes] = await Promise.all([
      Expense.find({ userId }).sort({ date: -1 }).limit(10).lean(),
      Income.find({ userId }).sort({ date: -1 }).limit(10).lean(),
    ]);

    const recentTransactions = [
      ...recentExpenses.map((e) => ({ ...e, type: 'expense' })),
      ...recentIncomes.map((i) => ({ ...i, type: 'income' })),
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);

    // Expense trend percentage
    const expenseTrend = lastMonthExpense > 0
      ? (((monthlyExpense - lastMonthExpense) / lastMonthExpense) * 100).toFixed(1)
      : 0;

    res.status(200).json({
      success: true,
      data: {
        totalBalance: totalIncome - totalExpense,
        totalIncome,
        totalExpense,
        totalSavings,
        monthlyBudget,
        remainingBudget: monthlyBudget - monthlyExpense,
        todaySpending,
        weeklySpending,
        monthlyExpense,
        expenseTrend: parseFloat(expenseTrend),
        categoryExpenses: categoryExpenses.map((c) => ({
          name: c._id,
          value: c.total,
        })),
        chartData,
        recentTransactions,
      },
    });
  } catch (error) {
    next(error);
  }
};
