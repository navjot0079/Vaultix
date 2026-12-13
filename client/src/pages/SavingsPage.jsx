import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineFlag,
  HiOutlinePlus,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineCurrencyRupee,
} from 'react-icons/hi2';
import api from '../services/api.js';
import Modal from '../components/ui/Modal.jsx';
import Input from '../components/ui/Input.jsx';
import Button from '../components/ui/Button.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const ICONS = ['🎯', '🏠', '🚗', '✈️', '💻', '📱', '🎓', '💍', '👶', '🏋️', '📚', '🎸', '🎮', '💰', '🏖️'];
const COLORS = ['#C5F36B', '#8FB938', '#A6C85C', '#7D9B6B', '#708F85', '#82908B', '#C08443', '#B69864', '#8A775D', '#59791D'];

const SavingsPage = () => {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [contributeModal, setContributeModal] = useState(null); // holds goal object
  const [editingGoal, setEditingGoal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [contributeAmount, setContributeAmount] = useState('');
  const [formData, setFormData] = useState({
    name: '', targetAmount: '', deadline: '', icon: '🎯', color: '#8FB938',
  });

  const fetchGoals = useCallback(async () => {
    try {
      const { data } = await api.get('/savings');
      setGoals(data.data.goals || data.data || []);
    } catch { toast.error('Failed to fetch savings goals'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    let active = true;

    api.get('/savings')
      .then(({ data }) => {
        if (active) setGoals(data.data.goals || data.data || []);
      })
      .catch(() => {
        if (active) toast.error('Failed to fetch savings goals');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const refreshGoals = () => {
    setLoading(true);
    fetchGoals();
  };

  const openAddModal = () => {
    setEditingGoal(null);
    setFormData({ name: '', targetAmount: '', deadline: '', icon: '🎯', color: '#8FB938' });
    setModalOpen(true);
  };

  const openEditModal = (goal) => {
    setEditingGoal(goal);
    setFormData({
      name: goal.name, targetAmount: goal.targetAmount,
      deadline: new Date(goal.deadline).toISOString().split('T')[0],
      icon: goal.icon || '🎯', color: goal.color || '#8FB938',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.targetAmount || !formData.deadline) { toast.error('Fill all required fields'); return; }
    setSaving(true);
    try {
      if (editingGoal) {
        await api.put(`/savings/${editingGoal._id}`, { ...formData, targetAmount: parseFloat(formData.targetAmount) });
        toast.success('Goal updated');
      } else {
        await api.post('/savings', { ...formData, targetAmount: parseFloat(formData.targetAmount) });
        toast.success('Goal created! 🎯');
      }
      setModalOpen(false);
      refreshGoals();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleContribute = async (e) => {
    e.preventDefault();
    if (!contributeAmount || parseFloat(contributeAmount) <= 0) { toast.error('Enter a valid amount'); return; }
    setSaving(true);
    try {
      await api.post(`/savings/${contributeModal._id}/contribute`, { amount: parseFloat(contributeAmount) });
      toast.success('Contribution added! 🎉');
      setContributeModal(null);
      setContributeAmount('');
      refreshGoals();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to contribute'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this savings goal?')) return;
    try { await api.delete(`/savings/${id}`); toast.success('Goal deleted'); refreshGoals(); }
    catch { toast.error('Failed to delete'); }
  };

  const formatAmount = (a) => `₹${Number(a).toLocaleString('en-IN')}`;

  const daysUntil = (date) => {
    const diff = new Date(date) - new Date();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    return days;
  };

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>Savings Goals</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Track progress towards your financial goals</p>
        </div>
        <Button icon={HiOutlinePlus} onClick={openAddModal}>New Goal</Button>
      </motion.div>

      {/* Goals Grid */}
      <motion.div variants={staggerItem}>
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="glass-card p-6 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-2xl skeleton" />
                  <div className="flex-1 space-y-2"><div className="h-4 w-3/4 skeleton rounded" /><div className="h-3 w-1/2 skeleton rounded" /></div>
                </div>
                <div className="h-3 w-full skeleton rounded mb-3" />
                <div className="h-8 w-1/2 skeleton rounded" />
              </div>
            ))}
          </div>
        ) : goals.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <div className="text-5xl mb-4">🎯</div>
            <h3 className="text-lg font-display font-bold mb-2" style={{ color: 'var(--text-primary)' }}>No savings goals yet</h3>
            <p className="text-sm mb-4" style={{ color: 'var(--text-tertiary)' }}>Create your first savings goal and start building towards your dreams!</p>
            <Button icon={HiOutlinePlus} onClick={openAddModal}>Create Goal</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {goals.map((goal, i) => {
              const pct = goal.targetAmount > 0 ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100) : 0;
              const days = daysUntil(goal.deadline);
              const isComplete = goal.isCompleted || pct >= 100;
              return (
                <motion.div key={goal._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }} className="glass-card p-6 relative overflow-hidden">
                  {/* Background accent */}
                  <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-15 -translate-y-1/2 translate-x-1/2"
                    style={{ background: goal.color || '#8FB938' }} />

                  {/* Header */}
                  <div className="flex items-start justify-between mb-4 relative">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                        style={{ background: `${goal.color || '#8FB938'}20` }}>
                        {goal.icon || '🎯'}
                      </div>
                      <div>
                        <p className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{goal.name}</p>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                          {isComplete ? '✅ Completed!' : days > 0 ? `${days} days left` : 'Deadline passed'}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => openEditModal(goal)} className="p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-[var(--bg-tertiary)]" style={{ color: 'var(--text-tertiary)' }}>
                        <HiOutlinePencilSquare className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(goal._id)} className="p-1.5 rounded-lg transition-colors cursor-pointer hover:bg-danger-500/10 hover:text-danger-500" style={{ color: 'var(--text-tertiary)' }}>
                        <HiOutlineTrash className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs font-medium mb-1.5">
                      <span style={{ color: goal.color || '#8FB938' }}>{formatAmount(goal.currentAmount)}</span>
                      <span style={{ color: 'var(--text-tertiary)' }}>{formatAmount(goal.targetAmount)}</span>
                    </div>
                    <div className="h-3 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, delay: i * 0.1, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ background: `linear-gradient(90deg, ${goal.color || '#8FB938'}, ${goal.color || '#8FB938'}aa)` }} />
                    </div>
                    <p className="text-xs mt-1 text-right font-bold" style={{ color: goal.color || '#8FB938' }}>{pct.toFixed(0)}%</p>
                  </div>

                  {/* Contribute Button */}
                  {!isComplete && (
                    <Button variant="outline" size="sm" fullWidth icon={HiOutlineCurrencyRupee}
                      onClick={() => { setContributeModal(goal); setContributeAmount(''); }}>
                      Add Contribution
                    </Button>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Add/Edit Goal Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingGoal ? 'Edit Goal' : 'Create Goal'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Goal Name" placeholder="e.g., New Laptop" value={formData.name}
            onChange={(e) => setFormData(f => ({ ...f, name: e.target.value }))} icon={HiOutlineFlag} />
          <Input label="Target Amount (₹)" type="number" placeholder="0.00" value={formData.targetAmount}
            onChange={(e) => setFormData(f => ({ ...f, targetAmount: e.target.value }))} icon={HiOutlineCurrencyRupee} />
          <Input label="Deadline" type="date" value={formData.deadline}
            onChange={(e) => setFormData(f => ({ ...f, deadline: e.target.value }))} />

          {/* Icon Picker */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Icon</label>
            <div className="flex flex-wrap gap-2">
              {ICONS.map(icon => (
                <button key={icon} type="button" onClick={() => setFormData(f => ({ ...f, icon }))}
                  className={`w-10 h-10 rounded-xl text-lg flex items-center justify-center cursor-pointer transition-all ${formData.icon === icon ? 'ring-2 ring-primary-500 scale-110' : ''}`}
                  style={{ background: formData.icon === icon ? 'var(--bg-tertiary)' : 'var(--bg-secondary)' }}>
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color Picker */}
          <div>
            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Color</label>
            <div className="flex flex-wrap gap-2">
              {COLORS.map(color => (
                <button key={color} type="button" onClick={() => setFormData(f => ({ ...f, color }))}
                  className={`w-8 h-8 rounded-full cursor-pointer transition-all ${formData.color === color ? 'ring-2 ring-offset-2 scale-110' : ''}`}
                  style={{ background: color, ringColor: color }} />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" fullWidth isLoading={saving}>{editingGoal ? 'Update' : 'Create'} Goal</Button>
          </div>
        </form>
      </Modal>

      {/* Contribute Modal */}
      <Modal isOpen={!!contributeModal} onClose={() => setContributeModal(null)} title={`Contribute to "${contributeModal?.name}"`} size="sm">
        <form onSubmit={handleContribute} className="space-y-4">
          <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>
            Current: {formatAmount(contributeModal?.currentAmount || 0)} / {formatAmount(contributeModal?.targetAmount || 0)}
          </p>
          <Input label="Contribution Amount (₹)" type="number" placeholder="0.00" value={contributeAmount}
            onChange={(e) => setContributeAmount(e.target.value)} icon={HiOutlineCurrencyRupee} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" fullWidth onClick={() => setContributeModal(null)}>Cancel</Button>
            <Button type="submit" variant="success" fullWidth isLoading={saving}>Add Contribution</Button>
          </div>
        </form>
      </Modal>
    </motion.div>
  );
};

export default SavingsPage;
