import { useState } from 'react';
import { motion } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import {
  HiOutlineCog6Tooth,
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineComputerDesktop,
  HiOutlineCurrencyRupee,
  HiOutlineBellAlert,
  HiOutlineTrash,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';
import api from '../services/api.js';
import { useTheme } from '../context/useTheme.js';
import { updateProfile, logout } from '../redux/slices/authSlice.js';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const CURRENCIES = [
  { value: 'INR', label: '₹ Indian Rupee (INR)', symbol: '₹' },
  { value: 'USD', label: '$ US Dollar (USD)', symbol: '$' },
  { value: 'EUR', label: '€ Euro (EUR)', symbol: '€' },
  { value: 'GBP', label: '£ British Pound (GBP)', symbol: '£' },
  { value: 'JPY', label: '¥ Japanese Yen (JPY)', symbol: '¥' },
];

const DATE_FORMATS = ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'];

const ToggleSwitch = ({ checked, onChange, label, description }) => (
  <div className="flex items-center justify-between py-3">
    <div>
      <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{label}</p>
      {description && <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>{description}</p>}
    </div>
    <button onClick={() => onChange(!checked)}
      className="relative w-11 h-6 rounded-full transition-colors duration-200 cursor-pointer"
      style={{ background: checked ? '#8FB938' : 'var(--bg-tertiary)' }}>
      <motion.div
        animate={{ x: checked ? 20 : 2 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-md" />
    </button>
  </div>
);

const SettingsPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { theme, setTheme } = useTheme();

  const [currency, setCurrency] = useState(user?.currency || 'INR');
  const [dateFormat, setDateFormat] = useState('DD/MM/YYYY');
  const [notifications, setNotifications] = useState({
    budgetExceeded: user?.notificationPrefs?.budgetExceeded ?? true,
    recurringReminder: user?.notificationPrefs?.recurringReminder ?? true,
    savingsGoalCompleted: user?.notificationPrefs?.savingsGoalCompleted ?? true,
    weeklyReport: user?.notificationPrefs?.weeklyReport ?? false,
  });
  const [saving, setSaving] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  const handleSaveCurrency = async () => {
    setSaving(true);
    try {
      await dispatch(updateProfile({ currency })).unwrap();
      toast.success('Currency updated');
    } catch { toast.error('Failed to update currency'); }
    finally { setSaving(false); }
  };

  const handleSaveNotifications = async () => {
    setSaving(true);
    try {
      await dispatch(updateProfile({ notificationPrefs: notifications })).unwrap();
      toast.success('Notification preferences saved');
    } catch { toast.error('Failed to save preferences'); }
    finally { setSaving(false); }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirm !== 'DELETE') { toast.error('Type DELETE to confirm'); return; }
    try {
      await api.delete('/profile/delete-account');
      toast.success('Account deleted');
      dispatch(logout());
    } catch { toast.error('Failed to delete account'); }
  };

  const themeOptions = [
    { value: 'light', label: 'Light', icon: HiOutlineSun, color: '#f59e0b' },
    { value: 'dark', label: 'Dark', icon: HiOutlineMoon, color: '#8FB938' },
    { value: 'system', label: 'System', icon: HiOutlineComputerDesktop, color: '#64748b' },
  ];

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6 max-w-4xl">
      {/* Header */}
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineCog6Tooth className="inline w-8 h-8 mr-2" style={{ color: '#8FB938' }} />
          Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Customize your Vaultix experience</p>
      </motion.div>

      {/* Appearance */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h2 className="text-base font-display font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineSun className="w-5 h-5" style={{ color: '#f59e0b' }} />
          Appearance
        </h2>
        <div className="grid grid-cols-3 gap-3">
          {themeOptions.map(opt => (
            <button key={opt.value} onClick={() => setTheme(opt.value)}
              className="p-4 rounded-xl border-2 transition-all cursor-pointer text-center"
              style={{
                borderColor: theme === opt.value ? '#8FB938' : 'var(--border-color)',
                background: theme === opt.value ? 'rgba(143,185,56,0.08)' : 'var(--bg-secondary)',
                boxShadow: theme === opt.value ? '0 0 0 3px rgba(143,185,56,0.12)' : 'none',
              }}>
              <opt.icon className="w-6 h-6 mx-auto mb-2" style={{ color: theme === opt.value ? '#8FB938' : 'var(--text-tertiary)' }} />
              <span className="text-sm font-medium" style={{ color: theme === opt.value ? '#8FB938' : 'var(--text-secondary)' }}>{opt.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Currency */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h2 className="text-base font-display font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineCurrencyRupee className="w-5 h-5" style={{ color: '#22c55e' }} />
          Currency
        </h2>
        <div className="flex flex-col sm:flex-row gap-3">
          <select value={currency} onChange={(e) => setCurrency(e.target.value)}
            className="flex-1 px-4 py-3 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}>
            {CURRENCIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
          <Button onClick={handleSaveCurrency} isLoading={saving}>Save</Button>
        </div>
      </motion.div>

      {/* Date Format */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h2 className="text-base font-display font-bold mb-4 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineCalendarDays className="w-5 h-5" style={{ color: '#8FB938' }} />
          Date Format
        </h2>
        <div className="flex flex-wrap gap-3">
          {DATE_FORMATS.map(f => (
            <button key={f} onClick={() => setDateFormat(f)}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer"
              style={{
                background: dateFormat === f ? '#C5F36B' : 'var(--bg-secondary)',
                color: dateFormat === f ? '#101110' : 'var(--text-secondary)',
                border: `1px solid ${dateFormat === f ? 'transparent' : 'var(--border-color)'}`,
              }}>
              {f}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Notifications */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h2 className="text-base font-display font-bold mb-2 flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineBellAlert className="w-5 h-5" style={{ color: '#8FB938' }} />
          Notifications
        </h2>
        <div className="divide-y" style={{ borderColor: 'var(--border-color)' }}>
          <ToggleSwitch label="Budget Exceeded Alerts" description="Get notified when you exceed a category budget"
            checked={notifications.budgetExceeded} onChange={(v) => setNotifications(n => ({ ...n, budgetExceeded: v }))} />
          <ToggleSwitch label="Recurring Reminders" description="Reminders for upcoming recurring expenses"
            checked={notifications.recurringReminder} onChange={(v) => setNotifications(n => ({ ...n, recurringReminder: v }))} />
          <ToggleSwitch label="Savings Goal Completed" description="Celebrate when you reach a savings goal"
            checked={notifications.savingsGoalCompleted} onChange={(v) => setNotifications(n => ({ ...n, savingsGoalCompleted: v }))} />
          <ToggleSwitch label="Weekly Report" description="Receive a weekly financial summary"
            checked={notifications.weeklyReport} onChange={(v) => setNotifications(n => ({ ...n, weeklyReport: v }))} />
        </div>
        <div className="mt-4">
          <Button onClick={handleSaveNotifications} isLoading={saving} size="sm">Save Preferences</Button>
        </div>
      </motion.div>

      {/* Danger Zone */}
      <motion.div variants={staggerItem} className="glass-card p-6 border-2" style={{ borderColor: '#ef444430' }}>
        <h2 className="text-base font-display font-bold mb-2 flex items-center gap-2 text-danger-500">
          <HiOutlineTrash className="w-5 h-5" />
          Danger Zone
        </h2>
        <p className="text-sm mb-4" style={{ color: 'var(--text-tertiary)' }}>
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        <Button variant="danger" size="sm" icon={HiOutlineTrash} onClick={() => setDeleteModalOpen(true)}>
          Delete Account
        </Button>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={deleteModalOpen} onClose={() => setDeleteModalOpen(false)} title="Delete Account" size="sm">
        <div className="space-y-4">
          <div className="p-4 rounded-xl bg-danger-500/10 border border-danger-500/20">
            <p className="text-sm text-danger-500 font-medium">⚠️ This will permanently delete your account, all expenses, income, budgets, and savings goals. This cannot be undone.</p>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>
              Type <strong>DELETE</strong> to confirm
            </label>
            <input type="text" value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)}
              placeholder="DELETE"
              className="w-full px-4 py-3 rounded-xl text-sm font-medium border-2 outline-none"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }} />
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="secondary" fullWidth onClick={() => { setDeleteModalOpen(false); setDeleteConfirm(''); }}>Cancel</Button>
            <Button variant="danger" fullWidth onClick={handleDeleteAccount} disabled={deleteConfirm !== 'DELETE'}>Delete Forever</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default SettingsPage;
