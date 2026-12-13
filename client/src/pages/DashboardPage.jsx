import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  HiOutlineBanknotes,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
  HiOutlineWallet,
  HiOutlineCalculator,
  HiOutlineShoppingCart,
  HiOutlineCalendarDays,
  HiOutlineChartBar,
} from 'react-icons/hi2';
import api from '../services/api.js';
import StatCard from '../components/dashboard/StatCard.jsx';
import RecentTransactions from '../components/dashboard/RecentTransactions.jsx';
import ExpensePieChart from '../components/charts/ExpensePieChart.jsx';
import IncomeExpenseBarChart from '../components/charts/IncomeExpenseBarChart.jsx';
import MonthlyLineGraph from '../components/charts/MonthlyLineGraph.jsx';
import { staggerContainer, staggerItem } from '../animations/pageTransitions.js';

const categoryColors = {
  Food: '#C08443', Shopping: '#8FB938', Bills: '#8F967F', Education: '#82908B',
  Entertainment: '#BA7860', Health: '#7D9B6B', Transport: '#80927C', Travel: '#708F85',
  Rent: '#8A775D', Investment: '#A6C85C', EMI: '#c97064', Gifts: '#B69864', Other: '#777D73',
};

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const { data: res } = await api.get('/dashboard/stats');
        setData(res.data);
      } catch {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  // Build stats array from API data
  const stats = data
    ? [
        {
          title: 'Total Balance',
          value: data.totalBalance || 0,
          icon: HiOutlineWallet,
          trend: data.totalBalance >= 0 ? 'up' : 'down',
          gradient: 'linear-gradient(135deg, #8FB938, #59791D)',
        },
        {
          title: 'Total Income',
          value: data.totalIncome || 0,
          icon: HiOutlineArrowTrendingUp,
          trend: 'up',
          gradient: 'linear-gradient(135deg, #22c55e, #16a34a)',
        },
        {
          title: 'Total Expenses',
          value: data.totalExpense || 0,
          icon: HiOutlineArrowTrendingDown,
          trend: data.expenseTrend > 0 ? 'up' : 'down',
          trendValue: Math.abs(data.expenseTrend || 0),
          gradient: 'linear-gradient(135deg, #ef4444, #dc2626)',
        },
        {
          title: 'Savings',
          value: data.totalSavings || 0,
          icon: HiOutlineBanknotes,
          gradient: 'linear-gradient(135deg, #f59e0b, #d97706)',
        },
        {
          title: 'Monthly Budget',
          value: data.monthlyBudget || 0,
          icon: HiOutlineCalculator,
          gradient: 'linear-gradient(135deg, #8FB938, #59791D)',
        },
        {
          title: 'Remaining Budget',
          value: Math.max(data.remainingBudget || 0, 0),
          icon: HiOutlineChartBar,
          trend: (data.remainingBudget || 0) >= 0 ? 'up' : 'down',
          gradient: 'linear-gradient(135deg, #708F85, #4F6F65)',
        },
        {
          title: "Today's Spending",
          value: data.todaySpending || 0,
          icon: HiOutlineShoppingCart,
          gradient: 'linear-gradient(135deg, #C08443, #8A5E32)',
        },
        {
          title: 'Weekly Spending',
          value: data.weeklySpending || 0,
          icon: HiOutlineCalendarDays,
          gradient: 'linear-gradient(135deg, #82908B, #5E6A65)',
        },
      ]
    : [];

  // Map category expenses for pie chart
  const pieData = (data?.categoryExpenses || []).map((c, i) => ({
    name: c.name,
    value: c.value,
    color: categoryColors[c.name] || Object.values(categoryColors)[i % Object.values(categoryColors).length],
  }));

  // Map chart data for bar chart
  const barData = (data?.chartData || []).map((d) => ({
    month: d.month,
    income: d.income,
    expense: d.expense,
  }));

  // Map chart data for line graph (spending trend)
  const lineData = (data?.chartData || []).map((d) => ({
    month: d.month,
    spending: d.expense,
  }));

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="space-y-6"
    >
      {/* Page Title */}
      <motion.div variants={staggerItem}>
        <h1
          className="text-2xl md:text-3xl font-display font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          Dashboard
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-tertiary)' }}>
          Your financial overview at a glance
        </p>
      </motion.div>

      {/* Stat Cards Grid */}
      <motion.div
        variants={staggerItem}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        {loading
          ? Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl skeleton" />
                </div>
                <div className="h-3 w-1/2 skeleton rounded mb-2" />
                <div className="h-6 w-3/4 skeleton rounded" />
              </div>
            ))
          : stats.map((stat, index) => (
              <StatCard key={stat.title} {...stat} delay={index * 0.1} />
            ))}
      </motion.div>

      {/* Charts Row */}
      <motion.div
        variants={staggerItem}
        className="grid grid-cols-1 lg:grid-cols-2 gap-6"
      >
        {loading ? (
          <>
            <div className="rounded-2xl p-6 skeleton h-80" style={{ background: 'var(--bg-card)' }} />
            <div className="rounded-2xl p-6 skeleton h-80" style={{ background: 'var(--bg-card)' }} />
          </>
        ) : (
          <>
            <ExpensePieChart data={pieData} />
            <IncomeExpenseBarChart data={barData} />
          </>
        )}
      </motion.div>

      {/* Bottom Row */}
      <motion.div
        variants={staggerItem}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        <div className="lg:col-span-2">
          {loading ? (
            <div className="rounded-2xl p-6 skeleton h-80" style={{ background: 'var(--bg-card)' }} />
          ) : (
            <MonthlyLineGraph data={lineData} />
          )}
        </div>
        {loading ? (
          <div className="rounded-2xl p-6 skeleton h-80" style={{ background: 'var(--bg-card)' }} />
        ) : (
          <RecentTransactions
            transactions={data?.recentTransactions || []}
            currency={user?.currency}
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export default DashboardPage;
