import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { loginUser } from '../features/auth/authSlice';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((s) => s.auth);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const email = form.email.trim().toLowerCase();
    if (!email || !form.password) {
      return toast.error('Email and password are required');
    }
    const res = await dispatch(loginUser({ email, password: form.password }));
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Welcome back! 🎉');
      navigate('/');
    } else {
      toast.error(res.payload || 'Login failed');
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', padding:'20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="glass-card auth-card"
      >
        <div style={{ textAlign:'center', marginBottom:'40px' }}>
          <div style={{ fontSize:'48px', marginBottom:'12px' }}>🔥</div>
          <h1 style={{ fontSize:'28px', fontWeight:700, background:'linear-gradient(135deg,#7C3AED,#EC4899)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>
            HabitFlow
          </h1>
          <p style={{ color:'var(--text-secondary)', marginTop:'8px' }}>Track habits. Build streaks. Win.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:'16px' }}>
          {['email','password'].map(field => (
            <input
              key={field}
              type={field}
              placeholder={field === 'email' ? 'Email address' : 'Password'}
              value={form[field]}
              onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
              required
              style={{
                padding:'14px 18px', borderRadius:'12px',
                background:'rgba(255,255,255,0.05)', border:'1px solid rgba(255,255,255,0.1)',
                color:'var(--text-primary)', fontFamily:'Outfit,sans-serif', fontSize:'15px', outline:'none'
              }}
            />
          ))}
          <button type="submit" className="btn-glow" disabled={loading} style={{ marginTop:'8px' }}>
            {loading ? 'Logging in...' : 'Login →'}
          </button>
        </form>

        <p style={{ textAlign:'center', marginTop:'24px', color:'var(--text-secondary)', fontSize:'14px' }}>
          No account? <Link to="/register" style={{ color:'#A78BFA' }}>Create one free</Link>
        </p>
      </motion.div>
    </div>
  );
}