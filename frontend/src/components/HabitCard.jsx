import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FiTrash2, FiCheck, FiEdit2 } from 'react-icons/fi';
import api from '../api/axios';
import toast from 'react-hot-toast';
import StreakBadge from './StreakBadge';

const COLORS = ['#7C3AED','#EC4899','#06B6D4','#F97316','#10B981','#FBBF24','#EF4444','#8B5CF6'];

export default function HabitCard({ habit, index, onDelete, onRefresh, onEdit }) {
  const color = habit.color || COLORS[index % COLORS.length];
  const [isDoneToday, setIsDoneToday] = useState(false);
  const [streakRefreshKey, setStreakRefreshKey] = useState(0);

  const handleStatsLoaded = useCallback((doneStatus) => {
    setIsDoneToday(doneStatus);
  }, []);

  const handleComplete = async () => {
    try {
      const res = await api.post(`/logs/${habit._id}/complete`);
      const currentlyDone = res.data.isDoneToday;
      setIsDoneToday(currentlyDone);
      setStreakRefreshKey((k) => k + 1);

      if (currentlyDone) {
        toast.success(`${habit.icon} Habit marked complete!`);
      } else {
        toast.success(`${habit.icon} Habit unmarked!`);
      }
      onRefresh();
    } catch {
      toast.error('Failed to update habit status!');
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
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1 }}>
        <button 
          onClick={handleComplete}
          style={{
            width: '28px', height: '28px', borderRadius: '50%', flexShrink: 0,
            border: `2px solid ${isDoneToday ? color : 'rgba(255,255,255,0.2)'}`,
            background: isDoneToday ? color : 'transparent',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all 0.2s',
            color: 'white'
          }}
        >
          {isDoneToday && <FiCheck size={16} />}
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '24px' }}>{habit.icon || '⭐'}</span>
          <div>
            <h3 style={{ 
              fontWeight: 600, fontSize: '16px', marginBottom: '2px',
              textDecoration: isDoneToday ? 'line-through' : 'none',
              color: isDoneToday ? 'var(--text-secondary)' : 'var(--text-primary)',
              transition: 'all 0.2s'
            }}>
              {habit.name}
            </h3>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span style={{
                fontSize: '10px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px',
                color: color
              }}>
                {habit.frequency}
              </span>
              {habit.description && (
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                  • {habit.description}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Stats & Actions */}
      <div className="habit-stats-actions" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        <StreakBadge habitId={habit._id} color={color} onLoaded={handleStatsLoaded} refreshKey={streakRefreshKey} />

        <div style={{ display: 'flex', gap: '8px', opacity: 0.6 }}>
          <button onClick={() => onEdit(habit)} style={{
            background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '4px'
          }}>
            <FiEdit2 size={16} />
          </button>
          <button onClick={() => onDelete(habit._id)} style={{
            background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', padding: '4px'
          }}>
            <FiTrash2 size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}