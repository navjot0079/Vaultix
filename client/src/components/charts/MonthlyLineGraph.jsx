import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="px-4 py-3 rounded-xl shadow-lg text-sm"
        style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
        <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>{label}</p>
        {payload.map((p, i) => (
          <p key={i} style={{ color: p.color }}>
            {p.name}: ₹{p.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

const MonthlyLineGraph = ({ data = [] }) => {
  const chartData = data.length > 0 ? data : [
    { month: 'Jan', spending: 32000 },
    { month: 'Feb', spending: 28000 },
    { month: 'Mar', spending: 35000 },
    { month: 'Apr', spending: 30000 },
    { month: 'May', spending: 38000 },
    { month: 'Jun', spending: 33000 },
    { month: 'Jul', spending: 29000 },
    { month: 'Aug', spending: 36000 },
    { month: 'Sep', spending: 31000 },
    { month: 'Oct', spending: 34000 },
    { month: 'Nov', spending: 37000 },
    { month: 'Dec', spending: 40000 },
  ];

  return (
    <div className="rounded-2xl p-6" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>
      <h3 className="text-lg font-display font-bold mb-4" style={{ color: 'var(--text-primary)' }}>
        Monthly Spending Trend
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData}>
            <defs>
              <linearGradient id="spendingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8FB938" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#8FB938" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
            <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
            <Tooltip content={<CustomTooltip />} />
            <Line
              type="monotone"
              dataKey="spending"
              name="Spending"
              stroke="#8FB938"
              strokeWidth={3}
              dot={{ r: 4, fill: '#8FB938', strokeWidth: 2, stroke: '#fff' }}
              activeDot={{ r: 6, fill: '#8FB938', strokeWidth: 2, stroke: '#fff' }}
              animationDuration={1500}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default MonthlyLineGraph;
