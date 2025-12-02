import { getDatabase } from '../database/db.js';

/**
 * Question Model - handles all question-related database operations
 */
export class Question {
  /**
   * Create a new question
   */
  static create({ 
    gameId, 
    questionNumber, 
    questionText, 
    options, 
    correctAnswer,
    difficulty = 'medium',
    explanation = null
  }) {
    const db = getDatabase();
    const stmt = db.prepare(`
      INSERT INTO questions (
        game_id, 
        question_number, 
        question_text, 
        option_a, 
        option_b, 
        option_c, 
        option_d, 
        correct_answer,
        difficulty,
        explanation
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const result = stmt.run(
      gameId,
      questionNumber,
      questionText,
      options.A,
      options.B,
      options.C,
      options.D,
      correctAnswer,
      difficulty,
      explanation
    );
    
    return this.findById(result.lastInsertRowid);
  }

  /**
   * Create multiple questions at once
   */
  static createMany(questions) {
    const db = getDatabase();
    const insert = db.prepare(`
      INSERT INTO questions (
        game_id, 
        question_number, 
        question_text, 
        option_a, 
        option_b, 
        option_c, 
        option_d, 
        correct_answer,
        difficulty,
        explanation
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const insertMany = db.transaction((questions) => {
      for (const q of questions) {
        insert.run(
          q.gameId,
          q.questionNumber,
          q.questionText,
          q.options.A,
          q.options.B,
          q.options.C,
          q.options.D,
          q.correctAnswer,
          q.difficulty || 'medium',
          q.explanation || null
        );
      }
    });
    
    insertMany(questions);
  }

  /**
   * Find a question by ID
   */
  static findById(id) {
    const db = getDatabase();
    const stmt = db.prepare('SELECT * FROM questions WHERE id = ?');
    return stmt.get(id);
  }

  /**
   * Get all questions for a game
   */
  static findByGameId(gameId) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM questions 
      WHERE game_id = ? 
      ORDER BY question_number
    `);
    return stmt.all(gameId);
  }

  /**
   * Get next unanswered question for a game
   */
  static getNextUnanswered(gameId) {
    const db = getDatabase();
    const stmt = db.prepare(`
      SELECT * FROM questions 
      WHERE game_id = ? AND user_answer IS NULL
      ORDER BY question_number
      LIMIT 1
    `);
    return stmt.get(gameId);
  }

  /**
   * Submit an answer to a question
   */
  static submitAnswer(id, userAnswer) {
    const db = getDatabase();
    
    // Get the question first to check correct answer
    const question = this.findById(id);
    if (!question) {
      throw new Error('Question not found');
    }
    
    const isCorrect = question.correct_answer === userAnswer;
    
    const stmt = db.prepare(`
      UPDATE questions 
      SET user_answer = ?,
          is_correct = ?,
          answered_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `);
    
    stmt.run(userAnswer, isCorrect ? 1 : 0, id);
    
    return {
      ...this.findById(id),
      is_correct: isCorrect
    };
  }

  /**
   * Get question statistics for a game
   */
  static getGameQuestionStats(gameId) {
    const db = getDatabase();
    
    const stats = db.prepare(`
      SELECT 
        COUNT(*) as total_questions,
        SUM(CASE WHEN user_answer IS NOT NULL THEN 1 ELSE 0 END) as answered,
        SUM(CASE WHEN is_correct = 1 THEN 1 ELSE 0 END) as correct,
        SUM(CASE WHEN is_correct = 0 THEN 1 ELSE 0 END) as incorrect
      FROM questions
      WHERE game_id = ?
    `).get(gameId);
    
    return stats;
  }

  /**
   * Delete all questions for a game
   */
  static deleteByGameId(gameId) {
    const db = getDatabase();
    const stmt = db.prepare('DELETE FROM questions WHERE game_id = ?');
    return stmt.run(gameId);
  }
}

export default Question;

