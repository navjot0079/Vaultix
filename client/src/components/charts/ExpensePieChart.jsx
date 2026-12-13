import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { EXPENSE_CATEGORIES } from '../../constants/categories.js';

const COLORS = EXPENSE_CATEGORIES.map((c) => c.color);

const CustomTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-4 py-3 rounded-xl shadow-lg text-sm"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
      >
        <p className="font-semibold" style={{ color: payload[0].payload.color }}>
          {payload[0].name}
        </p>
        <p style={{ color: 'var(--text-secondary)' }}>
          ₹{payload[0].value.toLocaleString()} ({payload[0].payload.percent}%)
        </p>
      </div>
    );
  }
  return null;
};

const ExpensePieChart = ({ data = [] }) => {
  const chartData = data.length > 0
    ? data
    : [
        { name: 'Food', value: 5000, color: '#f97316' },
        { name: 'Shopping', value: 3500, color: '#8FB938' },
        { name: 'Bills', value: 4000, color: '#8F967F' },
        { name: 'Transport', value: 2000, color: '#80927C' },
        { name: 'Entertainment', value: 1500, color: '#BA7860' },
        { name: 'Other', value: 1000, color: '#64748b' },
      ];

  const total = chartData.reduce((sum, d) => sum + d.value, 0);
  const enrichedData = chartData.map((d) => ({
    ...d,
    percent: ((d.value / total) * 100).toFixed(1),
  }));

  return (
    <div
      className="rounded-2xl p-6"
      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
    >
      <h3
        className="text-lg font-display font-bold mb-4"
        style={{ color: 'var(--text-primary)' }}
      >
        Expense Distribution
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={enrichedData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={90}
              paddingAngle={3}
              dataKey="value"
              animationBegin={0}
              animationDuration={1200}
              animationEasing="ease-out"
            >
              {enrichedData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color || COLORS[index % COLORS.length]}
                  stroke="none"
                />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend
              verticalAlign="bottom"
              iconType="circle"
              iconSize={8}
              formatter={(value) => (
                <span style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ExpensePieChart;
