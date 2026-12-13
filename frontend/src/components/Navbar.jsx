import { useDispatch, useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { FiLogOut, FiZap } from 'react-icons/fi';
import { logout } from '../features/auth/authSlice';

export default function Navbar() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}
      className="nav-content"
      style={{
        padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: 'rgba(10,10,26,0.85)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky', top: 0, zIndex: 100,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '26px' }}>🔥</span>
        <span style={{
          fontWeight: 800, fontSize: '20px',
          background: 'linear-gradient(135deg,#7C3AED,#EC4899)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          HabitFlow
        </span>
      </div>

      {/* Right section */}
      <div className="nav-right" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
        {/* Streak indicator */}
        <div className="nav-streak-pill" style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          padding: '6px 14px', borderRadius: '20px',
          background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.25)',
        }}>
          <FiZap style={{ color: '#FBBF24', fontSize: '14px' }} />
          <span style={{ color: '#FBBF24', fontSize: '13px', fontWeight: 600 }}>Keep it up!</span>
        </div>

        {/* Avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
          <div style={{
            width: '34px', height: '34px', borderRadius: '50%', flexShrink: 0,
            background: 'linear-gradient(135deg,#7C3AED,#EC4899)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '14px', color: 'white',
          }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <span className="nav-user-greeting nav-user-name" style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Hey, <strong style={{ color: 'var(--text-primary)' }}>{user?.name}</strong> 👋
          </span>
        </div>

        {/* Logout */}
        <button
          onClick={() => dispatch(logout())}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            padding: '8px 16px', borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(255,255,255,0.04)', color: 'var(--text-secondary)',
            cursor: 'pointer', fontSize: '13px', fontFamily: 'Outfit,sans-serif',
            transition: 'all 0.2s',
          }}
          onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(239,68,68,0.4)'}
          onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'}
        >
          <FiLogOut /> Logout
        </button>
      </div>
    </motion.nav>
  );
}