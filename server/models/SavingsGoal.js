import mongoose from 'mongoose';

const milestoneSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  label: { type: String, required: true },
  reached: { type: Boolean, default: false },
  reachedAt: { type: Date, default: null },
});

const savingsGoalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Goal name is required'],
      trim: true,
      maxlength: [100, 'Goal name cannot exceed 100 characters'],
    },
    targetAmount: {
      type: Number,
      required: [true, 'Target amount is required'],
      min: [1, 'Target amount must be at least 1'],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    icon: {
      type: String,
      default: '🎯',
    },
    color: {
      type: String,
      default: '#6366f1',
    },
    milestones: [milestoneSchema],
    isCompleted: {
      type: Boolean,
      default: false,
    },
    completedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

savingsGoalSchema.virtual('progress').get(function () {
  return this.targetAmount > 0
    ? Math.min(Math.round((this.currentAmount / this.targetAmount) * 100), 100)
    : 0;
});

savingsGoalSchema.set('toJSON', { virtuals: true });
savingsGoalSchema.set('toObject', { virtuals: true });

const SavingsGoal = mongoose.model('SavingsGoal', savingsGoalSchema);
export default SavingsGoal;
