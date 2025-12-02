import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// Create test database
const testDb = await (async () => {
  const { createTestDatabase } = await import('../helpers/testDb.js');
  return createTestDatabase();
})();

// Mock the database module
jest.unstable_mockModule('../../database/db.js', () => ({
  getDatabase: () => testDb,
  initializeDatabase: () => testDb,
  closeDatabase: () => {}
}));

// Import after mocking
const { default: statsRoutes } = await import('../../routes/statsRoutes.js');
const { Game } = await import('../../models/Game.js');
const { Question } = await import('../../models/Question.js');
const { clearTables } = await import('../helpers/testDb.js');

describe('Stats Routes', () => {
  let app;

  beforeAll(() => {
    // Setup Express app
    app = express();
    app.use(express.json());
    app.use('/api/stats', statsRoutes);
  });

  beforeEach(() => {
    clearTables(testDb);
  });

  describe('GET /api/stats/games', () => {
    beforeEach(() => {
      // Create test games
      const game1 = Game.create({ category: 'Science', totalQuestions: 10 });
      Game.updateProgress(game1.id, { correctAnswers: 8, totalScore: 8, percentCorrect: 80 });
      Game.complete(game1.id, 120);

      const game2 = Game.create({ category: 'History', totalQuestions: 10 });
      Game.updateProgress(game2.id, { correctAnswers: 6, totalScore: 6, percentCorrect: 60 });
      Game.complete(game2.id, 150);

      const game3 = Game.create({ category: 'Science', totalQuestions: 5 });
      Game.updateProgress(game3.id, { correctAnswers: 4, totalScore: 4, percentCorrect: 80 });
      Game.complete(game3.id, 90);
    });

    it('should return all completed games', async () => {
      const response = await request(app)
        .get('/api/stats/games')
        .expect(200);

      expect(response.body.games).toBeDefined();
      expect(Array.isArray(response.body.games)).toBe(true);
      expect(response.body.games.length).toBeGreaterThan(0);
    });

    it('should include pagination info', async () => {
      const response = await request(app)
        .get('/api/stats/games')
        .expect(200);

      expect(response.body.pagination).toBeDefined();
      expect(response.body.pagination.limit).toBeDefined();
      expect(response.body.pagination.offset).toBeDefined();
      expect(response.body.pagination.total).toBeDefined();
    });

    it('should filter games by category', async () => {
      const response = await request(app)
        .get('/api/stats/games?category=Science')
        .expect(200);

      expect(response.body.games.every(g => g.category === 'Science')).toBe(true);
      expect(response.body.filters.category).toBe('Science');
    });

    it('should respect limit parameter', async () => {
      const response = await request(app)
        .get('/api/stats/games?limit=2')
        .expect(200);

      expect(response.body.games.length).toBeLessThanOrEqual(2);
      expect(response.body.pagination.limit).toBe(2);
    });

    it('should handle orderBy parameter', async () => {
      const response = await request(app)
        .get('/api/stats/games?orderBy=total_score&orderDir=ASC')
        .expect(200);

      expect(response.body.filters.orderBy).toBe('total_score');
      expect(response.body.filters.orderDir).toBe('ASC');
    });

    it('should prevent SQL injection in orderBy', async () => {
      const response = await request(app)
        .get('/api/stats/games?orderBy=malicious_field')
        .expect(200);

      // Should default to safe field
      expect(response.body.filters.orderBy).toBe('date_played');
    });

    it('should handle empty results', async () => {
      // Clear all games
      clearTables(testDb);

      const response = await request(app)
        .get('/api/stats/games')
        .expect(200);

      expect(response.body.games).toEqual([]);
      expect(response.body.pagination.total).toBe(0);
    });
  });

  describe('GET /api/stats/summary', () => {
    beforeEach(() => {
      // Create test games with various scores
      const game1 = Game.create({ category: 'Science', totalQuestions: 10 });
      Game.updateProgress(game1.id, { correctAnswers: 8, totalScore: 8, percentCorrect: 80 });
      Game.complete(game1.id, 120);

      const game2 = Game.create({ category: 'History', totalQuestions: 10 });
      Game.updateProgress(game2.id, { correctAnswers: 6, totalScore: 6, percentCorrect: 60 });
      Game.complete(game2.id, 150);

      const game3 = Game.create({ category: 'Science', totalQuestions: 5 });
      Game.updateProgress(game3.id, { correctAnswers: 5, totalScore: 5, percentCorrect: 100 });
      Game.complete(game3.id, 90);
    });

    it('should return summary statistics', async () => {
      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      // Check for the actual response structure
      expect(response.body.overall).toBeDefined();
      expect(response.body.overall.totalGames).toBeDefined();
      expect(response.body.overall.totalPoints).toBeDefined();
      expect(response.body.overall.avgPercentCorrect).toBeDefined();
      expect(response.body.overall.highestScore).toBeDefined();
    });

    it('should calculate total games correctly', async () => {
      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      expect(response.body.overall.totalGames).toBe(3);
    });

    it('should calculate total points correctly', async () => {
      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      expect(response.body.overall.totalPoints).toBe(19); // 8 + 6 + 5
    });

    it('should return category statistics', async () => {
      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      expect(response.body.byCategory).toBeDefined();
      expect(Array.isArray(response.body.byCategory)).toBe(true);
    });

    it('should group stats by category correctly', async () => {
      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      const scienceStats = response.body.byCategory.find(c => c.category === 'Science');
      expect(scienceStats).toBeDefined();
      expect(scienceStats.games_played).toBe(2);
    });

    it('should include recent games', async () => {
      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      expect(response.body.recentGames).toBeDefined();
      expect(Array.isArray(response.body.recentGames)).toBe(true);
    });

    it('should handle empty database', async () => {
      clearTables(testDb);

      const response = await request(app)
        .get('/api/stats/summary')
        .expect(200);

      expect(response.body.overall.totalGames).toBe(0);
      expect(response.body.recentGames).toEqual([]);
    });
  });

  describe('GET /api/stats/game/:id', () => {
    let gameId;

    beforeEach(() => {
      // Create a game with questions and answers
      const game = Game.create({ category: 'Technology', totalQuestions: 3 });
      gameId = game.id;

      const questions = [
        {
          gameId: game.id,
          questionNumber: 1,
          questionText: 'Question 1?',
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A',
          difficulty: 'easy',
          explanation: 'Explanation 1'
        },
        {
          gameId: game.id,
          questionNumber: 2,
          questionText: 'Question 2?',
          options: { A: 'A', B: 'B', C: 'C', D: 'D' },
          correctAnswer: 'B',
          difficulty: 'medium',
          explanation: 'Explanation 2'
        }
      ];
      Question.createMany(questions);

      // Answer some questions
      const allQuestions = Question.findByGameId(game.id);
      Question.submitAnswer(allQuestions[0].id, 'A'); // Correct
      Question.submitAnswer(allQuestions[1].id, 'A'); // Incorrect

      Game.updateProgress(game.id, { correctAnswers: 1, totalScore: 1, percentCorrect: 50 });
      Game.complete(game.id, 100);
    });

    it('should return detailed game info', async () => {
      const response = await request(app)
        .get(`/api/stats/game/${gameId}`)
        .expect(200);

      expect(response.body.game).toBeDefined();
      expect(response.body.game.id).toBe(gameId);
      expect(response.body.questions).toBeDefined();
    });

    it('should include all questions with answers', async () => {
      const response = await request(app)
        .get(`/api/stats/game/${gameId}`)
        .expect(200);

      expect(Array.isArray(response.body.questions)).toBe(true);
      expect(response.body.questions.length).toBeGreaterThan(0);
    });

    it('should show correct and incorrect answers', async () => {
      const response = await request(app)
        .get(`/api/stats/game/${gameId}`)
        .expect(200);

      const answeredQuestions = response.body.questions.filter(q => q.userAnswer !== null);
      expect(answeredQuestions.length).toBeGreaterThan(0);
    });

    it('should return 404 for non-existent game', async () => {
      const response = await request(app)
        .get('/api/stats/game/99999')
        .expect(404);

      expect(response.body.error).toBe('Game not found');
    });

    it('should include game statistics', async () => {
      const response = await request(app)
        .get(`/api/stats/game/${gameId}`)
        .expect(200);

      expect(response.body.game.category).toBe('Technology');
      expect(response.body.game.status).toBe('completed');
      expect(response.body.game.correctAnswers).toBeDefined();
      expect(response.body.game.percentCorrect).toBeDefined();
      expect(response.body.game.totalScore).toBeDefined();
    });
  });

  describe('GET /api/stats/recent', () => {
    beforeEach(() => {
      // Create games with varying scores
      for (let i = 0; i < 5; i++) {
        const game = Game.create({ category: 'Science', totalQuestions: 10 });
        const score = 5 + i;
        Game.updateProgress(game.id, { 
          correctAnswers: score, 
          totalScore: score, 
          percentCorrect: score * 10 
        });
        Game.complete(game.id, 120);
      }
    });

    it('should return recent games', async () => {
      const response = await request(app)
        .get('/api/stats/recent')
        .expect(200);

      expect(response.body.games).toBeDefined();
      expect(Array.isArray(response.body.games)).toBe(true);
      expect(response.body.count).toBeDefined();
    });

    it('should respect limit parameter', async () => {
      const response = await request(app)
        .get('/api/stats/recent?limit=3')
        .expect(200);

      expect(response.body.games.length).toBeLessThanOrEqual(3);
      expect(response.body.count).toBe(response.body.games.length);
    });

    it('should handle empty database', async () => {
      clearTables(testDb);

      const response = await request(app)
        .get('/api/stats/recent')
        .expect(200);

      expect(response.body.games).toEqual([]);
      expect(response.body.count).toBe(0);
    });
  });
});
