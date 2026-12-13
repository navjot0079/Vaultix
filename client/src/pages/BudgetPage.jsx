import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineCalculator,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi2';
import api from '../services/api.js';
import Modal from '../components/ui/Modal.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const CATEGORIES = ['Food', 'Shopping', 'Bills', 'Education', 'Entertainment', 'Health', 'Transport', 'Travel', 'Rent', 'Investment', 'EMI', 'Gifts', 'Other'];

const categoryEmojis = {
  Food: '🍔', Shopping: '🛒', Bills: '📄', Education: '📚', Entertainment: '🎬',
  Health: '💊', Transport: '🚗', Travel: '✈️', Rent: '🏠', Investment: '📈',
  EMI: '🏦', Gifts: '🎁', Other: '📦',
};

const categoryColors = {
  Food: '#C08443', Shopping: '#8FB938', Bills: '#8F967F', Education: '#82908B',
  Entertainment: '#BA7860', Health: '#7D9B6B', Transport: '#80927C', Travel: '#708F85',
  Rent: '#8A775D', Investment: '#A6C85C', EMI: '#c97064', Gifts: '#B69864', Other: '#777D73',
};

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const BudgetPage = () => {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ category: 'Food', amount: '' });

  // Also fetch expenses for this month to compare
  const [expenses, setExpenses] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      const startDate = new Date(year, month - 1, 1).toISOString();
      const endDate = new Date(year, month, 0, 23, 59, 59).toISOString();

      const [budgetRes, expenseRes] = await Promise.all([
        api.get('/budgets', { params: { month, year } }),
        api.get('/expenses', { params: { startDate, endDate, limit: 1000 } }),
      ]);

      setBudgets(budgetRes.data.data.budgets || budgetRes.data.data || []);
      setExpenses(expenseRes.data.data.expenses || []);
    } catch {
      toast.error('Failed to fetch budget data');
    } finally { setLoading(false); }
  }, [month, year]);

  useEffect(() => {
    let active = true;
    const startDate = new Date(year, month - 1, 1).toISOString();
    const endDate = new Date(year, month, 0, 23, 59, 59).toISOString();

    Promise.all([
      api.get('/budgets', { params: { month, year } }),
      api.get('/expenses', { params: { startDate, endDate, limit: 1000 } }),
    ])
      .then(([budgetRes, expenseRes]) => {
        if (!active) return;
        setBudgets(budgetRes.data.data.budgets || budgetRes.data.data || []);
        setExpenses(expenseRes.data.data.expenses || []);
      })
      .catch(() => {
        if (active) toast.error('Failed to fetch budget data');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [month, year]);

  // Calculate spent per category
  const spentByCategory = expenses.reduce((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.amount;
    return acc;
  }, {});

  const totalBudgeted = budgets.reduce((acc, b) => acc + b.amount, 0);
  const totalSpent = Object.values(spentByCategory).reduce((a, b) => a + b, 0);

  const prevMonth = () => {
    setLoading(true);
    if (month === 1) { setMonth(12); setYear(y => y - 1); }
    else setMonth(m => m - 1);
  };

  const nextMonth = () => {
    setLoading(true);
    if (month === 12) { setMonth(1); setYear(y => y + 1); }
    else setMonth(m => m + 1);
  };

  const openAddModal = () => {
    setEditingBudget(null);
    // Pick first category that doesn't already have a budget
    const used = budgets.map(b => b.category);
    const available = CATEGORIES.find(c => !used.includes(c)) || 'Food';
    setFormData({ category: available, amount: '' });
    setModalOpen(true);
  };

  const openEditModal = (budget) => {
    setEditingBudget(budget);
    setFormData({ category: budget.category, amount: budget.amount });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    setSaving(true);
    try {
      if (editingBudget) {
        await api.put(`/budgets/${editingBudget._id}`, { ...formData, amount: parseFloat(formData.amount), month, year });
        toast.success('Budget updated');
      } else {
        await api.post('/budgets', { ...formData, amount: parseFloat(formData.amount), month, year });
        toast.success('Budget added');
      }
      setModalOpen(false);
      setLoading(true);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save budget'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this budget?')) return;
    try { await api.delete(`/budgets/${id}`); toast.success('Budget deleted'); setLoading(true); fetchData(); }
    catch { toast.error('Failed to delete'); }
  };

  const formatAmount = (a) => `₹${Number(a).toLocaleString('en-IN')}`;

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>Budget Planner</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Set spending limits for each category</p>
        </div>
        <Button icon={HiOutlinePlus} onClick={openAddModal}>Add Budget</Button>
      </motion.div>

      {/* Month Selector */}
      <motion.div variants={staggerItem} className="glass-card p-4 flex items-center justify-center gap-4">
        <button onClick={prevMonth} className="p-2 rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-secondary)' }}>
          <HiOutlineChevronLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-display font-bold min-w-[200px] text-center" style={{ color: 'var(--text-primary)' }}>
          {MONTHS[month - 1]} {year}
        </h2>
        <button onClick={nextMonth} className="p-2 rounded-xl transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-secondary)' }}>
          <HiOutlineChevronRight className="w-5 h-5" />
        </button>
      </motion.div>

      {/* Summary Cards */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'Total Budgeted', value: totalBudgeted, color: '#8FB938', gradient: 'linear-gradient(135deg, #8FB938, #59791D)' },
          { label: 'Total Spent', value: totalSpent, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)' },
          { label: 'Remaining', value: Math.max(totalBudgeted - totalSpent, 0), color: '#22c55e', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
        ].map(s => (
          <div key={s.label} className="glass-card p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2" style={{ background: s.gradient }} />
            <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-tertiary)' }}>{s.label}</p>
            <p className="text-2xl font-display font-bold" style={{ color: s.color }}>{formatAmount(s.value)}</p>
          </div>
        ))}
      </motion.div>

      {/* Budget Cards */}
      <motion.div variants={staggerItem} className="space-y-3">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-5 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl skeleton" />
                <div className="flex-1 space-y-2"><div className="h-4 w-1/4 skeleton rounded" /><div className="h-2 w-full skeleton rounded mt-2" /></div>
                <div className="h-6 w-24 skeleton rounded" />
              </div>
            </div>
          ))
        ) : budgets.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4">📊</div>
            <h3 className="text-lg font-display font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No budgets set</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-tertiary)' }}>Set category budgets to track your spending limits.</p>
            <Button icon={HiOutlinePlus} onClick={openAddModal}>Set a Budget</Button>
          </div>
        ) : (
          budgets.map((budget, i) => {
            const spent = spentByCategory[budget.category] || 0;
            const pct = budget.amount > 0 ? Math.min((spent / budget.amount) * 100, 100) : 0;
            const isOver = spent > budget.amount;
            return (
              <motion.div key={budget._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="glass-card p-5">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: `${categoryColors[budget.category] || '#64748b'}20` }}>
                    {categoryEmojis[budget.category] || '📦'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{budget.category}</p>
                    <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                      {formatAmount(spent)} of {formatAmount(budget.amount)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold px-2 py-1 rounded-lg ${isOver ? 'bg-danger-500/10 text-danger-500' : 'bg-success-500/10 text-success-500'}`}>
                      {isOver ? 'Over!' : `${formatAmount(budget.amount - spent)} left`}
                    </span>
                    <button onClick={() => openEditModal(budget)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-tertiary)' }}>
                      <HiOutlinePencilSquare className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(budget._id)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-danger-500/10 hover:text-danger-500" style={{ color: 'var(--text-tertiary)' }}>
                      <HiOutlineTrash className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.8, delay: i * 0.1, ease: 'easeOut' }}
                    className="h-full rounded-full"
                    style={{ background: isOver ? 'linear-gradient(90deg, #ef4444, #dc2626)' : `linear-gradient(90deg, ${categoryColors[budget.category]}, ${categoryColors[budget.category]}cc)` }}
                  />
                </div>
                <p className="text-xs mt-1 text-right font-medium" style={{ color: isOver ? '#ef4444' : 'var(--text-tertiary)' }}>
                  {pct.toFixed(0)}%
                </p>
              </motion.div>
            );
          })
        )}
      </motion.div>

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingBudget ? 'Edit Budget' : 'Set Budget'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Category</label>
            <select value={formData.category} onChange={(e) => setFormData(f => ({ ...f, category: e.target.value }))}
              disabled={!!editingBudget}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer disabled:opacity-50"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}>
              {CATEGORIES.map(c => <option key={c} value={c}>{categoryEmojis[c]} {c}</option>)}
            </select>
          </div>
          <Input label="Budget Amount (₹)" type="number" placeholder="0.00" value={formData.amount}
            onChange={(e) => setFormData(f => ({ ...f, amount: e.target.value }))} icon={HiOutlineCalculator} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" fullWidth isLoading={saving}>{editingBudget ? 'Update' : 'Set'} Budget</Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default BudgetPage;
