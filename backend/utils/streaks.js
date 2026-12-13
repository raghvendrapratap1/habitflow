const { format, subDays, parseISO, differenceInCalendarDays } = require('date-fns');
const { parseDayKey } = require('./dates');

const buildDateSet = (logs) => {
  const dates = new Set();
  for (const log of logs) {
    if (log.dayKey) {
      dates.add(log.dayKey);
    } else if (log.completedAt) {
      dates.add(format(new Date(log.completedAt), 'yyyy-MM-dd'));
    }
  }
  return dates;
};

const computeStreaks = (logs, referenceDayKey) => {
  const dates = buildDateSet(logs);
  const refDate = parseDayKey(referenceDayKey) || new Date();
  const today = format(refDate, 'yyyy-MM-dd');
  const isDoneToday = dates.has(today);

  let currentStreak = 0;
  const startOffset = isDoneToday ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = format(subDays(refDate, i), 'yyyy-MM-dd');
    if (dates.has(d)) currentStreak++;
    else break;
  }

  const sorted = [...dates].sort();
  let longestStreak = 0;
  let run = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (i === 0) {
      run = 1;
    } else {
      const gap = differenceInCalendarDays(parseISO(sorted[i]), parseISO(sorted[i - 1]));
      run = gap === 1 ? run + 1 : 1;
    }
    longestStreak = Math.max(longestStreak, run);
  }

  return { currentStreak, longestStreak, isDoneToday, totalCompletions: dates.size };
};

module.exports = { computeStreaks, buildDateSet };
