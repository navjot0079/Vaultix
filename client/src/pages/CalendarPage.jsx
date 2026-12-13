import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Calendar from 'react-calendar';
import {
  HiOutlineCalendarDays,
} from 'react-icons/hi2';
import api from '../services/api.js';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const categoryEmojis = {
  Food: '🍔', Shopping: '🛒', Bills: '📄', Education: '📚', Entertainment: '🎬',
  Health: '💊', Transport: '🚗', Travel: '✈️', Rent: '🏠', Investment: '📈',
  EMI: '🏦', Gifts: '🎁', Other: '📦',
};

const sourceEmojis = {
  Salary: '💼', Freelancing: '💻', Business: '🏢', Investment: '📈',
  Rental: '🏠', Passive: '💰', Gift: '🎁', Refund: '🔄', Other: '📦',
};

const CalendarPage = () => {
  const [date, setDate] = useState(new Date());
  const [activeMonth, setActiveMonth] = useState(new Date());
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMonthData = async () => {
      try {
        const start = new Date(activeMonth.getFullYear(), activeMonth.getMonth(), 1);
        const end = new Date(activeMonth.getFullYear(), activeMonth.getMonth() + 1, 0, 23, 59, 59);
        const [expRes, incRes] = await Promise.all([
          api.get('/expenses', { params: { startDate: start.toISOString(), endDate: end.toISOString(), limit: 1000 } }),
          api.get('/income', { params: { startDate: start.toISOString(), endDate: end.toISOString(), limit: 1000 } }),
        ]);
        setExpenses(expRes.data.data.expenses || []);
        setIncomes(incRes.data.data.incomes || incRes.data.data.income || []);
      } catch { toast.error('Failed to load calendar data'); }
      finally { setLoading(false); }
    };
    fetchMonthData();
  }, [activeMonth]);

  // Group transactions by date key
  const txByDate = {};
  expenses.forEach(e => {
    const key = new Date(e.date).toDateString();
    txByDate[key] = txByDate[key] || { expenses: [], incomes: [] };
    txByDate[key].expenses.push(e);
  });
  incomes.forEach(i => {
    const key = new Date(i.date).toDateString();
    txByDate[key] = txByDate[key] || { expenses: [], incomes: [] };
    txByDate[key].incomes.push(i);
  });

  const selectedKey = date.toDateString();
  const selectedTx = txByDate[selectedKey] || { expenses: [], incomes: [] };
  const dayExpenseTotal = selectedTx.expenses.reduce((a, e) => a + e.amount, 0);
  const dayIncomeTotal = selectedTx.incomes.reduce((a, i) => a + i.amount, 0);

  const formatAmount = (a) => `₹${Number(a).toLocaleString('en-IN')}`;

  // Tile content to show dots for days with transactions
  const tileContent = ({ date: tileDate, view }) => {
    if (view !== 'month') return null;
    const key = tileDate.toDateString();
    const data = txByDate[key];
    if (!data) return null;
    const hasExp = data.expenses.length > 0;
    const hasInc = data.incomes.length > 0;
    return (
      <div className="flex justify-center gap-1 mt-0.5">
        {hasInc && <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#22c55e' }} />}
        {hasExp && <div className="w-1.5 h-1.5 rounded-full" style={{ background: '#ef4444' }} />}
      </div>
    );
  };

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem}>
        <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>
          <HiOutlineCalendarDays className="inline w-8 h-8 mr-2" style={{ color: '#8FB938' }} />
          Calendar
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>View your transactions by date</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <motion.div variants={staggerItem} className="lg:col-span-2">
          <div className="glass-card p-4">
            {loading && <div className="h-80 skeleton rounded-xl" />}
            <div style={{ display: loading ? 'none' : 'block' }}>
              <Calendar
                value={date}
                onChange={setDate}
                onActiveStartDateChange={({ activeStartDate }) => {
                  setLoading(true);
                  setActiveMonth(activeStartDate);
                }}
                tileContent={tileContent}
              />
            </div>
          </div>
        </motion.div>

        {/* Day Detail */}
        <motion.div variants={staggerItem}>
          <div className="glass-card p-5 sticky top-24">
            <h3 className="text-base font-display font-bold mb-1" style={{ color: 'var(--text-primary)' }}>
              {date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </h3>

            {/* Day Summary */}
            <div className="flex gap-3 my-4">
              <div className="flex-1 p-3 rounded-xl" style={{ background: '#22c55e10' }}>
                <p className="text-xs font-medium" style={{ color: '#22c55e' }}>Income</p>
                <p className="text-lg font-bold" style={{ color: '#22c55e' }}>{formatAmount(dayIncomeTotal)}</p>
              </div>
              <div className="flex-1 p-3 rounded-xl" style={{ background: '#ef444410' }}>
                <p className="text-xs font-medium" style={{ color: '#ef4444' }}>Expenses</p>
                <p className="text-lg font-bold" style={{ color: '#ef4444' }}>{formatAmount(dayExpenseTotal)}</p>
              </div>
            </div>

            {/* Transactions List */}
            <div className="space-y-2 max-h-[50vh] overflow-y-auto">
              {selectedTx.incomes.length === 0 && selectedTx.expenses.length === 0 ? (
                <div className="py-8 text-center">
                  <div className="text-3xl mb-2">📅</div>
                  <p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No transactions on this day</p>
                </div>
              ) : (
                <>
                  {selectedTx.incomes.map(income => (
                    <div key={income._id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: '#22c55e20' }}>
                        {sourceEmojis[income.source] || '💰'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{income.description || income.source}</p>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{income.source}</p>
                      </div>
                      <span className="text-sm font-bold text-success-500">+{formatAmount(income.amount)}</span>
                    </div>
                  ))}
                  {selectedTx.expenses.map(expense => (
                    <div key={expense._id} className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)' }}>
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm" style={{ background: '#ef444420' }}>
                        {categoryEmojis[expense.category] || '📦'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>{expense.description || expense.category}</p>
                        <p className="text-xs" style={{ color: 'var(--text-tertiary)' }}>{expense.category}</p>
                      </div>
                      <span className="text-sm font-bold text-danger-500">-{formatAmount(expense.amount)}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default CalendarPage;
