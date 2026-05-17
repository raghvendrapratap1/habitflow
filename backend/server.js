const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const allowedOrigins = (
  process.env.CLIENT_URLS ||
  process.env.CLIENT_URL ||
  'http://localhost:5173,http://localhost:5174'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};

const startServer = async () => {
  await connectDB();

  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(morgan('dev'));
  app.use(express.json());

  app.use('/api/auth',   require('./routes/authRoutes'));
  app.use('/api/habits', require('./routes/habitRoutes'));
  app.use('/api/logs',   require('./routes/logRoutes'));

  app.use((err, req, res, next) => {
    const status = err.statusCode || 500;
    res.status(status).json({ success: false, message: err.message || 'Server Error' });
  });

  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
