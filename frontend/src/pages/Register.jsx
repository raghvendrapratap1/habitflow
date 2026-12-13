import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { registerUser } from '../features/auth/authSlice';

export default function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    if (!name) return toast.error('Full name is required');
    if (!email) return toast.error('Email is required');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');

    const res = await dispatch(registerUser({ name, email, password: form.password }));
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success('Account created! Welcome 🎉');
      navigate('/');
    } else {
      toast.error(res.payload || 'Registration failed');
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="glass-card auth-card"
      >
        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>🌱</div>
          <h1 style={{ fontSize: '28px', fontWeight: 700, background: 'linear-gradient(135deg,#7C3AED,#EC4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Join HabitFlow
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>Start your streak. Build your future.</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {[
            { field: 'name',     type: 'text',     placeholder: 'Your full name' },
            { field: 'email',    type: 'email',    placeholder: 'Email address' },
            { field: 'password', type: 'password', placeholder: 'Password (min 6 chars)' },
          ].map(({ field, type, placeholder }) => (
            <input
              key={field}
              type={type}
              placeholder={placeholder}
              value={form[field]}
              onChange={e => setForm(p => ({ ...p, [field]: e.target.value }))}
              required
              style={{
                padding: '14px 18px', borderRadius: '12px',
                background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                color: 'var(--text-primary)', fontFamily: 'Outfit,sans-serif', fontSize: '15px', outline: 'none',
              }}
            />
          ))}

          <button type="submit" className="btn-glow" disabled={loading} style={{ marginTop: '8px' }}>
            {loading ? 'Creating account...' : 'Create Account →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px', color: 'var(--text-secondary)', fontSize: '14px' }}>
          Already have an account? <Link to="/login" style={{ color: '#A78BFA' }}>Log in</Link>
        </p>
      </motion.div>
    </div>
  );
}