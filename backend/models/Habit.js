const mongoose = require('mongoose');

const HabitSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name:        { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  frequency:   { type: String, enum: ['daily', 'weekly'], default: 'daily' },
  color:       { type: String, default: '#6C63FF' },
  icon:        { type: String, default: '⭐' },
  isActive:    { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Habit', HabitSchema);