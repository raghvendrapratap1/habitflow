const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const parseAllowedOrigins = () =>
  (
    process.env.CLIENT_URLS ||
    process.env.CLIENT_URL ||
    'http://localhost:5173,http://localhost:5174'
  )
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);

const isOriginAllowed = (origin, allowedOrigins) => {
  if (!origin) return true;
  const normalized = origin.replace(/\/+$/, '');
  return allowedOrigins.some((pattern) => {
    if (pattern === '*') return true;
    if (pattern.includes('*')) {
      const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
      return new RegExp(`^${escaped}$`).test(normalized);
    }
    return pattern === normalized;
  });
};

const createApp = () => {
  const allowedOrigins = parseAllowedOrigins();

  const corsOptions = {
    origin(origin, callback) {
      if (isOriginAllowed(origin, allowedOrigins)) {
        return callback(null, true);
      }
      const err = new Error(`CORS blocked for origin: ${origin}`);
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
  };

  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }
  app.use(express.json());

  app.get('/', (req, res) => {
    res.json({ success: true, status: 'ok', message: 'HabitFlow API is running' });
  });
  app.get('/api/health', (req, res) => {
    res.json({ success: true, status: 'ok' });
  });

  // Ensure MongoDB is connected in serverless environments (no-op when already connected)
  app.use('/api', async (req, res, next) => {
    try {
      if (process.env.NODE_ENV !== 'test' && process.env.MONGO_URI) {
        await connectDB();
      }
      next();
    } catch (err) {
      next(err);
    }
  });

  app.use('/api/auth', require('./routes/authRoutes'));
  app.use('/api/habits', require('./routes/habitRoutes'));
  app.use('/api/logs', require('./routes/logRoutes'));

  app.use((req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });

  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ success: false, message: 'Invalid JSON payload' });
    }
    if (err.name === 'ValidationError' || err.name === 'CastError') {
      return res.status(400).json({ success: false, message: err.message });
    }
    const status = err.statusCode || 500;
    res.status(status).json({ success: false, message: err.message || 'Server Error' });
  });

  return app;
};

const startServer = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI environment variable is missing');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is missing');
  }

  await connectDB();

  const app = createApp();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  });
}

module.exports = { createApp, startServer };
