import { format, subDays } from 'date-fns';
import { motion } from 'framer-motion';

export default function ActivityHeatmap({ logs = [] }) {
  // Generate last 90 days.
  const days = [];
  for (let i = 89; i >= 0; i--) {
    days.push(subDays(new Date(), i));
  }

  // Count logs per day
  const logCounts = logs.reduce((acc, log) => {
    const d = format(new Date(log.completedAt), 'yyyy-MM-dd');
    acc[d] = (acc[d] || 0) + 1;
    return acc;
  }, {});

  // Calculate Global Streak
  let currentStreak = 0;
  let checkDate = new Date();
  const todayStr = format(checkDate, 'yyyy-MM-dd');
  const yesterdayStr = format(subDays(checkDate, 1), 'yyyy-MM-dd');

  // If today has no logs, but yesterday does, the streak is still alive!
  if (!logCounts[todayStr] && logCounts[yesterdayStr]) {
    checkDate = subDays(checkDate, 1);
  }

  // Count backwards
  for (let i = 0; i < 90; i++) {
    const d = format(subDays(checkDate, i), 'yyyy-MM-dd');
    if (logCounts[d] && logCounts[d] > 0) {
      currentStreak++;
    } else {
      break;
    }
  }

  const getTheme = (count) => {
    if (count === 0) return { bg: 'rgba(255,255,255,0.04)', shadow: 'none', label: 'None' };
    if (count === 1) return { bg: '#06B6D4', shadow: '0 0 10px rgba(6,182,212,0.4)', label: 'A little' };   // Cyan
    if (count === 2) return { bg: '#8B5CF6', shadow: '0 0 10px rgba(139,92,246,0.5)', label: 'Some' };       // Purple
    if (count === 3) return { bg: '#EC4899', shadow: '0 0 12px rgba(236,72,153,0.6)', label: 'A lot' };      // Pink
    return { bg: '#FBBF24', shadow: '0 0 14px rgba(251,191,36,0.8)', label: 'The Best!' };                   // Gold
  };

  return (
    <div className="glass-card" style={{ padding: '28px', position: 'relative', overflow: 'hidden' }}>
      {/* Background glow for the streak */}
      <div style={{
        position: 'absolute', top: '-50px', right: '-50px', width: '150px', height: '150px',
        background: currentStreak > 0 ? '#FBBF24' : 'transparent', opacity: 0.1, filter: 'blur(40px)', pointerEvents: 'none'
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px' }}>
        <h3 style={{ fontWeight: 800, fontSize: '18px', margin: 0 }}>🔥 Activity Pulse</h3>
        
        {/* Streak display */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 600 }}>Global Streak</span>
          <motion.div 
            key={currentStreak}
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
            style={{ 
              background: currentStreak > 0 ? 'rgba(251,191,36,0.15)' : 'rgba(255,255,255,0.05)', 
              border: `1px solid ${currentStreak > 0 ? 'rgba(251,191,36,0.4)' : 'rgba(255,255,255,0.1)'}`,
              padding: '6px 14px', borderRadius: '20px',
              color: currentStreak > 0 ? '#FBBF24' : 'var(--text-secondary)',
              fontWeight: 800, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px',
              boxShadow: currentStreak > 0 ? '0 0 15px rgba(251,191,36,0.2)' : 'none'
            }}
          >
            ⚡ {currentStreak} Day{currentStreak !== 1 ? 's' : ''}
          </motion.div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {days.map((day, i) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const count = logCounts[dateStr] || 0;
          const theme = getTheme(count);
          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.005 }}
              title={`${format(day, 'MMM d, yyyy')}: ${count} habits completed`}
              style={{
                width: '16px', height: '16px', borderRadius: '4px',
                background: theme.bg,
                boxShadow: theme.shadow,
                cursor: 'pointer', transition: 'all 0.2s'
              }}
              onMouseEnter={e => e.target.style.transform = 'scale(1.4)'}
              onMouseLeave={e => e.target.style.transform = 'scale(1)'}
            />
          );
        })}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '24px', fontSize: '12px', color: 'var(--text-secondary)' }}>
        <span style={{ fontWeight: 600 }}>Less</span>
        {[0, 1, 2, 3, 4].map(level => {
          const theme = getTheme(level);
          return (
            <div key={level} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ 
                width: '14px', height: '14px', borderRadius: '3px', 
                background: theme.bg, boxShadow: theme.shadow 
              }} title={theme.label} />
            </div>
          );
        })}
        <span style={{ fontWeight: 600, color: '#FBBF24' }}>The Best!</span>
      </div>
    </div>
  );
}