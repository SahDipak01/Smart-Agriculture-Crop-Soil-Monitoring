require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const rateLimit = require('express-rate-limit');

const { connectDB } = require('./config/db');
const User = require('./models/User');
const MandiPrice = require('./models/MandiPrice');
const seedDatabase = require('./seeds/seedData');
const { seedMarketData } = require('./seeds/seedMarketData');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Trust reverse proxy headers (required for Railway, Render, etc. with express-rate-limit)
app.set('trust proxy', 1);

// Security Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

// CORS Configuration
const clientUrls = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map(u => u.trim().replace(/\/$/, ''))
  .filter(Boolean);

const allowedOrigins = [
  ...clientUrls,
  'http://localhost:3000',
  'http://127.0.0.1:5173'
];

app.use(
  cors({
    origin: function (origin, callback) {
      const normalizedOrigin = origin ? origin.replace(/\/$/, '') : origin;
      if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin) || process.env.NODE_ENV === 'development') {
        callback(null, true);
      } else {
        callback(new Error('Blocked by CORS policy'));
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
  })
);

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// Request Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 1000 : 20000, // Relaxed limit for development and testing
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => process.env.NODE_ENV !== 'production' && (req.ip === '127.0.0.1' || req.ip === '::1' || req.ip === '::ffff:127.0.0.1'),
  message: {
    success: false,
    message: 'Too many requests from this IP address. Please try again after 15 minutes.'
  }
});
app.use('/api/', apiLimiter);

// Body Parsing Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files directory for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Mount API v1 Routes
app.use('/api/v1', routes);

// Root Welcome Endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    project: 'Smart Agriculture Crop & Soil Monitoring System',
    status: 'OPERATIONAL',
    apiDocumentation: '/api/v1/health',
    version: '1.0.0'
  });
});

// Unknown Route 404 Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Centralized Error Handling Middleware
app.use(errorHandler);

// Start Server & Connect Database
const startServer = async () => {
  try {
    await connectDB();

    // Check if database needs seeding (e.g. fresh in-memory or new deployment)
    const existingUsers = await User.countDocuments();
    if (existingUsers === 0) {
      console.log('[Server] Unpopulated database detected. Auto-seeding reference standards and demo accounts...');
      await seedDatabase(false);
    } else {
      const existingMandi = await MandiPrice.countDocuments();
      if (existingMandi === 0) {
        console.log('[Server] Seeding benchmark Mandi prices & economic records...');
        await seedMarketData();
      }
    }

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`=======================================================`);
      console.log(` 🌱 Smart Agriculture Backend Server Running`);
      console.log(` 📡 Port: ${PORT} | Mode: ${process.env.NODE_ENV || 'development'}`);
      console.log(` 🚀 API Endpoint: http://localhost:${PORT}/api/v1/health`);
      console.log(`=======================================================`);
    });

    // Graceful Shutdown
    const shutdown = async () => {
      console.log('\n[Server] Gracefully shutting down...');
      server.close(() => {
        console.log('[Server] HTTP server closed.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    console.error('[Server] Critical failure during server startup:', err.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
