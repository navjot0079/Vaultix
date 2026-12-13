import SavingsGoal from '../models/SavingsGoal.js';
import Notification from '../models/Notification.js';

export const getGoals = async (req, res, next) => {
  try {
    const goals = await SavingsGoal.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: { goals } });
  } catch (error) {
    next(error);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const { name, targetAmount, deadline, icon, color, milestones } = req.body;

    const parsedMilestones = milestones?.length
      ? milestones
      : [
          { amount: targetAmount * 0.25, label: '25% - Getting Started!', reached: false },
          { amount: targetAmount * 0.5, label: '50% - Halfway There!', reached: false },
          { amount: targetAmount * 0.75, label: '75% - Almost Done!', reached: false },
          { amount: targetAmount, label: '100% - Goal Reached! 🎉', reached: false },
        ];

    const goal = await SavingsGoal.create({
      userId: req.user._id,
      name,
      targetAmount,
      deadline,
      icon,
      color,
      milestones: parsedMilestones,
    });

    res.status(201).json({ success: true, message: 'Savings goal created.', data: { goal } });
  } catch (error) {
    next(error);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    res.status(200).json({ success: true, message: 'Goal updated.', data: { goal } });
  } catch (error) {
    next(error);
  }
};

export const addToGoal = async (req, res, next) => {
  try {
    const { amount } = req.body;
    const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });

    goal.currentAmount += parseFloat(amount);

    // Check milestones
    for (const milestone of goal.milestones) {
      if (!milestone.reached && goal.currentAmount >= milestone.amount) {
        milestone.reached = true;
        milestone.reachedAt = new Date();
      }
    }

    // Check completion
    if (goal.currentAmount >= goal.targetAmount && !goal.isCompleted) {
      goal.isCompleted = true;
      goal.completedAt = new Date();

      await Notification.create({
        userId: req.user._id,
        type: 'savings_completed',
        title: 'Savings Goal Completed! 🎉🎊',
        message: `Congratulations! You've reached your "${goal.name}" savings goal of ₹${goal.targetAmount.toLocaleString()}!`,
        metadata: { goalId: goal._id, goalName: goal.name },
      });
    }

    await goal.save();

    res.status(200).json({
      success: true,
      message: goal.isCompleted ? 'Goal completed! 🎉' : 'Contribution added.',
      data: { goal },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found.' });
    res.status(200).json({ success: true, message: 'Goal deleted.' });
  } catch (error) {
    next(error);
  }
};
