import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Frontend MERN-style server is running',
    mode: 'React + Express + Mongo-ready',
  });
});

app.get('/api/dashboard', (req, res) => {
  res.json({
    success: true,
    summary: {
      totalUsers: 128,
      activeStocks: 24,
      marketStatus: 'Bullish',
      aiChatReady: true,
    },
    stocks: [
      { symbol: 'AAPL', price: 214.8, change: 1.4 },
      { symbol: 'MSFT', price: 436.3, change: 0.9 },
      { symbol: 'GOOGL', price: 182.1, change: -0.7 },
    ],
  });
});

if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB connected successfully'))
    .catch((err) => {
      console.error('MongoDB connection error:', err.message);
    });
} else {
  console.log('No MONGO_URI provided. MongoDB is optional for local frontend-only mode.');
}

app.listen(PORT, () => {
  console.log(`Frontend server running on http://localhost:${PORT}`);
});
