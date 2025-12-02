import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase } from './database/db.js';

// Load environment variables
dotenv.config();

// Initialize database
try {
  initializeDatabase();
} catch (error) {
  console.error('Failed to initialize database. Exiting...');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Trivia API is running',
    timestamp: new Date().toISOString()
  });
});

// Import routes
import gameRoutes from './routes/gameRoutes.js';
import categoriesRoutes from './routes/categoriesRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

// Use routes
app.use('/api/game', gameRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/stats', statsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: err.message 
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/api/health`);
});

