import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { fetchHabits, deleteHabit } from '../features/habits/habitsSlice';
import api from '../api/axios';
import HabitCard    from '../components/HabitCard';
import WeeklyChart  from '../components/charts/WeeklyChart';
import MonthlyChart from '../components/charts/MonthlyChart';
import ActivityHeatmap from '../components/charts/ActivityHeatmap';
import Navbar       from '../components/Navbar';
import HabitForm    from '../components/HabitForm';
import { format } from 'date-fns';

const DAILY_QUOTES = [
  { content: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Aristotle' },
  { content: 'Success is the product of daily habits—not once-in-a-lifetime transformations.', author: 'James Clear' },
  { content: 'Small daily improvements over time lead to stunning results.', author: 'Robin Sharma' },
  { content: 'Motivation is what gets you started. Habit is what keeps you going.', author: 'Jim Ryun' },
  { content: 'First forget inspiration. Habit is more dependable.', author: 'Octavia Butler' },
  { content: 'You do not rise to the level of your goals. You fall to the level of your systems.', author: 'James Clear' },
  { content: 'Chains of habit are too light to be felt until they are too heavy to be broken.', author: 'Warren Buffett' },
];

const getDailyQuote = () => {
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24)) % DAILY_QUOTES.length;
  return DAILY_QUOTES[dayIndex];
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const { items: habits, loading, error } = useSelector((s) => s.habits);
  const [showForm, setShowForm] = useState(false);
  const [editHabitData, setEditHabitData] = useState(null);
  const [allLogs, setAllLogs] = useState([]);
  const [quote] = useState(getDailyQuote);

  const loadAllLogs = useCallback(async () => {
    try {
      const res = await api.get('/logs');
      setAllLogs(res.data.logs || []);
    } catch (err) {
      console.error('Failed to fetch logs', err);
    }
  }, []);

  useEffect(() => {
    let active = true;
    dispatch(fetchHabits());
    api.get('/logs')
      .then((res) => {
        if (active) setAllLogs(res.data.logs || []);
      })
      .catch((err) => {
        console.error('Failed to fetch logs', err);
      });
    return () => { active = false; };
  }, [dispatch]);

  const handleEdit = (habit) => {
    setEditHabitData(habit);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    const res = await dispatch(deleteHabit(id));
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Habit removed');
      loadAllLogs();
    } else {
      toast.error(res.payload || 'Failed to delete habit');
    }
  };

  return (
    <div style={{ minHeight:'100vh', padding:'0' }}>

      <Navbar />

      <div className="dashboard-container">
        {/* Header */}
        <div className="header-actions" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'32px', flexWrap:'wrap', gap:'16px' }}>
          <div>
            <h1 className="dashboard-title">Your Habits</h1>
            <p style={{ color:'var(--text-secondary)', marginBottom:'6px' }}>{habits.length} habits tracked • Keep the streak alive! 🔥</p>
            <p style={{ color:'rgba(134,239,172,0.9)', fontSize:'14px' }}>Today is {format(new Date(), 'do MMM yyyy')}</p>
          </div>
          <button className="btn-glow" onClick={() => {
            setEditHabitData(null);
            setShowForm(p => !p);
          }}>
            {showForm ? '✕ Cancel' : '+ New Habit'}
          </button>
        </div>

        <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} transition={{ delay:0.1 }}
          className="glass-card"
          style={{ padding:'24px', marginBottom:'28px', background:'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(236,72,153,0.15))', border:'1px solid rgba(124,58,237,0.3)' }}>
          <p style={{ fontSize:'14px', lineHeight:1.7, color:'rgba(240,240,255,0.95)', fontStyle:'italic' }}>
            “{quote.content}”
          </p>
          <p style={{ fontSize:'12px', color:'var(--text-secondary)', marginTop:'10px' }}>— {quote.author || 'Unknown'}</p>
        </motion.div>

        <HabitForm show={showForm} onClose={() => { setShowForm(false); setEditHabitData(null); }} editHabit={editHabitData} />

        {/* List of Habits */}
        <div style={{ marginBottom: '48px' }}>
          {loading ? (
            <p style={{ color:'var(--text-secondary)', textAlign:'center', padding:'60px' }}>Loading your habits...</p>
          ) : error ? (
            <div className="glass-card" style={{ padding:'40px', textAlign:'center' }}>
              <p style={{ color:'#EF4444', marginBottom:'12px' }}>{error}</p>
              <button className="btn-glow" onClick={() => dispatch(fetchHabits())}>Retry</button>
            </div>
          ) : habits.length === 0 ? (
            <motion.div initial={{ opacity:0 }} animate={{ opacity:1 }} className="glass-card"
              style={{ padding:'60px', textAlign:'center' }}>
              <div style={{ fontSize:'64px', marginBottom:'16px' }}>🌱</div>
              <h3 style={{ fontWeight:700, marginBottom:'8px' }}>No habits yet</h3>
              <p style={{ color:'var(--text-secondary)' }}>Create your first habit to start your journey</p>
            </motion.div>
          ) : (
            <div>
              {habits.map((habit, i) => (
                <HabitCard key={habit._id} habit={habit} index={i}
                  onDelete={handleDelete}
                  onEdit={handleEdit}
                  onRefresh={() => {
                    dispatch(fetchHabits());
                    loadAllLogs();
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Insights & Stats Panel */}
        <h2 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '24px' }}>Insights & Stats</h2>
        <div style={{ display:'flex', flexDirection:'column', gap:'20px' }}>
          
          {/* Stats cards (Row of 4) */}
          <div className="stats-grid">
            {[
              { label:'Total Habits', value: habits.length, icon:'📋', color:'#7C3AED' },
              { label:'Daily Habits', value: habits.filter(h=>h.frequency==='daily').length, icon:'🔁', color:'#EC4899' },
              { label:'Weekly',       value: habits.filter(h=>h.frequency==='weekly').length, icon:'📅', color:'#06B6D4' },
              { label:'Keep Going!',  value: '🔥', icon:'⚡', color:'#FBBF24' },
            ].map((stat, i) => (
              <motion.div key={i} initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} transition={{ delay: i*0.1 }}
                className="glass-card" style={{ padding:'18px', textAlign:'center' }}>
                <div style={{ fontSize:'26px', marginBottom:'6px' }}>{stat.icon}</div>
                <div style={{ fontSize:'28px', fontWeight:800, color: stat.color }}>{stat.value}</div>
                <div style={{ fontSize:'11px', color:'var(--text-secondary)', marginTop:'4px' }}>{stat.label}</div>
              </motion.div>
            ))}
          </div>

          <ActivityHeatmap logs={allLogs} />

          <div className="dashboard-charts">
            <WeeklyChart logs={allLogs} habits={habits} />
            <MonthlyChart logs={allLogs} habits={habits} />
          </div>
        </div>
      </div>
    </div>
  );
}