require('dotenv').config();
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const connectDB = require('./config/database');
const routes = require('./routes/index');
const { handleErrors, handleNotFound } = require('./middleware/errorHandlers');

const PORT = parseInt(process.env.PORT || '3000', 10);
const app = express();
const isDev = process.env.NODE_ENV !== 'production';

// CORS — in dev, allow all origins (Vite proxy strips Origin header anyway)
const allowedOrigins = (process.env.CORS_ORIGINS || '').split(',').filter(Boolean);
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || isDev || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('CORS not allowed for this origin'));
      }
    },
    credentials: true,
  })
);

// Core middlewares
app.use(cookieParser());
app.use(express.json());

// Health check
app.get('/', (req, res) => res.json({ status: 'ok', message: 'Finance Dashboard API 🚀' }));

// API routes
app.use('/api', routes);

// Error handlers — must be last
app.use(handleNotFound);
app.use(handleErrors);

const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🌤️  Finance Dashboard API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

startServer();

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🔄 Shutting down gracefully...');
  await mongoose.connection.close();
  console.log('📦 MongoDB connection closed');
  process.exit(0);
});
