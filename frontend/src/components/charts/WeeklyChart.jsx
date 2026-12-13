import { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { subDays, addDays, format, startOfDay } from 'date-fns';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const COLORS = ['#7C3AED', '#8B5CF6', '#A78BFA', '#06B6D4', '#10B981', '#FBBF24', '#EC4899'];

const getLogDayKey = (log) =>
  log.dayKey || format(new Date(log.completedAt), 'yyyy-MM-dd');

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const { value, payload: item } = payload[0];
  const total = item?.scheduled ?? 0;
  return (
    <div style={{
      background: '#1a1a3e', border: '1px solid rgba(255,255,255,0.1)',
      borderRadius: '10px', padding: '10px 14px', fontFamily: 'Outfit',
    }}>
      <p style={{ color: 'rgba(240,240,255,0.6)', fontSize: '12px', marginBottom: '4px' }}>{label}</p>
      <p style={{ color: '#A78BFA', fontWeight: 700, fontSize: '15px' }}>
        {value}/{total} completed
      </p>
    </div>
  );
};

export default function WeeklyChart({ habits = [], logs = [] }) {
  const [weekOffset, setWeekOffset] = useState(0);
  const scheduledCount = habits.length;
  const axisMax = Math.max(scheduledCount, 1);

  // Calculate the Monday of the selected week
  const today = startOfDay(new Date());
  const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday
  const mondayThisWeek = subDays(today, dayOfWeek === 0 ? 6 : dayOfWeek - 1);
  const selectedMonday = addDays(mondayThisWeek, weekOffset * 7);

  // Get week range
  const weekStart = format(selectedMonday, 'MMM d');
  const weekEnd = format(addDays(selectedMonday, 6), 'MMM d');
  const isCurrentWeek = weekOffset === 0;

  const logsByDay = logs.reduce((acc, log) => {
    const key = getLogDayKey(log);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});

  const data = DAYS.map((day, i) => {
    const currentDayKey = format(addDays(selectedMonday, i), 'yyyy-MM-dd');
    const completedCount = logsByDay[currentDayKey] || 0;
    return {
      day,
      completed: scheduledCount > 0 ? Math.min(completedCount, scheduledCount) : completedCount,
      scheduled: scheduledCount,
      fill: COLORS[i],
    };
  });

  const handlePrevWeek = () => setWeekOffset((prev) => prev - 1);
  const handleNextWeek = () => setWeekOffset((prev) => prev + 1);

  return (
    <div className="glass-card chart-card">
      <div className="chart-header">
        <h3 style={{ fontWeight: 700, fontSize: '16px' }}>📊 Weekly Progress</h3>
        <div className="chart-controls">
          <button type="button" onClick={handlePrevWeek} style={{
            background: 'rgba(6,182,212,0.15)', border: 'none', color: '#06B6D4',
            borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600
          }}>
            ← Prev
          </button>
          <span style={{
            fontSize: '11px', padding: '4px 10px', borderRadius: '20px',
            background: isCurrentWeek ? 'rgba(34,197,94,0.15)' : 'rgba(6,182,212,0.15)',
            color: isCurrentWeek ? '#22C55E' : '#06B6D4',
            fontWeight: 600, letterSpacing: '0.5px', minWidth: '96px', textAlign: 'center'
          }}>
            {weekStart} - {weekEnd}
          </span>
          <button type="button" onClick={handleNextWeek} style={{
            background: 'rgba(6,182,212,0.15)', border: 'none', color: '#06B6D4',
            borderRadius: '6px', padding: '6px 10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600
          }}>
            Next →
          </button>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} barSize={32} barCategoryGap="20%">
          <XAxis dataKey="day" stroke="rgba(240,240,255,0.4)" tick={{ fontFamily: 'Outfit', fontSize: 12 }} />
          <YAxis
            stroke="rgba(240,240,255,0.4)"
            tick={{ fontFamily: 'Outfit', fontSize: 12 }}
            allowDecimals={false}
            domain={[0, axisMax]}
          />
          <Tooltip content={<CustomTooltip />} />
          <Bar
            dataKey="completed"
            radius={[6, 6, 0, 0]}
            fill="#EC4899"
            minPointSize={4}
            background={{ fill: 'rgba(255,255,255,0.14)' }}
          >
            {data.map((entry, i) => <Cell key={i} fill={entry.fill} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

