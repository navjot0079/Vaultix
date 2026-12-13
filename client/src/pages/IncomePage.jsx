import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineArrowTrendingUp,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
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

const SOURCES = ['Salary', 'Freelancing', 'Business', 'Investment', 'Rental', 'Passive', 'Gift', 'Refund', 'Other'];

const sourceColors = {
  Salary: '#8FB938', Freelancing: '#82908B', Business: '#C08443', Investment: '#71952B',
  Rental: '#708F85', Passive: '#A6C85C', Gift: '#B69864', Refund: '#80927C', Other: '#777D73',
};

const sourceEmojis = {
  Salary: '💼', Freelancing: '💻', Business: '🏢', Investment: '📈',
  Rental: '🏠', Passive: '💰', Gift: '🎁', Refund: '🔄', Other: '📦',
};

const IncomePage = () => {
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1, limit: 10 });
  const [filters, setFilters] = useState({ source: '', search: '', sort: 'newest' });
  const [showFilters, setShowFilters] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    amount: '', source: 'Salary', date: new Date().toISOString().split('T')[0], description: '',
  });

  const fetchIncomes = useCallback(async (page = 1) => {
    try {
      const params = { page, limit: pagination.limit };
      if (filters.source) params.source = filters.source;
      if (filters.search) params.search = filters.search;
      const { data } = await api.get('/income', { params });
      setIncomes(data.data.incomes || data.data.income || []);
      if (data.data.pagination) setPagination(data.data.pagination);
    } catch {
      toast.error('Failed to fetch income');
    } finally { setLoading(false); }
  }, [filters, pagination.limit]);

  useEffect(() => {
    let active = true;
    const params = { page: 1, limit: pagination.limit };
    if (filters.source) params.source = filters.source;
    if (filters.search) params.search = filters.search;

    api.get('/income', { params })
      .then(({ data }) => {
        if (!active) return;
        setIncomes(data.data.incomes || data.data.income || []);
        if (data.data.pagination) setPagination(data.data.pagination);
      })
      .catch(() => {
        if (active) toast.error('Failed to fetch income');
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

  const refreshIncomes = (page) => {
    setLoading(true);
    fetchIncomes(page);
  };

  const openAddModal = () => {
    setEditingIncome(null);
    setFormData({ amount: '', source: 'Salary', date: new Date().toISOString().split('T')[0], description: '' });
    setModalOpen(true);
  };

  const openEditModal = (income) => {
    setEditingIncome(income);
    setFormData({
      amount: income.amount, source: income.source,
      date: new Date(income.date).toISOString().split('T')[0],
      description: income.description || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.amount || parseFloat(formData.amount) <= 0) { toast.error('Enter a valid amount'); return; }
    setSaving(true);
    try {
      if (editingIncome) {
        await api.put(`/income/${editingIncome._id}`, { ...formData, amount: parseFloat(formData.amount) });
        toast.success('Income updated');
      } else {
        await api.post('/income', { ...formData, amount: parseFloat(formData.amount) });
        toast.success('Income added');
      }
      setModalOpen(false);
      refreshIncomes(pagination.page);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this income entry?')) return;
    try { await api.delete(`/income/${id}`); toast.success('Income deleted'); refreshIncomes(pagination.page); }
    catch { toast.error('Failed to delete'); }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const formatAmount = (a) => `₹${Number(a).toLocaleString('en-IN')}`;

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>Income</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Track all your income sources</p>
        </div>
        <Button icon={HiOutlinePlus} onClick={openAddModal}>Add Income</Button>
      </motion.div>

      {/* Filters */}
      <motion.div variants={staggerItem} className="glass-card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5" style={{ color: 'var(--text-tertiary)' }} />
            <input type="text" placeholder="Search income..."
              value={filters.search} onChange={(e) => updateFilters({ search: e.target.value })}
              className="w-full pl-11 pr-4 py-2.5 rounded-xl text-sm outline-none border-2 transition-all duration-200"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}
            />
          </div>
          <Button variant="secondary" icon={HiOutlineFunnel} onClick={() => setShowFilters(!showFilters)}>Filters</Button>
        </div>
        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <div className="flex flex-col sm:flex-row gap-3 mt-3 pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
                <select value={filters.source} onChange={(e) => updateFilters({ source: e.target.value })}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
                  style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}>
                  <option value="">All Sources</option>
                  {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
                <Button variant="ghost" size="sm" onClick={() => updateFilters({ source: '', search: '', sort: 'newest' })}>Clear</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Income List */}
      <motion.div variants={staggerItem} className="space-y-3">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-4 animate-pulse">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl skeleton" />
                <div className="flex-1 space-y-2"><div className="h-4 w-1/3 skeleton rounded" /><div className="h-3 w-1/2 skeleton rounded" /></div>
                <div className="h-6 w-20 skeleton rounded" />
              </div>
            </div>
          ))
        ) : incomes.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4">💰</div>
            <h3 className="text-lg font-display font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No income recorded</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-tertiary)' }}>Start tracking your income by adding your first entry.</p>
            <Button icon={HiOutlinePlus} onClick={openAddModal}>Add Income</Button>
          </div>
        ) : (
          incomes.map((income, i) => (
            <motion.div key={income._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="glass-card p-4 flex items-center gap-4" style={{ cursor: 'default' }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                style={{ background: `${sourceColors[income.source] || '#64748b'}20` }}>
                {sourceEmojis[income.source] || '📦'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--text-primary)' }}>{income.description || income.source}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs px-2 py-0.5 rounded-lg font-medium" style={{ background: `${sourceColors[income.source]}15`, color: sourceColors[income.source] }}>{income.source}</span>
                  <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{formatDate(income.date)}</span>
                </div>
              </div>
              <p className="text-base font-bold text-success-500 whitespace-nowrap">+{formatAmount(income.amount)}</p>
              <div className="flex items-center gap-1">
                <button onClick={() => openEditModal(income)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-tertiary)' }}>
                  <HiOutlinePencilSquare className="w-4 h-4" />
                </button>
                <button onClick={() => handleDelete(income._id)} className="p-2 rounded-lg transition-colors cursor-pointer hover:bg-danger-500/10 hover:text-danger-500" style={{ color: 'var(--text-tertiary)' }}>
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
          <Button variant="ghost" size="sm" icon={HiOutlineChevronLeft} disabled={pagination.page === 1} onClick={() => refreshIncomes(pagination.page - 1)} />
          {Array.from({ length: pagination.pages }, (_, i) => i + 1).slice(Math.max(0, pagination.page - 3), Math.min(pagination.pages, pagination.page + 2)).map(p => (
            <button key={p} onClick={() => refreshIncomes(p)}
              className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all cursor-pointer ${p === pagination.page ? 'text-white' : ''}`}
              style={{ background: p === pagination.page ? '#C5F36B' : 'var(--bg-secondary)', color: p === pagination.page ? '#101110' : 'var(--text-secondary)' }}>
              {p}
            </button>
          ))}
          <Button variant="ghost" size="sm" icon={HiOutlineChevronRight} disabled={pagination.page === pagination.pages} onClick={() => refreshIncomes(pagination.page + 1)} />
        </motion.div>
      )}

      {/* Add/Edit Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingIncome ? 'Edit Income' : 'Add Income'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Amount (₹)" type="number" placeholder="0.00" value={formData.amount}
            onChange={(e) => setFormData(f => ({ ...f, amount: e.target.value }))} icon={HiOutlineArrowTrendingUp} />
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Source</label>
            <select value={formData.source} onChange={(e) => setFormData(f => ({ ...f, source: e.target.value }))}
              className="w-full px-4 py-3 rounded-xl text-sm font-medium border-2 outline-none cursor-pointer"
              style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', borderColor: 'var(--border-color)' }}>
              {SOURCES.map(s => <option key={s} value={s}>{sourceEmojis[s]} {s}</option>)}
            </select>
          </div>
          <Input label="Date" type="date" value={formData.date} onChange={(e) => setFormData(f => ({ ...f, date: e.target.value }))} />
          <Input label="Description" placeholder="Describe this income" value={formData.description}
            onChange={(e) => setFormData(f => ({ ...f, description: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" fullWidth isLoading={saving}>{editingIncome ? 'Update' : 'Add'} Income</Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default IncomePage;
