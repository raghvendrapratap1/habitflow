const dns = require('dns');
const mongoose = require('mongoose');
const HabitLog = require('../models/HabitLog');
const { toDayKey } = require('../utils/dates');

const LOOPBACK_DNS = new Set(['127.0.0.1', '::1']);

const ensurePublicDnsForSrv = (uri) => {
  if (!uri || !uri.startsWith('mongodb+srv://')) return false;
  const servers = dns.getServers();
  if (!servers.length || servers.every((s) => LOOPBACK_DNS.has(s))) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
    return true;
  }
  return false;
};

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

let connectionPromise = null;
let migrationDone = false;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI environment variable is missing');
  }

  ensurePublicDnsForSrv(uri);

  connectionPromise = (async () => {
    let conn;
    try {
      conn = await mongoose.connect(uri);
    } catch (err) {
      if (uri.startsWith('mongodb+srv://') && /querySrv (ECONNREFUSED|ETIMEOUT|EREFUSED)/i.test(err.message)) {
        dns.setServers(['8.8.8.8', '1.1.1.1']);
        conn = await mongoose.connect(uri);
      } else {
        throw err;
      }
    }
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    if (!migrationDone) {
      await migrateLegacyLogs();
      migrationDone = true;
    }
    return conn.connection;
  })();

  try {
    return await connectionPromise;
  } catch (error) {
    connectionPromise = null;
    console.error(`❌ Error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
