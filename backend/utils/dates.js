const { startOfDay, endOfDay, format } = require('date-fns');

const toDayKey = (date = new Date()) => format(startOfDay(date), 'yyyy-MM-dd');

const getDayBounds = (date = new Date()) => ({
  start: startOfDay(date),
  end: endOfDay(date),
});

module.exports = { toDayKey, getDayBounds };
