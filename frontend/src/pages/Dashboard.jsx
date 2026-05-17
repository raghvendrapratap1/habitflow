import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { fetchHabits, deleteHabit } from '../features/habits/habitsSlice';
import { logout } from '../features/auth/authSlice';
import api from '../api/axios';
import HabitCard    from '../components/HabitCard';
import WeeklyChart  from '../components/charts/WeeklyChart';
import MonthlyChart from '../components/charts/MonthlyChart';
import ActivityHeatmap from '../components/charts/ActivityHeatmap';
import Navbar       from '../components/Navbar';
import HabitForm    from '../components/HabitForm';
import { format, subDays, startOfDay } from 'date-fns';

const ICONS = ['⭐','🏋️','📚','💻','🧘','🎯','💪','🌙','🍎','✍️','🚴','🎸'];
const COLORS = ['#7C3AED','#EC4899','#06B6D4','#F97316','#10B981','#FBBF24'];

export default function Dashboard() {
  const dispatch = useDispatch();
  const { user }   = useSelector(s => s.auth);
  const { items: habits, loading } = useSelector(s => s.habits);
  const [showForm, setShowForm] = useState(false);
  const [editHabitData, setEditHabitData] = useState(null);
  const [allLogs, setAllLogs] = useState([]);
  const [weeklyStats, setWeeklyStats] = useState([]);
  const [quote, setQuote] = useState({ content: '"We are what we repeatedly do. Excellence, then, is not an act, but a habit."', author: 'Aristotle' });

  const fetchAllLogs = async () => {
    try {
      const res = await api.get('/logs');
      setAllLogs(res.data.logs || []);
      
      // Calculate weekly stats (last 7 days completions per day)
      const weekAgo = startOfDay(subDays(new Date(), 7));
      const recentLogs = (res.data.logs || []).filter(l => new Date(l.completedAt) >= weekAgo);
      const stats = recentLogs.map(l => format(new Date(l.completedAt), 'EEE'));
      setWeeklyStats(stats);
    } catch (err) {
      console.error('Failed to fetch logs', err);
    }
  };

  const fetchDailyQuote = async () => {
    const todayKey = format(new Date(), 'yyyy-MM-dd');
    try {
      const cached = localStorage.getItem('dailyQuote');
      if (cached) {
        const stored = JSON.parse(cached);
        if (stored?.date === todayKey && stored?.content) {
          setQuote({ content: stored.content, author: stored.author || 'Unknown' });
          return;
        }
      }
    } catch (err) {
      console.warn('Failed to read cached quote', err);
    }

    try {
      const res = await fetch('https://api.quotable.io/random?tags=motivational|inspirational');
      if (!res.ok) throw new Error('Quote fetch failed');
      const data = await res.json();
      const nextQuote = {
        content: data.content || quote.content,
        author: data.author || 'Unknown',
      };
      setQuote(nextQuote);
      localStorage.setItem('dailyQuote', JSON.stringify({ date: todayKey, ...nextQuote }));
    } catch (err) {
      console.error('Failed to fetch daily quote', err);
    }
  };

  useEffect(() => { 
    dispatch(fetchHabits()); 
    fetchAllLogs();
    fetchDailyQuote();
  }, [dispatch]);

  const handleEdit = (habit) => {
    setEditHabitData(habit);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    await dispatch(deleteHabit(id));
    toast.success('Habit removed');
  };

  return (
    <div style={{ minHeight:'100vh', padding:'0' }}>

      <Navbar />

      <div style={{ maxWidth:'800px', margin:'0 auto', padding:'40px 24px' }}>
        {/* Header */}
        <div className="header-actions" style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'40px', flexWrap:'wrap', gap:'16px' }}>
          <div>
            <h1 style={{ fontSize:'36px', fontWeight:800, marginBottom:'6px' }}>Your Habits</h1>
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
                    fetchAllLogs();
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
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(150px, 1fr))', gap:'16px' }}>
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

          <div className="dashboard-charts" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <WeeklyChart stats={weeklyStats} logs={allLogs} habits={habits} />
            <MonthlyChart logs={allLogs} habits={habits} />
          </div>
        </div>
      </div>
    </div>
  );
}