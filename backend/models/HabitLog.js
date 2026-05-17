const mongoose = require('mongoose');

const HabitLogSchema = new mongoose.Schema({
  habit:       { type: mongoose.Schema.Types.ObjectId, ref: 'Habit', required: true },
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  dayKey:      { type: String, required: true },
  completedAt: { type: Date, required: true },
  note:        { type: String, default: '' },
}, { timestamps: true });

HabitLogSchema.index({ habit: 1, user: 1, dayKey: 1 }, { unique: true });

module.exports = mongoose.model('HabitLog', HabitLogSchema);
