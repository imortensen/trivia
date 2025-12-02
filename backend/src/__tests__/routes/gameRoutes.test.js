import { jest } from '@jest/globals';
import request from 'supertest';
import express from 'express';

// Create test database
const testDb = await (async () => {
  const { createTestDatabase } = await import('../helpers/testDb.js');
  return createTestDatabase();
})();

// Mock the LLM service
const mockGenerateQuestionsWithRetry = jest.fn();
jest.unstable_mockModule('../../services/llmService.js', () => ({
  generateQuestionsWithRetry: mockGenerateQuestionsWithRetry
}));

// Mock the database module
jest.unstable_mockModule('../../database/db.js', () => ({
  getDatabase: () => testDb,
  initializeDatabase: () => testDb,
  closeDatabase: () => {}
}));

// Import after mocking
const { default: gameRoutes } = await import('../../routes/gameRoutes.js');
const { Game } = await import('../../models/Game.js');
const { Question } = await import('../../models/Question.js');
const { clearTables } = await import('../helpers/testDb.js');

describe('Game Routes', () => {
  let app;

  beforeAll(() => {
    // Setup Express app
    app = express();
    app.use(express.json());
    app.use('/api/game', gameRoutes);
  });

  beforeEach(() => {
    clearTables(testDb);
    jest.clearAllMocks();
  });

  describe('POST /api/game/start', () => {
    it('should start a new game successfully', async () => {
      // Mock question generation
      mockGenerateQuestionsWithRetry.mockResolvedValue([
        {
          questionText: 'Test question 1?',
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'B',
          difficulty: 'easy',
          explanation: 'Test explanation'
        },
        {
          questionText: 'Test question 2?',
          options: { A: 'A', B: 'B', C: 'C', D: 'D' },
          correctAnswer: 'C',
          difficulty: 'medium',
          explanation: 'Another explanation'
        }
      ]);

      const response = await request(app)
        .post('/api/game/start')
        .send({
          category: 'Science',
          questionCount: 2
        })
        .expect(201);

      expect(response.body.gameId).toBeDefined();
      expect(response.body.category).toBe('Science');
      expect(response.body.totalQuestions).toBe(2);
      expect(response.body.message).toBe('Game started successfully');
    });

    it('should return 400 for missing category', async () => {
      const response = await request(app)
        .post('/api/game/start')
        .send({
          questionCount: 5
        })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for missing questionCount', async () => {
      const response = await request(app)
        .post('/api/game/start')
        .send({
          category: 'History'
        })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should return 400 for invalid question count (too low)', async () => {
      const response = await request(app)
        .post('/api/game/start')
        .send({
          category: 'Science',
          questionCount: 0
        })
        .expect(400);

      // questionCount: 0 is falsy, so it returns "Missing required fields"
      expect(response.body.error).toBe('Missing required fields');
    });

    it('should return 400 for invalid question count (too high)', async () => {
      const response = await request(app)
        .post('/api/game/start')
        .send({
          category: 'Science',
          questionCount: 21
        })
        .expect(400);

      expect(response.body.error).toBe('Invalid question count');
    });

    it('should handle LLM service errors', async () => {
      mockGenerateQuestionsWithRetry.mockRejectedValue(new Error('LLM service failed'));

      const response = await request(app)
        .post('/api/game/start')
        .send({
          category: 'History',
          questionCount: 5
        })
        .expect(500);

      expect(response.body.error).toBe('Failed to start game');
    });
  });

  describe('GET /api/game/:gameId/question', () => {
    let gameId;

    beforeEach(() => {
      // Create a game with questions
      const game = Game.create({ category: 'Science', totalQuestions: 3 });
      gameId = game.id;

      Question.createMany([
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
      ]);
    });

    it('should get next unanswered question', async () => {
      const response = await request(app)
        .get(`/api/game/${gameId}/question`)
        .expect(200);

      // Response is NOT nested in .question - it's at the root level
      expect(response.body.questionId).toBeDefined();
      expect(response.body.questionNumber).toBe(1);
      expect(response.body.totalQuestions).toBe(3);
      expect(response.body.questionText).toBe('Question 1?');
      expect(response.body.options).toBeDefined();
      expect(response.body.difficulty).toBe('easy');
    });

    it('should not expose correct answer in question', async () => {
      const response = await request(app)
        .get(`/api/game/${gameId}/question`)
        .expect(200);

      // Should not include correctAnswer or explanation
      expect(response.body.correctAnswer).toBeUndefined();
      expect(response.body.explanation).toBeUndefined();
    });

    it('should return 404 for non-existent game', async () => {
      const response = await request(app)
        .get('/api/game/99999/question')
        .expect(404);

      expect(response.body.error).toBe('Game not found');
    });

    it('should return 200 with message when all questions answered', async () => {
      // Answer all questions
      const questions = Question.findByGameId(gameId);
      questions.forEach(q => Question.submitAnswer(q.id, 'A'));

      const response = await request(app)
        .get(`/api/game/${gameId}/question`)
        .expect(200);

      // Returns 200 with allQuestionsAnswered flag, not 404
      expect(response.body.allQuestionsAnswered).toBe(true);
      expect(response.body.message).toBe('No more questions');
    });
  });

  describe('POST /api/game/answer', () => {
    let gameId;
    let questionId;

    beforeEach(() => {
      const game = Game.create({ category: 'Science', totalQuestions: 2 });
      gameId = game.id;

      const question = Question.create({
        gameId: game.id,
        questionNumber: 1,
        questionText: 'What is 2+2?',
        options: { A: '3', B: '4', C: '5', D: '6' },
        correctAnswer: 'B',
        difficulty: 'easy',
        explanation: '2+2=4'
      });
      questionId = question.id;
    });

    it('should submit correct answer successfully', async () => {
      const response = await request(app)
        .post('/api/game/answer')
        .send({
          questionId,
          answer: 'B'
        })
        .expect(200);

      expect(response.body.isCorrect).toBe(true);
      expect(response.body.correctAnswer).toBe('B');
      expect(response.body.explanation).toBeDefined();
      expect(response.body.currentScore).toBe(1);
    });

    it('should submit incorrect answer and show it was wrong', async () => {
      const response = await request(app)
        .post('/api/game/answer')
        .send({
          questionId,
          answer: 'A'
        })
        .expect(200);

      expect(response.body.isCorrect).toBe(false);
      expect(response.body.correctAnswer).toBe('B');
      expect(response.body.currentScore).toBe(0);
    });

    it('should return 400 for missing questionId', async () => {
      const response = await request(app)
        .post('/api/game/answer')
        .send({
          answer: 'A'
        })
        .expect(400);

      expect(response.body.error).toBe('Missing required fields');
    });

    it('should return 400 for missing answer', async () => {
      const response = await request(app)
        .post('/api/game/answer')
        .send({
          questionId
        })
        .expect(400);

      expect(response.body.error).toBe('Missing required fields');
    });

    it('should return 500 for non-existent question', async () => {
      const response = await request(app)
        .post('/api/game/answer')
        .send({
          questionId: 99999,
          answer: 'A'
        })
        .expect(500);

      // Will throw an error when trying to find the question
      expect(response.body.error).toBe('Failed to submit answer');
    });

    it('should return 400 for invalid answer format', async () => {
      const response = await request(app)
        .post('/api/game/answer')
        .send({
          questionId,
          answer: 'X'
        })
        .expect(400);

      expect(response.body.error).toBe('Invalid answer');
    });
  });

  describe('POST /api/game/:gameId/end', () => {
    let gameId;

    beforeEach(() => {
      const game = Game.create({ category: 'History', totalQuestions: 3 });
      gameId = game.id;

      const questions = [
        {
          gameId: game.id,
          questionNumber: 1,
          questionText: 'Q1?',
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A',
          difficulty: 'easy',
          explanation: 'Exp1'
        },
        {
          gameId: game.id,
          questionNumber: 2,
          questionText: 'Q2?',
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'B',
          difficulty: 'medium',
          explanation: 'Exp2'
        }
      ];
      Question.createMany(questions);
    });

    it('should end game successfully', async () => {
      // Answer questions
      const questions = Question.findByGameId(gameId);
      Question.submitAnswer(questions[0].id, 'A'); // Correct
      Question.submitAnswer(questions[1].id, 'A'); // Incorrect
      
      // Update game progress
      Game.updateProgress(gameId, { correctAnswers: 1, totalScore: 1, percentCorrect: 33.33 });

      const response = await request(app)
        .post(`/api/game/${gameId}/end`)
        .send({
          durationSeconds: 120
        })
        .expect(200);

      expect(response.body.finalScore).toBeDefined();
      expect(response.body.totalQuestions).toBe(3);
      expect(response.body.correctAnswers).toBe(1);
      expect(response.body.stats).toBeDefined();
      expect(response.body.questions).toBeDefined();
    });

    it('should return 404 for non-existent game', async () => {
      const response = await request(app)
        .post('/api/game/99999/end')
        .send({
          durationSeconds: 60
        })
        .expect(404);

      expect(response.body.error).toBe('Game not found');
    });

    it('should handle game with no answers', async () => {
      const response = await request(app)
        .post(`/api/game/${gameId}/end`)
        .send({
          durationSeconds: 30
        })
        .expect(200);

      expect(response.body.correctAnswers).toBe(0);
      expect(response.body.stats.correct).toBe(0);
    });
  });
});
