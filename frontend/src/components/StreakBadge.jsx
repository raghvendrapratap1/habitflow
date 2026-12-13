import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import api from '../api/axios';

export default function StreakBadge({ habitId, color = '#7C3AED', onLoaded, refreshKey = 0 }) {
  const [streaks, setStreaks] = useState({ currentStreak: 0, longestStreak: 0, isDoneToday: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!habitId) return;
    let cancelled = false;
    const dayKey = format(new Date(), 'yyyy-MM-dd');

    api.get(`/logs/${habitId}/streaks`, { params: { dayKey } })
      .then((res) => {
        if (cancelled) return;
        setStreaks(res.data);
        setLoading(false);
        if (onLoaded) onLoaded(res.data.isDoneToday);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [habitId, onLoaded, refreshKey]);

  if (loading) return <div style={{ width: '80px' }}></div>;

  return (
    <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: streaks.currentStreak > 0 ? color : 'var(--text-secondary)' }} title="Current Streak">
        <span style={{ fontSize: '14px' }}>🔥</span>
        <span style={{ fontWeight: 700, fontSize: '14px' }}>{streaks.currentStreak}</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: streaks.longestStreak > 0 ? '#FBBF24' : 'var(--text-secondary)' }} title="Longest Streak">
        <span style={{ fontSize: '14px' }}>🏆</span>
        <span style={{ fontWeight: 700, fontSize: '14px' }}>{streaks.longestStreak}</span>
      </div>
    </div>
  );
}