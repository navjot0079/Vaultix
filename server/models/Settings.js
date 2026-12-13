import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    currency: {
      type: String,
      default: 'INR',
    },
    language: {
      type: String,
      default: 'en',
    },
    theme: {
      type: String,
      enum: ['light', 'dark', 'system'],
      default: 'system',
    },
    dateFormat: {
      type: String,
      default: 'DD/MM/YYYY',
    },
    notifications: {
      budgetExceeded: { type: Boolean, default: true },
      recurringReminder: { type: Boolean, default: true },
      savingsGoalCompleted: { type: Boolean, default: true },
      weeklyReport: { type: Boolean, default: false },
      emailNotifications: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
