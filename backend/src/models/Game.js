import { getDatabase } from '../database/db.js';

/**
 * Game Model - handles all game-related database operations
 */
export class Game {
  /**
   * Create a new game
   */
  static create({ category, totalQuestions }) {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO games (category, total_questions)
      VALUES (?, ?)
    `);
    
    const result = stmt.run(category, totalQuestions);
    return this.findById(result.lastInsertRowid);
  }

  /**
   * Find a game by ID
   */
  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM games WHERE id = ?');
    return stmt.get(id);
  }

  /**
   * Update game progress
   */
  static updateProgress(id, { correctAnswers, totalScore, percentCorrect }) {
    const db = getDatabase();
    const stmt = db.prepare(`
      UPDATE games 
      SET correct_answers = ?,
          total_score = ?,
          percent_correct = ?
      WHERE id = ?
    `);
    
    stmt.run(correctAnswers, totalScore, percentCorrect, id);
    return this.findById(id);
  }

  /**
   * Complete a game
   */
  static complete(id, durationSeconds) {
    const db = getDatabase();
    const stmt = db.prepare(`
      UPDATE games 
      SET status = 'completed',
          duration_seconds = ?
      WHERE id = ?
    `);
    
    stmt.run(durationSeconds, id);
    return this.findById(id);
  }

  /**
   * Get all games with optional filters
   */
  static findAll({ category, limit = 50, offset = 0, orderBy = 'date_played', orderDir = 'DESC' } = {}) {
    const db = getDatabase();
    
    let query = 'SELECT * FROM games WHERE 1=1';
    const params = [];
    
    if (category) {
      query += ' AND category = ?';
      params.push(category);
    }
    
    query += ` ORDER BY ${orderBy} ${orderDir} LIMIT ? OFFSET ?`;
    params.push(limit, offset);
    
    const stmt = db.prepare(query);
    return stmt.all(...params);
  }

  /**
   * Get game statistics
   */
  static getStats() {
    const db = getDatabase();
    
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_games,
        SUM(total_score) as total_points,
        AVG(percent_correct) as avg_percent_correct,
        MAX(total_score) as highest_score
      FROM games 
      WHERE status = 'completed'
    `).get();
    
    const categoryStats = db.prepare(`
      SELECT 
        category,
        COUNT(*) as games_played,
        AVG(percent_correct) as avg_percent,
        MAX(total_score) as best_score
      FROM games
      WHERE status = 'completed'
      GROUP BY category
      ORDER BY games_played DESC
    `).all();
    
    return {
      ...stats,
      by_category: categoryStats
    };
  }

  /**
   * Get recent games
   */
  static getRecent(limit = 10) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM games 
      WHERE status = 'completed'
      ORDER BY date_played DESC 
      LIMIT ?
    `);
    return stmt.all(limit);
  }

  /**
   * Delete a game
   */
  static delete(id) {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM games WHERE id = ?');
    return stmt.run(id);
  }
}

export default Game;

