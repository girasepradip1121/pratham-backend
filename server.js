const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const helmet = require('helmet');

// Load env vars FIRST before anything else
dotenv.config();

const { connectDB, sequelize } = require('./config/db');
const logger = require('./config/logger');
const rateLimiter = require('./middlewares/rateLimiter');
const errorMiddleware = require('./middlewares/errorMiddleware');

// Import model associations (must be before sync)
require('./models/associations');

// Import routes
const apiRoutes = require('./routes/api');
const adminRoutes = require('./routes/admin');
const publicRoutes = require('./routes/public');
const studentRoutes = require('./routes/student');
const advancedPredictorRoutes = require('./routes/advancedPredictor');

const app = express();

// ─── Global Middlewares ─────────────────────────────────────────────────────
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} | IP: ${req.ip}`);
  next();
});

// Rate limiter (after logging so we still see blocked requests)
app.use(rateLimiter);

// Static uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Routes ────────────────────────────────────────────────────────────────
app.use('/api', apiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/advanced-predictor', advancedPredictorRoutes);

// ─── Error Handler (must be last) ──────────────────────────────────────────
app.use(errorMiddleware);

// ─── Bootstrap ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;

const bootstrap = async () => {
  try {
    await connectDB();
    // Sync without force – use proper migrations in production
    await sequelize.sync({ force: false });
    logger.info('✅ Database synced successfully');

    app.listen(PORT, () => {
      logger.info(`🚀 Server running in [${process.env.NODE_ENV || 'development'}] mode on port ${PORT}`);
    });
  } catch (err) {
    logger.error('❌ Failed to start server', err);
    process.exit(1);
  }
};

bootstrap();