const mongoose = require('mongoose');
const Habit = require('../models/Habit.js');
const HabitLog = require('../models/HabitLog.js');
const { startOfDay, subDays, format } = require('date-fns');
const { toDayKey, parseDayKey, getDayBounds } = require('../utils/dates');
const findLogForDay = require('../utils/findLogForDay');
const { computeStreaks } = require('../utils/streaks');

const resolveTargetDate = (rawDayKey) => {
  if (!rawDayKey) {
    const now = new Date();
    return { targetDate: now, dayKey: toDayKey(now) };
  }
  const parsed = parseDayKey(rawDayKey);
  if (!parsed) return null;
  return { targetDate: parsed, dayKey: rawDayKey };
};

exports.markComplete = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.habitId)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const requestedDayKey = req.body?.dayKey || req.query?.dayKey;
    const resolved = resolveTargetDate(requestedDayKey);
    if (!resolved) {
      return res.status(400).json({ message: 'Invalid dayKey format (expected YYYY-MM-DD)' });
    }

    const habit = await Habit.findOne({
      _id: req.params.habitId,
      user: req.user._id,
      isActive: true,
    });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const { targetDate, dayKey } = resolved;
    const existingLog = await findLogForDay(habit._id, req.user._id, targetDate);

    if (existingLog) {
      const { start, end } = getDayBounds(targetDate);
      await HabitLog.deleteMany({
        habit: habit._id,
        user: req.user._id,
        $or: [
          { dayKey },
          { completedAt: { $gte: start, $lte: end } },
        ],
      });
      return res.status(200).json({ message: 'Habit uncompleted', isDoneToday: false, dayKey });
    }

    const log = await HabitLog.create({
      habit: habit._id,
      user: req.user._id,
      dayKey,
      completedAt: startOfDay(targetDate),
    });
    return res.status(201).json({ log, isDoneToday: true, dayKey });
  } catch (err) {
    if (err.code === 11000) {
      const requestedDayKey = req.body?.dayKey || req.query?.dayKey;
      const resolved = resolveTargetDate(requestedDayKey);
      const targetDate = resolved ? resolved.targetDate : new Date();
      const existingLog = await findLogForDay(req.params.habitId, req.user._id, targetDate);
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
    if (!mongoose.Types.ObjectId.isValid(req.params.habitId)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const habit = await Habit.findOne({ _id: req.params.habitId, user: req.user._id, isActive: true });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const logs = await HabitLog.find({ habit: habit._id, user: req.user._id })
      .sort('-completedAt')
      .limit(90);
    res.json({ logs });
  } catch (err) { next(err); }
};

exports.getStreaks = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.habitId)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const requestedDayKey = req.query?.dayKey;
    if (requestedDayKey && !parseDayKey(requestedDayKey)) {
      return res.status(400).json({ message: 'Invalid dayKey format (expected YYYY-MM-DD)' });
    }

    const habit = await Habit.findOne({ _id: req.params.habitId, user: req.user._id, isActive: true });
    if (!habit) return res.status(404).json({ message: 'Habit not found' });

    const logs = await HabitLog.find({ habit: habit._id, user: req.user._id })
      .sort('-completedAt')
      .select('completedAt dayKey');

    res.json(computeStreaks(logs, requestedDayKey));
  } catch (err) { next(err); }
};

exports.getWeeklyStats = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.habitId)) {
      return res.status(400).json({ message: 'Invalid habit ID' });
    }

    const habit = await Habit.findOne({ _id: req.params.habitId, user: req.user._id, isActive: true });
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
