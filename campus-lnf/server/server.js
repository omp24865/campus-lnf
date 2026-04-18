/**
 * server.js — Entry point for the Campus Lost & Found API
 * Sets up Express, connects to MongoDB, and mounts all routes.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler } = require('./middleware/errorMiddleware');

// Load environment variables
dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// ─── CORS ──────────────────────────────────────────────────────────────────────
// In development the React proxy handles this; in production we allow same origin
const corsOptions = {
  origin: process.env.NODE_ENV === 'production'
    ? process.env.CLIENT_ORIGIN || true   // set CLIENT_ORIGIN in prod .env if needed
    : 'http://localhost:3000',
  credentials: true,
};
app.use(cors(corsOptions));

// ─── Body Parsers ─────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// ─── Static Files ─────────────────────────────────────────────────────────────
// Serve uploaded images
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// In production, serve the built React app
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '..', 'client', 'build')));
}

// ─── API Routes ───────────────────────────────────────────────────────────────
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/items', require('./routes/itemRoutes'));

// Health check
app.get('/api/health', (_req, res) =>
  res.json({ status: 'OK', message: 'Campus LnF API is running', env: process.env.NODE_ENV })
);

// ─── Production Catch-all (serve React index.html for client-side routes) ─────
if (process.env.NODE_ENV === 'production') {
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '..', 'client', 'build', 'index.html'));
  });
}

// ─── Centralized Error Handler ────────────────────────────────────────────────
app.use(errorHandler);

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📂 Uploads served at http://localhost:${PORT}/uploads`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`🔗 API health: http://localhost:${PORT}/api/health`);
  }
});
