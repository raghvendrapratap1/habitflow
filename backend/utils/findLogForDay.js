const HabitLog = require('../models/HabitLog');
const { getDayBounds, toDayKey } = require('./dates');

/** Find a completion log for habit/user on the given calendar day (dayKey or legacy timestamp). */
const findLogForDay = async (habitId, userId, date = new Date()) => {
  const dayKey = toDayKey(date);
  const { start, end } = getDayBounds(date);

  const byDayKey = await HabitLog.findOne({ habit: habitId, user: userId, dayKey });
  if (byDayKey) return byDayKey;

  return HabitLog.findOne({
    habit: habitId,
    user: userId,
    completedAt: { $gte: start, $lte: end },
  });
};

module.exports = findLogForDay;
