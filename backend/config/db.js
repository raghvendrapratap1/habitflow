const mongoose = require('mongoose');
const HabitLog = require('../models/HabitLog');
const { toDayKey } = require('../utils/dates');

const migrateLegacyLogs = async () => {
  const legacy = await HabitLog.find({
    $or: [{ dayKey: { $exists: false } }, { dayKey: null }, { dayKey: '' }],
  });

  for (const log of legacy) {
    const dayKey = toDayKey(log.completedAt);
    const duplicate = await HabitLog.findOne({
      _id: { $ne: log._id },
      habit: log.habit,
      user: log.user,
      dayKey,
    });

    if (duplicate) {
      await HabitLog.deleteOne({ _id: log._id });
      continue;
    }

    log.dayKey = dayKey;
    await log.save();
  }

  await HabitLog.syncIndexes();
};

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    await migrateLegacyLogs();
  } catch (error) {
    console.error(`❌ Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
