import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import { FiTrash2, FiCheck, FiEdit2 } from 'react-icons/fi';
import api from '../api/axios';
import toast from 'react-hot-toast';
import StreakBadge from './StreakBadge';

const COLORS = ['#7C3AED','#EC4899','#06B6D4','#F97316','#10B981','#FBBF24','#EF4444','#8B5CF6'];

export default function HabitCard({ habit, index, onDelete, onRefresh, onEdit }) {
  const color = habit.color || COLORS[index % COLORS.length];
  const [isDoneToday, setIsDoneToday] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [streakRefreshKey, setStreakRefreshKey] = useState(0);

  const handleStatsLoaded = useCallback((doneStatus) => {
    setIsDoneToday(doneStatus);
  }, []);

  const handleComplete = async () => {
    if (isToggling) return;
    setIsToggling(true);
    try {
      const dayKey = format(new Date(), 'yyyy-MM-dd');
      const res = await api.post(`/logs/${habit._id}/complete`, { dayKey });
      const currentlyDone = res.data.isDoneToday;
      setIsDoneToday(currentlyDone);
      setStreakRefreshKey((k) => k + 1);

      if (currentlyDone) {
        toast.success(`${habit.icon} Habit marked complete!`);
      } else {
        toast.success(`${habit.icon} Habit unmarked!`);
      }
      onRefresh();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to update habit status!');
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="glass-card habit-row"
      style={{ 
        padding: '16px 20px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        gap: '16px',
        marginBottom: '12px',
        borderLeft: `4px solid ${color}`
      }}
    >
      {/* Checkbox & Info */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: 0, width: '100%' }}>
        <button 
          type="button"
          onClick={handleComplete}
          disabled={isToggling}
          aria-label={isDoneToday ? `Unmark ${habit.name}` : `Mark ${habit.name} complete`}
          style={{
            width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
            border: `2px solid ${isDoneToday ? color : 'rgba(255,255,255,0.2)'}`,
            background: isDoneToday ? color : 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: isToggling ? 'wait' : 'pointer', transition: 'all 0.2s',
            color: 'white',
            opacity: isToggling ? 0.6 : 1,
          }}
        >
          {isDoneToday && <FiCheck size={16} />}
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0, flex: 1 }}>
          <span style={{ fontSize: '24px', flexShrink: 0 }}>{habit.icon || '⭐'}</span>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h3 style={{ 
              fontWeight: 600, fontSize: '16px', marginBottom: '2px',
              textDecoration: isDoneToday ? 'line-through' : 'none',
              color: isDoneToday ? 'var(--text-secondary)' : 'var(--text-primary)',
              transition: 'all 0.2s',
              wordBreak: 'break-word',
            }}>
              {habit.name}
            </h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              <span style={{
                fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px',
                color: color
              }}>
                {habit.frequency}
              </span>
              {habit.description && (
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', wordBreak: 'break-word' }}>
                  • {habit.description}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats & Actions */}
      <div className="habit-stats-actions" style={{ display: 'flex', alignItems: 'center', gap: '24px', flexShrink: 0 }}>
        <StreakBadge habitId={habit._id} color={color} onLoaded={handleStatsLoaded} refreshKey={streakRefreshKey} />

        <div style={{ display: 'flex', gap: '6px', opacity: 0.8 }}>
          <button type="button" onClick={() => onEdit(habit)} aria-label={`Edit ${habit.name}`} style={{
            background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '6px'
          }}>
            <FiEdit2 size={16} />
          </button>
          <button type="button" onClick={() => onDelete(habit._id)} aria-label={`Delete ${habit.name}`} style={{
            background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '6px'
          }}>
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}