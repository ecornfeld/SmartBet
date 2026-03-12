import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import 'express-async-errors';
import pool from './db.js';
import initDatabase from './init-db.js';
import { parseCSV } from './parsers/csv.js';
import {
  calculateROI,
  calculateWinRate,
  getBetsByType,
  getTimeOfDayPatterns,
  getDayOfWeekPatterns,
  analyzeStreaks,
  getRiskProfile,
} from './analytics.js';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

dotenv.config();

const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());

// Auth middleware
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = user;
    next();
  });
};

// Routes

// Register
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password_hash) VALUES ($1, $2) RETURNING id, email',
      [email, hashedPassword]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({ token, user: { id: user.id, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Upload and parse CSV
app.post('/api/bets/upload', authenticateToken, upload.single('file'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const bets = await parseCSV(req.file.buffer, req.file.originalname);
    
    // Insert bets into database
    for (const bet of bets) {
      await pool.query(
        `INSERT INTO bets (user_id, bet_date, bet_time, sport, bet_type, wager, odds, result, winnings, sportsbook, notes)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          req.user.id,
          bet.bet_date,
          bet.bet_time,
          bet.sport,
          bet.bet_type,
          bet.wager,
          bet.odds,
          bet.result,
          bet.winnings,
          bet.sportsbook,
          bet.notes,
        ]
      );
    }

    res.json({ success: true, count: bets.length });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get all bets for user
app.get('/api/bets', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM bets WHERE user_id = $1 ORDER BY bet_date DESC',
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get dashboard analytics
app.get('/api/analytics/dashboard', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM bets WHERE user_id = $1',
      [req.user.id]
    );
    const bets = result.rows;

    if (bets.length === 0) {
      return res.json({
        totalBets: 0,
        roi: 0,
        winRate: 0,
        totalWagered: '0.00',
        totalWinnings: '0.00',
        riskProfile: { riskLevel: 'None', summary: 'No data yet' },
        byType: {},
        byTimeOfDay: [],
        byDayOfWeek: [],
        streaks: [],
      });
    }

    const totalWagered = bets.reduce((sum, b) => {
      const wager = parseFloat(b.wager) || 0;
      return sum + Math.abs(wager);
    }, 0);
    
    const totalWinnings = bets.reduce((sum, b) => {
      const winnings = parseFloat(b.winnings) || 0;
      return sum + winnings;
    }, 0);

    res.json({
      totalBets: bets.length,
      roi: calculateROI(bets),
      winRate: calculateWinRate(bets),
      totalWagered: String(totalWagered.toFixed(2)),
      totalWinnings: String(totalWinnings.toFixed(2)),
      riskProfile: getRiskProfile(bets),
      byType: getBetsByType(bets),
      byTimeOfDay: getTimeOfDayPatterns(bets),
      byDayOfWeek: getDayOfWeekPatterns(bets),
      streaks: analyzeStreaks(bets),
    });
  } catch (err) {
    console.error('Analytics error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize DB and start server
const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await initDatabase();
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
};

start();