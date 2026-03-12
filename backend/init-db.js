import pool from './db.js';

const initDatabase = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        subscription_tier VARCHAR(50) DEFAULT 'free'
      );

      CREATE TABLE IF NOT EXISTS bets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        bet_date DATE NOT NULL,
        bet_time TIME,
        sport VARCHAR(100),
        bet_type VARCHAR(100),
        wager DECIMAL(10, 2),
        odds DECIMAL(5, 2),
        result VARCHAR(20),
        winnings DECIMAL(10, 2),
        sportsbook VARCHAR(100),
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id)
      );

      CREATE INDEX IF NOT EXISTS idx_bets_user_date ON bets(user_id, bet_date);
      CREATE INDEX IF NOT EXISTS idx_bets_sport ON bets(user_id, sport);
      CREATE INDEX IF NOT EXISTS idx_bets_time ON bets(user_id, bet_time);

      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        token VARCHAR(500) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        expires_at TIMESTAMP NOT NULL
      );
    `);
    console.log('Database tables initialized successfully');
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  }
};

export default initDatabase;
