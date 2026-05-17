const Habit = require('../models/Habit.js');
const HabitLog = require('../models/HabitLog.js');
const { startOfDay, subDays, format } = require('date-fns');
const { toDayKey, getDayBounds } = require('../utils/dates');
const findLogForDay = require('../utils/findLogForDay');
const { computeStreaks } = require('../utils/streaks');

exports.markComplete = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.habitId,
      user: req.user._id,
      isActive: true,
    });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const today = new Date();
    const dayKey = toDayKey(today);
    const existingLog = await findLogForDay(habit._id, req.user._id, today);

    if (existingLog) {
      const { start, end } = getDayBounds(today);
      await HabitLog.deleteMany({
        habit: habit._id,
        user: req.user._id,
        $or: [
          { dayKey },
          { completedAt: { $gte: start, $lte: end } },
        ],
      });
      return res.status(200).json({ message: 'Habit uncompleted', isDoneToday: false });
    }

    const log = await HabitLog.create({
      habit: habit._id,
      user: req.user._id,
      dayKey,
      completedAt: startOfDay(today),
    });
    return res.status(201).json({ log, isDoneToday: true });
  } catch (err) {
    if (err.code === 11000) {
      const existingLog = await findLogForDay(req.params.habitId, req.user._id);
      if (existingLog) {
        await HabitLog.deleteOne({ _id: existingLog._id });
        return res.status(200).json({ message: 'Habit uncompleted', isDoneToday: false });
      }
    }
    next(err);
  }
};

exports.getAllLogs = async (req, res, next) => {
  try {
    const activeHabits = await Habit.find({ user: req.user._id, isActive: true }).select('_id');
    const habitIds = activeHabits.map((h) => h._id);
    const ninetyDaysAgo = subDays(new Date(), 90);

    const logs = await HabitLog.find({
      user: req.user._id,
      habit: { $in: habitIds },
      completedAt: { $gte: startOfDay(ninetyDaysAgo) },
    }).sort('-completedAt');

    res.json({ logs });
  } catch (err) { next(err); }
};

exports.getLogs = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.habitId, user: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const logs = await HabitLog.find({ habit: habit._id, user: req.user._id })
      .sort('-completedAt')
      .limit(90);
    res.json({ logs });
  } catch (err) { next(err); }
};

exports.getStreaks = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.habitId, user: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const logs = await HabitLog.find({ habit: habit._id, user: req.user._id })
      .sort('-completedAt')
      .select('completedAt dayKey');

    res.json(computeStreaks(logs));
  } catch (err) { next(err); }
};

exports.getWeeklyStats = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({ _id: req.params.habitId, user: req.user._id });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const { start } = getDayBounds(subDays(new Date(), 7));
    const logs = await HabitLog.find({
      habit: habit._id,
      user: req.user._id,
      completedAt: { $gte: start },
    });
    const stats = logs.map((l) => format(new Date(l.completedAt), 'EEE'));
    res.json({ stats });
  } catch (err) { next(err); }
};
