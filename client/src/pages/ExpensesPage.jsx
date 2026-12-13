import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineBanknotes,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineDocumentDuplicate,
  HiOutlineMagnifyingGlass,
  HiOutlineFunnel,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
} from 'react-icons/hi2';
import api from '../services/api.js';
import Modal from '../components/ui/Modal.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const CATEGORIES = ['Food', 'Shopping', 'Bills', 'Education', 'Entertainment', 'Health', 'Transport', 'Travel', 'Rent', 'Investment', 'EMI', 'Gifts', 'Other'];
const PAYMENT_METHODS = ['Cash', 'Credit Card', 'Debit Card', 'UPI', 'Net Banking', 'Wallet', 'Other'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highest', label: 'Highest Amount' },
  { value: 'lowest', label: 'Lowest Amount' },
];

const categoryColors = {
  Food: '#C08443', Shopping: '#8FB938', Bills: '#8F967F', Education: '#82908B',
  Entertainment: '#BA7860', Health: '#7D9B6B', Transport: '#80927C', Travel: '#708F85',
  Rent: '#8A775D', Investment: '#A6C85C', EMI: '#c97064', Gifts: '#B69864', Other: '#777D73',
};

const categoryEmojis = {
  Food: '🍔', Shopping: '🛒', Bills: '📄', Education: '📚',
  Entertainment: '🎬', Health: '💊', Transport: '🚗', Travel: '✈️',
  Rent: '🏠', Investment: '📈', EMI: '🏦', Gifts: '🎁', Other: '📦',
};

const ExpensesPage = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 10 });
  const [filters, setFilters] = useState({ category: '', paymentMethod: '', search: '', sort: 'newest' });
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    amount: '', category: 'Food', date: new Date().toISOString().split('T')[0],
    description: '', paymentMethod: 'Cash', notes: '',
  });

  const fetchExpenses = useCallback(async (page = 1) => {
    try {
      const params = { page, limit: pagination.limit, sort: filters.sort };
      if (filters.category) params.category = filters.category;
      if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;
      if (filters.search) params.search = filters.search;
      const { data } = await api.get('/expenses', { params });
      setExpenses(data.data.expenses);
      setPagination(data.data.pagination);
    } catch {
      toast.error('Failed to fetch expenses');
    } finally {
      setLoading(false);
    }
  }, [filters, pagination.limit]);

  useEffect(() => {
    let active = true;
    const params = { page: 1, limit: pagination.limit, sort: filters.sort };
    if (filters.category) params.category = filters.category;
    if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;
    if (filters.search) params.search = filters.search;

    api.get('/expenses', { params })
      .then(({ data }) => {
        if (!active) return;
        setExpenses(data.data.expenses);
        setPagination(data.data.pagination);
      })
      .catch(() => {
        if (active) toast.error('Failed to fetch expenses');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [filters, pagination.limit]);

  const updateFilters = (updates) => {
    setLoading(true);
    setFilters(current => ({ ...current, ...updates }));
  };

  const refreshExpenses = (page) => {
    setLoading(true);
    fetchExpenses(page);
  };

  const openAddModal = () => {
    setEditingExpense(null);
    setFormData({ amount: '', category: 'Food', date: new Date().toISOString().split('T')[0], description: '', paymentMethod: 'Cash', notes: '' });
    setModalOpen(true);
  };

  const openEditModal = (expense) => {
    setEditingExpense(expense);
    setFormData({
      amount: expense.amount, category: expense.category,
      date: new Date(expense.date).toISOString().split('T')[0],
      description: expense.description || '', paymentMethod: expense.paymentMethod || 'Cash',
      notes: expense.notes || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    setSaving(true);
    try {
      if (editingExpense) {
        await api.put(`/expenses/${editingExpense._id}`, { ...formData, amount: parseFloat(formData.amount) });
        toast.success('Expense updated');
      } else {
        await api.post('/expenses', { ...formData, amount: parseFloat(formData.amount) });
        toast.success('Expense added');
      }
      setModalOpen(false);
      refreshExpenses(pagination.page);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save expense');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      toast.success('Expense deleted');
      refreshExpenses(pagination.page);
    } catch { toast.error('Failed to delete'); }
  };

  const handleDuplicate = async (id) => {
    try {
      await api.post(`/expenses/${id}/duplicate`);
      toast.success('Expense duplicated');
      refreshExpenses(pagination.page);
    } catch { toast.error('Failed to duplicate'); }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const formatAmount = (a) => `₹${Number(a).toLocaleString('en-IN')}`;

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>Expenses</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Track and manage your spending</p>
        </div>
        <Button icon={HiOutlinePlus} onClick={openAddModal}>Add Expense</Button>
      </motion.div>

      {/* Filters */}
      <motion.div variants={staggerItem} className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
            <input
              type="text" placeholder="Search expenses..."
              value={filters.search} onChange={(e) => updateFilters({ search: e.target.value })}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm outline-none border-2 transition-all duration-200"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
            />
          </div>
          <Button variant="secondary" icon={HiOutlineFunnel} onClick={() => setShowFilters(!showFilters)}>Filters</Button>
          <select
            value={filters.sort} onChange={(e) => updateFilters({ sort: e.target.value })}
            className="px-4 py-2.5 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
            style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
          >
            {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </div>
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-col sm:flex-row gap-3 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <select
                  value={filters.category} onChange={(e) => updateFilters({ category: e.target.value })}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select
                  value={filters.paymentMethod} onChange={(e) => updateFilters({ paymentMethod: e.target.value })}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
                >
                  <option value="">All Payment Methods</option>
                  {PAYMENT_METHODS.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
                <Button variant="ghost" size="sm" onClick={() => updateFilters({ category: '', paymentMethod: '', search: '', sort: 'newest' })}>Clear</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Expense List */}
      <motion.div variants={staggerItem} className="space-y-3">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl skeleton" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-1/3 skeleton rounded" />
                  <div className="h-3 w-1/2 skeleton rounded" />
                </div>
                <div className="h-6 w-20 skeleton rounded" />
              </div>
            </div>
          ))
        ) : expenses.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4">💸</div>
            <h3 className="text-lg font-display font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No expenses yet</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-tertiary)' }}>Start tracking your spending by adding your first expense.</p>
            <Button icon={HiOutlinePlus} onClick={openAddModal}>Add Expense</Button>
          </div>
        ) : (
          expenses.map((expense, i) => (
            <motion.div
              key={expense._id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-card p-4 flex items-center gap-4"
              style={{ cursor: 'default' }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                style={{ background: `${categoryColors[expense.category] || '#64748b'}20`, }}
              >
                {categoryEmojis[expense.category] || '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>
                  {expense.description || expense.category}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs px-2 py-0.5 rounded-lg font-medium" style={{ background: `${categoryColors[expense.category]}15`, color: categoryColors[expense.category] }}>
                    {expense.category}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{formatDate(expense.date)}</span>
                  {expense.paymentMethod && (
                    <span className="text-xs hidden sm:inline" style={{ color: 'var(--text-tertiary)' }}>• {expense.paymentMethod}</span>
                  )}
                </div>
              </div>
              <p className="text-base font-bold text-danger-500 whitespace-nowrap">-{formatAmount(expense.amount)}</p>
              <div className="flex items-center gap-1">
                <button onClick={() => openEditModal(expense)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-tertiary)' }}>
                  <HiOutlinePencilSquare className="w-4 h-4" />
                </button>
                <button onClick={() => handleDuplicate(expense._id)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-tertiary)' }}>
                  <HiOutlineDocumentDuplicate className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(expense._id)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-danger-500/10 hover:text-danger-500" style={{ color: 'var(--text-tertiary)' }}>
                  <HiOutlineTrash className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Pagination */}
      {pagination.pages > 1 && (
        <motion.div variants={staggerItem} className="flex items-center justify-center gap-2">
          <Button variant="ghost" size="sm" icon={HiOutlineChevronLeft}
            disabled={pagination.page === 1} onClick={() => refreshExpenses(pagination.page - 1)} />
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).slice(
            Math.max(0, pagination.page - 3), Math.min(pagination.pages, pagination.page + 2)
          ).map(p => (
            <button key={p} onClick={() => refreshExpenses(p)}
              className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all cursor-pointer ${p === pagination.page ? 'text-white' : ''}`}
              style={{
                background: p === pagination.page ? '#C5F36B' : 'var(--bg-secondary)',
                color: p === pagination.page ? '#fff' : 'var(--text-secondary)',
              }}
            >{p}</button>
          ))}
          <Button variant="ghost" size="sm" icon={HiOutlineChevronRight}
            disabled={pagination.page === pagination.pages} onClick={() => refreshExpenses(pagination.page + 1)} />
        </motion.div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingExpense ? 'Edit Expense' : 'Add Expense'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Amount (₹)" type="number" placeholder="0.00" value={formData.amount}
            onChange={(e) => setFormData(f => ({ ...f, amount: e.target.value }))} icon={HiOutlineBanknotes} />
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Category</label>
            <select value={formData.category} onChange={(e) => setFormData(f => ({ ...f, category: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
            >
              {CATEGORIES.map(c => <option key={c} value={c}>{categoryEmojis[c]} {c}</option>)}
            </select>
          </div>
          <Input label="Date" type="date" value={formData.date}
            onChange={(e) => setFormData(f => ({ ...f, date: e.target.value }))} />
          <Input label="Description" placeholder="What did you spend on?" value={formData.description}
            onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))} />
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Payment Method</label>
            <select value={formData.paymentMethod} onChange={(e) => setFormData(f => ({ ...f, paymentMethod: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
            >
              {PAYMENT_METHODS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <Input label="Notes (optional)" placeholder="Additional notes" value={formData.notes}
            onChange={(e) => setFormData(f => ({ ...f, notes: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" fullWidth isLoading={saving}>{editingExpense ? 'Update' : 'Add'} Expense</Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default ExpensesPage;
