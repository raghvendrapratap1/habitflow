const mongoose = require('mongoose');
const Habit = require('../models/Habit.js');
const HabitLog = require('../models/HabitLog.js');

const ALLOWED_FREQUENCIES = new Set(['daily', 'weekly']);

const pickHabitFields = (body = {}) => {
  const fields = {};
  if (body.name !== undefined) fields.name = String(body.name).trim();
  if (body.description !== undefined) fields.description = String(body.description).trim();
  if (body.frequency !== undefined) fields.frequency = body.frequency;
  if (body.color !== undefined) fields.color = body.color;
  if (body.icon !== undefined) fields.icon = body.icon;
  return fields;
};

exports.getHabits = async (req, res, next) => {
  try {
    const habits = await Habit.find({ user: req.user._id, isActive: true }).sort('-createdAt');
    res.json({ habits });
  } catch (err) { next(err); }
};

exports.createHabit = async (req, res, next) => {
  try {
    const fields = pickHabitFields(req.body);
    if (!fields.name) {
      return res.status(400).json({ message: 'Habit name is required' });
    }
    if (fields.frequency && !ALLOWED_FREQUENCIES.has(fields.frequency)) {
      return res.status(400).json({ message: 'Frequency must be daily or weekly' });
    }

    const habit = await Habit.create({ user: req.user._id, ...fields });
    res.status(201).json({ habit });
  } catch (err) { next(err); }
};

exports.updateHabit = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const fields = pickHabitFields(req.body);
    if (fields.name !== undefined && !fields.name) {
      return res.status(400).json({ message: 'Habit name cannot be empty' });
    }
    if (fields.frequency !== undefined && !ALLOWED_FREQUENCIES.has(fields.frequency)) {
      return res.status(400).json({ message: 'Frequency must be daily or weekly' });
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, isActive: true },
      fields,
      { returnDocument: 'after', runValidators: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json({ habit });
  } catch (err) { next(err); }
};

exports.deleteHabit = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, isActive: true },
      { isActive: false },
      { returnDocument: 'after' }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    await HabitLog.deleteMany({ habit: habit._id, user: req.user._id });
    res.json({ message: 'Habit deleted' });
  } catch (err) { next(err); }
};
