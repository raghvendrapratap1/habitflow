import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { eachDayOfInterval, startOfMonth, endOfMonth, addMonths, subMonths, format } from 'date-fns';

const getLogDayKey = (log) =>
  log.dayKey || format(new Date(log.completedAt), 'yyyy-MM-dd');

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const completed = payload[0]?.value ?? 0;
  const total = payload[0]?.payload?.totalHabits ?? 0;
  return (
    <div style={{
      background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '10px', padding: '10px 14px', fontFamily: 'Outfit',
    }}>
      <p style={{ color: 'rgba(240,240,255,0.6)', fontSize: '12px', marginBottom: '4px' }}>{label}</p>
      <p style={{ color: '#A78BFA', fontWeight: 700, fontSize: '15px' }}>
        {completed}/{total} completed
      </p>
    </div>
  );
};

export default function MonthlyChart({ logs = [], habits = [] }) {
  const scheduledCount = habits.length;
  const axisMax = Math.max(scheduledCount, 1);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // Get start and end of selected month
  const monthStart = startOfMonth(selectedDate);
  const monthEnd = endOfMonth(selectedDate);
  const selectedMonthPrefix = format(selectedDate, 'yyyy-MM');

  // Build days for the selected month with completion counts
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const logsByDay = logs.reduce((acc, log) => {
    const key = getLogDayKey(log);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const data = days.map((day) => {
    const key = format(day, 'yyyy-MM-dd');
    const rawCount = logsByDay[key] || 0;
    const count = scheduledCount > 0 ? Math.min(rawCount, scheduledCount) : rawCount;
    return {
      date: format(day, 'MMM d'),
      completed: count,
      totalHabits: scheduledCount,
    };
  });

  // Calculate stats for the selected month
  const monthLogs = logs.filter((l) => getLogDayKey(l).startsWith(selectedMonthPrefix));
  const activeDays = new Set(monthLogs.map((l) => getLogDayKey(l))).size;

  // Show only every 4th label to avoid crowding
  const tickFormatter = (val, i) => i % 4 === 0 ? val : '';

  const handlePrevMonth = () => setSelectedDate(subMonths(selectedDate, 1));
  const handleNextMonth = () => setSelectedDate(addMonths(selectedDate, 1));
  const isCurrentMonth = selectedMonthPrefix === format(new Date(), 'yyyy-MM');

  return (
    <div className="glass-card chart-card">
      <div className="chart-header">
        <h3 style={{ fontWeight: 700, fontSize: '16px' }}>📈 Monthly Consistency</h3>
        <div className="chart-controls">
          <button type="button" onClick={handlePrevMonth} style={{
            background: 'rgba(6,182,212,0.15)', border: 'none', color: '#06B6D4',
            borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600
          }}>
            ← Prev
          </button>
          <span style={{
            fontSize: '11px', padding: '4px 10px', borderRadius: '20px',
            background: isCurrentMonth ? 'rgba(34,197,94,0.15)' : 'rgba(6,182,212,0.15)',
            color: isCurrentMonth ? '#22C55E' : '#06B6D4',
            fontWeight: 600, letterSpacing: '0.5px', minWidth: '96px', textAlign: 'center'
          }}>
            {format(selectedDate, 'MMMM yyyy')}
          </span>
          <button type="button" onClick={handleNextMonth} style={{
            background: 'rgba(6,182,212,0.15)', border: 'none', color: '#06B6D4',
            borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600
          }}>
            Next →
          </button>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#06B6D4" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis
            dataKey="date" stroke="rgba(240,240,255,0.3)"
            tick={{ fontFamily: 'Outfit', fontSize: 11, fill: 'rgba(240,240,255,0.5)' }}
            tickFormatter={tickFormatter}
          />
          <YAxis
            stroke="rgba(240,240,255,0.3)"
            tick={{ fontFamily: 'Outfit', fontSize: 11, fill: 'rgba(240,240,255,0.5)' }}
            allowDecimals={false}
            domain={[0, axisMax]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone" dataKey="completed"
            stroke="#06B6D4" strokeWidth={2}
            fill="url(#monthGrad)"
            dot={false} activeDot={{ r: 5, fill: '#06B6D4', stroke: '#0a0a1a', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Summary row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: '12px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {[
          { label: 'Total completions', value: monthLogs.length, color: '#06B6D4' },
          { label: 'Active days',       value: activeDays, color: '#10B981' },
          { label: format(selectedDate, 'MMMM'),        value: Math.round((activeDays / days.length) * 100) + '%', color: '#A78BFA' },
        ].map((s, i) => (
          <div key={i} style={{ textAlign: 'center', minWidth: 0 }}>
            <p style={{ fontWeight: 800, fontSize: 'clamp(18px, 4vw, 22px)', color: s.color }}>{s.value}</p>
            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '2px' }}>{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

