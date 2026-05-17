const Habit    = require('../models/Habit.js');
const HabitLog = require('../models/HabitLog.js');

const pickHabitFields = (body) => {
  const { name, description, frequency, color, icon } = body;
  return { name, description, frequency, color, icon };
};

exports.getHabits = async (req, res, next) => {
  try {
    const habits = await Habit.find({ user: req.user._id, isActive: true }).sort('-createdAt');
    res.json({ habits });
  } catch (err) { next(err); }
};

exports.createHabit = async (req, res, next) => {
  try {
    const habit = await Habit.create({ user: req.user._id, ...pickHabitFields(req.body) });
    res.status(201).json({ habit });
  } catch (err) { next(err); }
};

exports.updateHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      pickHabitFields(req.body),
      { new: true, runValidators: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    res.json({ habit });
  } catch (err) { next(err); }
};

exports.deleteHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { isActive: false },
      { new: true }
    );
    if (!habit) return res.status(404).json({ message: 'Habit not found' });
    await HabitLog.deleteMany({ habit: habit._id, user: req.user._id });
    res.json({ message: 'Habit deleted' });
  } catch (err) { next(err); }
};
