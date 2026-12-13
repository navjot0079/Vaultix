import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  HiOutlineChartPie,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
  HiOutlineBanknotes,
  HiOutlineCalendarDays,
} from 'react-icons/hi2';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import api from '../services/api.js';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const TIME_RANGES = [
  { value: 'month', label: 'This Month' },
  { value: '3months', label: 'Last 3 Months' },
  { value: '6months', label: 'Last 6 Months' },
  { value: 'year', label: 'This Year' },
];

const CHART_COLORS = ['#8FB938', '#C08443', '#82908B', '#7D9B6B', '#708F85', '#BA7860', '#A6C85C', '#B69864', '#c97064', '#8A775D', '#8F967F', '#59791D', '#777D73'];

const categoryEmojis = {
  Food: '🍔', Shopping: '🛒', Bills: '📄', Education: '📚', Entertainment: '🎬',
  Health: '💊', Transport: '🚗', Travel: '✈️', Rent: '🏠', Investment: '📈',
  EMI: '🏦', Gifts: '🎁', Other: '📦',
};

const formatAmount = (amount) => `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="p-3 rounded-xl shadow-lg border" style={{ background: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <p className="text-xs font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{label}</p>
      {payload.map((item, index) => (
        <p key={index} className="text-xs" style={{ color: item.color }}>{item.name}: {formatAmount(item.value)}</p>
      ))}
    </div>
  );
};

const AnalyticsPage = () => {
  const [range, setRange] = useState('month');
  const [loading, setLoading] = useState(true);
  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const now = new Date();
        let startDate;
        switch (range) {
          case 'month': startDate = new Date(now.getFullYear(), now.getMonth(), 1); break;
          case '3months': startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1); break;
          case '6months': startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1); break;
          case 'year': startDate = new Date(now.getFullYear(), 0, 1); break;
          default: startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        const [expRes, incRes] = await Promise.all([
          api.get('/expenses', { params: { startDate: startDate.toISOString(), limit: 5000 } }),
          api.get('/income', { params: { startDate: startDate.toISOString(), limit: 5000 } }),
        ]);
        setExpenses(expRes.data.data.expenses || []);
        setIncomes(incRes.data.data.incomes || incRes.data.data.income || []);
      } catch { toast.error('Failed to load analytics'); }
      finally { setLoading(false); }
    };
    fetchData();
  }, [range]);

  // Summary stats
  const totalIncome = incomes.reduce((a, i) => a + i.amount, 0);
  const totalExpenses = expenses.reduce((a, e) => a + e.amount, 0);
  const netSavings = totalIncome - totalExpenses;
  const days = range === 'month' ? 30 : range === '3months' ? 90 : range === '6months' ? 180 : 365;
  const avgDaily = totalExpenses / days;

  // Category breakdown
  const categoryData = Object.entries(
    expenses.reduce((acc, e) => { acc[e.category] = (acc[e.category] || 0) + e.amount; return acc; }, {})
  ).map(([name, value], i) => ({ name, value, color: CHART_COLORS[i % CHART_COLORS.length] }))
    .sort((a, b) => b.value - a.value);

  // Monthly trend
  const monthlyMap = {};
  expenses.forEach(e => {
    const key = new Date(e.date).toLocaleString('en-IN', { month: 'short', year: '2-digit' });
    monthlyMap[key] = monthlyMap[key] || { month: key, expenses: 0, income: 0 };
    monthlyMap[key].expenses += e.amount;
  });
  incomes.forEach(i => {
    const key = new Date(i.date).toLocaleString('en-IN', { month: 'short', year: '2-digit' });
    monthlyMap[key] = monthlyMap[key] || { month: key, expenses: 0, income: 0 };
    monthlyMap[key].income += i.amount;
  });
  const monthlyData = Object.values(monthlyMap).sort((a, b) => {
    const [am, ay] = a.month.split(' ');
    const [bm, by] = b.month.split(' ');
    return ay === by ? new Date(`${am} 1, 2000`) - new Date(`${bm} 1, 2000`) : parseInt(ay) - parseInt(by);
  });

  const stats = [
    { label: 'Total Income', value: totalIncome, icon: HiOutlineArrowTrendingUp, color: '#22c55e', gradient: 'linear-gradient(135deg, #22c55e, #16a34a)' },
    { label: 'Total Expenses', value: totalExpenses, icon: HiOutlineArrowTrendingDown, color: '#ef4444', gradient: 'linear-gradient(135deg, #ef4444, #dc2626)' },
    { label: 'Net Savings', value: netSavings, icon: HiOutlineBanknotes, color: netSavings >= 0 ? '#8FB938' : '#ef4444', gradient: 'linear-gradient(135deg, #8FB938, #59791D)' },
    { label: 'Avg Daily Spend', value: avgDaily, icon: HiOutlineCalendarDays, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
  ];

  return (
    <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-6">
      {/* Header */}
      <motion.div variants={staggerItem} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold" style={{ color: 'var(--text-primary)' }}>Analytics</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>Deep insights into your finances</p>
        </div>
        <div className="flex gap-2">
          {TIME_RANGES.map(r => (
            <button key={r.value} onClick={() => { setLoading(true); setRange(r.value); }}
              className="px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer"
              style={{
                background: range === r.value ? '#C5F36B' : 'var(--bg-secondary)',
                color: range === r.value ? '#101110' : 'var(--text-secondary)',
                boxShadow: range === r.value ? '0 4px 12px rgba(197,243,107,0.16)' : 'none',
              }}>
              {r.label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="glass-card p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 rounded-full blur-3xl opacity-20 -translate-y-1/2 translate-x-1/2" style={{ background: s.gradient }} />
            <div className="relative">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3"
                style={{ background: s.gradient, boxShadow: `0 4px 12px ${s.color}30` }}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
              <p className="text-xs font-medium mb-1" style={{ color: 'var(--text-tertiary)' }}>{s.label}</p>
              <p className="text-2xl font-display font-bold" style={{ color: s.color }}>
                {loading ? '...' : formatAmount(s.value)}
              </p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Charts Row 1 */}
      <motion.div variants={staggerItem} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart */}
        <div className="glass-card p-6">
          <h3 className="text-base font-display font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            <HiOutlineChartPie className="inline w-5 h-5 mr-2" style={{ color: '#8FB938' }} />
            Spending by Category
          </h3>
          {loading ? <div className="h-64 skeleton rounded-xl" /> : categoryData.length === 0 ? (
            <div className="h-64 flex items-center justify-center"><p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No expense data</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                  {categoryData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          )}
          {/* Legend */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            {categoryData.slice(0, 6).map(c => (
              <div key={c.name} className="flex items-center gap-2 text-xs">
                <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: c.color }} />
                <span className="truncate" style={{ color: 'var(--text-secondary)' }}>{categoryEmojis[c.name] || ''} {c.name}</span>
                <span className="ml-auto font-semibold" style={{ color: 'var(--text-primary)' }}>{formatAmount(c.value)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="glass-card p-6">
          <h3 className="text-base font-display font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
            Income vs Expenses
          </h3>
          {loading ? <div className="h-64 skeleton rounded-xl" /> : monthlyData.length === 0 ? (
            <div className="h-64 flex items-center justify-center"><p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No data</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={monthlyData} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
                <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income" fill="#22c55e" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} name="Expenses" />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Trend Line */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h3 className="text-base font-display font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Monthly Trend</h3>
        {loading ? <div className="h-64 skeleton rounded-xl" /> : monthlyData.length === 0 ? (
          <div className="h-64 flex items-center justify-center"><p className="text-sm" style={{ color: 'var(--text-tertiary)' }}>No data</p></div>
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} />
              <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Line type="monotone" dataKey="income" stroke="#22c55e" strokeWidth={2} dot={{ r: 4 }} name="Income" />
              <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Expenses" />
            </LineChart>
          </ResponsiveContainer>
        )}
      </motion.div>

      {/* Top Spending Categories */}
      <motion.div variants={staggerItem} className="glass-card p-6">
        <h3 className="text-base font-display font-bold mb-4" style={{ color: 'var(--text-primary)' }}>Top Spending Categories</h3>
        {loading ? (
          <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-10 skeleton rounded-xl" />)}</div>
        ) : categoryData.length === 0 ? (
          <p className="text-sm py-8 text-center" style={{ color: 'var(--text-tertiary)' }}>No expense data</p>
        ) : (
          <div className="space-y-3">
            {categoryData.slice(0, 8).map((cat, i) => {
              const pct = totalExpenses > 0 ? (cat.value / totalExpenses) * 100 : 0;
              return (
                <div key={cat.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{categoryEmojis[cat.name] || '📦'}</span>
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>{pct.toFixed(1)}%</span>
                      <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{formatAmount(cat.value)}</span>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--bg-tertiary)' }}>
                    <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8, delay: i * 0.05 }}
                      className="h-full rounded-full" style={{ background: cat.color }} />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default AnalyticsPage;
