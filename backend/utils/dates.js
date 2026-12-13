const { startOfDay, endOfDay, format, parseISO, isValid } = require('date-fns');

const DAY_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const toDayKey = (date = new Date()) => format(startOfDay(date), 'yyyy-MM-dd');

const parseDayKey = (dayKey) => {
  if (!dayKey || typeof dayKey !== 'string' || !DAY_KEY_REGEX.test(dayKey)) {
    return null;
  }
  const parsed = parseISO(dayKey);
  if (!isValid(parsed) || format(parsed, 'yyyy-MM-dd') !== dayKey) {
    return null;
  }
  return parsed;
};

const getDayBounds = (date = new Date()) => ({
  start: startOfDay(date),
  end: endOfDay(date),
});

module.exports = { toDayKey, parseDayKey, getDayBounds };
