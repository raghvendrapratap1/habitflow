const { format, subDays, parseISO, differenceInCalendarDays } = require('date-fns');

const buildDateSet = (logs) => {
  const dates = new Set();
  for (const log of logs) {
    dates.add(format(new Date(log.completedAt), 'yyyy-MM-dd'));
    if (log.dayKey) dates.add(log.dayKey);
  }
  return dates;
};

const computeStreaks = (logs) => {
  const dates = buildDateSet(logs);
  const today = format(new Date(), 'yyyy-MM-dd');
  const isDoneToday = dates.has(today);

  let currentStreak = 0;
  const startOffset = isDoneToday ? 0 : 1;
  for (let i = startOffset; i < 365; i++) {
    const d = format(subDays(new Date(), i), 'yyyy-MM-dd');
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

  return { currentStreak, longestStreak, isDoneToday };
};

module.exports = { computeStreaks, buildDateSet };
