import Database from 'better-sqlite3';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * Create an in-memory test database with schema
 * This creates an isolated database for each test suite
 */
export function createTestDatabase() {
  // Use in-memory database for fast, isolated tests
  const db = new Database(':memory:');
  
  // Enable foreign keys
  db.pragma('foreign_keys = ON');
  
  // Create schema
  db.exec(`
    CREATE TABLE IF NOT EXISTS games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      total_questions INTEGER NOT NULL,
      correct_answers INTEGER DEFAULT 0,
      total_score INTEGER DEFAULT 0,
      percent_correct REAL DEFAULT 0,
      date_played DATETIME DEFAULT CURRENT_TIMESTAMP,
      status TEXT DEFAULT 'in_progress',
      duration_seconds INTEGER
    )
  `);

  db.exec(`
    CREATE TABLE IF NOT EXISTS questions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      game_id INTEGER NOT NULL,
      question_number INTEGER NOT NULL,
      question_text TEXT NOT NULL,
      option_a TEXT NOT NULL,
      option_b TEXT NOT NULL,
      option_c TEXT NOT NULL,
      option_d TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      difficulty TEXT DEFAULT 'medium',
      explanation TEXT,
      user_answer TEXT,
      is_correct INTEGER,
      answered_at DATETIME,
      FOREIGN KEY (game_id) REFERENCES games (id) ON DELETE CASCADE
    )
  `);

  return db;
}

/**
 * Clear all data from tables
 */
export function clearTables(db) {
  // Disable foreign keys temporarily for clean deletion
  db.pragma('foreign_keys = OFF');
  db.prepare('DELETE FROM questions').run();
  db.prepare('DELETE FROM games').run();
  db.pragma('foreign_keys = ON');
}

/**
 * Close database connection
 */
export function closeDatabase(db) {
  if (db) {
    try {
      db.close();
    } catch (error) {
      // Ignore close errors
    }
  }
}

/**
 * Mock the database module to use our test database
 */
export function mockDatabaseModule(testDb) {
  // Store original module
  const originalGetDatabase = global.getDatabase;
  
  // Mock getDatabase to return our test database
  global.getDatabase = () => testDb;
  
  // Return cleanup function
  return () => {
    if (originalGetDatabase) {
      global.getDatabase = originalGetDatabase;
    }
  };
}
