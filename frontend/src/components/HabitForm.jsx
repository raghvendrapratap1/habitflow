import { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { createHabit, updateHabit } from '../features/habits/habitsSlice';

const ICONS   = ['⭐','🏋️','📚','💻','🧘','🎯','💪','🌙','🍎','✍️','🚴','🎸','🏃','🧠','💧','🎨'];
const COLORS  = ['#7C3AED','#EC4899','#06B6D4','#F97316','#10B981','#FBBF24','#EF4444','#8B5CF6'];

const inputStyle = {
  padding: '12px 16px', borderRadius: '10px',
  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
  color: 'var(--text-primary)', fontFamily: 'Outfit,sans-serif', fontSize: '14px', outline: 'none', width: '100%',
};

export default function HabitForm({ show, onClose, editHabit }) {
  const dispatch = useDispatch();
  const [form, setForm] = useState({
    name: '', description: '', frequency: 'daily', color: COLORS[0], icon: '⭐',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (editHabit) {
      setForm({
        name: editHabit.name,
        description: editHabit.description || '',
        frequency: editHabit.frequency || 'daily',
        color: editHabit.color || COLORS[0],
        icon: editHabit.icon || '⭐',
      });
    } else {
      setForm({ name: '', description: '', frequency: 'daily', color: COLORS[0], icon: '⭐' });
    }
  }, [editHabit, show]);

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Habit name is required');
    setSubmitting(true);
    let res;
    if (editHabit) {
      res = await dispatch(updateHabit({ id: editHabit._id, data: form }));
    } else {
      res = await dispatch(createHabit(form));
    }
    setSubmitting(false);
    if (res.meta.requestStatus === 'fulfilled') {
      toast.success(editHabit ? 'Habit updated! ✏️' : 'New habit created! 🚀');
      setForm({ name: '', description: '', frequency: 'daily', color: COLORS[0], icon: '⭐' });
      onClose();
    } else {
      toast.error(editHabit ? 'Failed to update habit' : 'Failed to create habit');
    }
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, height: 0, marginBottom: 0 }}
          animate={{ opacity: 1, height: 'auto', marginBottom: '32px' }}
          exit={{ opacity: 0, height: 0, marginBottom: 0 }}
          transition={{ duration: 0.35, ease: 'easeInOut' }}
          style={{ overflow: 'hidden' }}
        >
          <div className="glass-card" style={{ padding: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h3 style={{ fontWeight: 700, fontSize: '18px' }}>{editHabit ? '✏️ Edit Habit' : '✨ Create New Habit'}</h3>
              <button onClick={onClose} style={{
                background: 'none', border: 'none', color: 'var(--text-secondary)',
                fontSize: '20px', cursor: 'pointer', lineHeight: 1,
              }}>✕</button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '18px' }}>
              {/* Name + Frequency */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <input
                  placeholder="Habit name (e.g. Morning Gym)"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  required
                  style={inputStyle}
                />
                <select
                  value={form.frequency}
                  onChange={e => set('frequency', e.target.value)}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                >
                  <option value="daily">📅 Daily</option>
                  <option value="weekly">🗓️ Weekly</option>
                </select>
              </div>

              {/* Description */}
              <input
                placeholder="Description (optional)"
                value={form.description}
                onChange={e => set('description', e.target.value)}
                style={inputStyle}
              />

              {/* Icon Picker */}
              <div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px' }}>Choose an icon</p>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {ICONS.map(ic => (
                    <button
                      key={ic} type="button"
                      onClick={() => set('icon', ic)}
                      style={{
                        fontSize: '22px', padding: '8px 10px', borderRadius: '10px', cursor: 'pointer',
                        border: `2px solid ${form.icon === ic ? 'rgba(124,58,237,0.8)' : 'transparent'}`,
                        background: form.icon === ic ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.05)',
                        transition: 'all 0.18s',
                      }}
                    >
                      {ic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Picker */}
              <div>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '10px' }}>Choose a color</p>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                  {COLORS.map(c => (
                    <button
                      key={c} type="button"
                      onClick={() => set('color', c)}
                      style={{
                        width: '32px', height: '32px', borderRadius: '50%', background: c, cursor: 'pointer',
                        border: `3px solid ${form.color === c ? 'white' : 'transparent'}`,
                        boxShadow: form.color === c ? `0 0 12px ${c}` : 'none',
                        transition: 'all 0.2s',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div style={{
                padding: '16px', borderRadius: '12px',
                background: `${form.color}12`, border: `1px solid ${form.color}30`,
                display: 'flex', alignItems: 'center', gap: '12px',
              }}>
                <span style={{ fontSize: '28px' }}>{form.icon}</span>
                <div>
                  <p style={{ fontWeight: 600, fontSize: '15px' }}>{form.name || 'Habit name preview'}</p>
                  <span style={{
                    fontSize: '11px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.8px',
                    padding: '2px 8px', borderRadius: '20px', background: `${form.color}25`, color: form.color,
                  }}>
                    {form.frequency}
                  </span>
                </div>
              </div>

              <button type="submit" className="btn-glow" disabled={submitting} style={{ justifySelf: 'flex-start' }}>
                {submitting ? (editHabit ? 'Updating...' : 'Creating...') : (editHabit ? 'Update Habit ✏️' : 'Create Habit 🚀')}
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}