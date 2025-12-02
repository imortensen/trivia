import { jest } from '@jest/globals';

// Mock the database module before importing models
const testDb = await (async () => {
  const { createTestDatabase } = await import('../helpers/testDb.js');
  return createTestDatabase();
})();

jest.unstable_mockModule('../../database/db.js', () => ({
  getDatabase: () => testDb,
  initializeDatabase: () => testDb,
  closeDatabase: () => {}
}));

// Now import the models
const { Question } = await import('../../models/Question.js');
const { Game } = await import('../../models/Game.js');
const { clearTables } = await import('../helpers/testDb.js');

describe('Question Model', () => {
  let testGameId;

  beforeEach(() => {
    // Clear tables and create a fresh test game for each test
    clearTables(testDb);
    
    const game = Game.create({ category: 'Test Category', totalQuestions: 10 });
    testGameId = game.id;
  });

  describe('create', () => {
    it('should create a new question with valid data', () => {
      const questionData = {
        gameId: testGameId,
        questionNumber: 1,
        questionText: 'What is 2+2?',
        options: { A: '3', B: '4', C: '5', D: '6' },
        correctAnswer: 'B',
        difficulty: 'easy',
        explanation: '2+2 equals 4'
      };

      const question = Question.create(questionData);

      expect(question).toBeDefined();
      expect(question.id).toBeDefined();
      expect(question.question_text).toBe('What is 2+2?');
      expect(question.option_b).toBe('4');
      expect(question.correct_answer).toBe('B');
      expect(question.difficulty).toBe('easy');
      expect(question.explanation).toBe('2+2 equals 4');
    });

    it('should use default difficulty when not specified', () => {
      const questionData = {
        gameId: testGameId,
        questionNumber: 1,
        questionText: 'Test question?',
        options: { A: '1', B: '2', C: '3', D: '4' },
        correctAnswer: 'A'
      };

      const question = Question.create(questionData);
      expect(question.difficulty).toBe('medium');
    });

    it('should handle null explanation', () => {
      const questionData = {
        gameId: testGameId,
        questionNumber: 1,
        questionText: 'Test question?',
        options: { A: '1', B: '2', C: '3', D: '4' },
        correctAnswer: 'A',
        explanation: null
      };

      const question = Question.create(questionData);
      expect(question.explanation).toBeNull();
    });
  });

  describe('createMany', () => {
    it('should create multiple questions in a transaction', () => {
      const questions = [
        {
          gameId: testGameId,
          questionNumber: 1,
          questionText: 'Question 1?',
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A'
        },
        {
          gameId: testGameId,
          questionNumber: 2,
          questionText: 'Question 2?',
          options: { A: 'A', B: 'B', C: 'C', D: 'D' },
          correctAnswer: 'B'
        },
        {
          gameId: testGameId,
          questionNumber: 3,
          questionText: 'Question 3?',
          options: { A: 'Red', B: 'Blue', C: 'Green', D: 'Yellow' },
          correctAnswer: 'C'
        }
      ];

      Question.createMany(questions);

      const allQuestions = Question.findByGameId(testGameId);
      expect(allQuestions).toHaveLength(3);
      expect(allQuestions[0].question_number).toBe(1);
      expect(allQuestions[2].question_number).toBe(3);
    });

    it('should handle empty array', () => {
      expect(() => Question.createMany([])).not.toThrow();
    });
  });

  describe('findById', () => {
    it('should find an existing question by id', () => {
      const created = Question.create({
        gameId: testGameId,
        questionNumber: 1,
        questionText: 'Test?',
        options: { A: '1', B: '2', C: '3', D: '4' },
        correctAnswer: 'B'
      });

      const found = Question.findById(created.id);
      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
      expect(found.question_text).toBe('Test?');
    });

    it('should return undefined for non-existent question', () => {
      const found = Question.findById(99999);
      expect(found).toBeUndefined();
    });
  });

  describe('findByGameId', () => {
    beforeEach(() => {
      // Create test questions
      for (let i = 1; i <= 3; i++) {
        Question.create({
          gameId: testGameId,
          questionNumber: i,
          questionText: `Question ${i}?`,
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A'
        });
      }
    });

    it('should return all questions for a game', () => {
      const questions = Question.findByGameId(testGameId);
      expect(questions).toHaveLength(3);
    });

    it('should return questions in order by question_number', () => {
      const questions = Question.findByGameId(testGameId);
      expect(questions[0].question_number).toBe(1);
      expect(questions[1].question_number).toBe(2);
      expect(questions[2].question_number).toBe(3);
    });

    it('should return empty array for non-existent game', () => {
      const questions = Question.findByGameId(99999);
      expect(questions).toEqual([]);
    });
  });

  describe('getNextUnanswered', () => {
    beforeEach(() => {
      // Create test questions
      for (let i = 1; i <= 5; i++) {
        Question.create({
          gameId: testGameId,
          questionNumber: i,
          questionText: `Question ${i}?`,
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A'
        });
      }
    });

    it('should return first unanswered question', () => {
      const next = Question.getNextUnanswered(testGameId);
      expect(next).toBeDefined();
      expect(next.question_number).toBe(1);
      expect(next.user_answer).toBeNull();
    });

    it('should skip answered questions', () => {
      const first = Question.getNextUnanswered(testGameId);
      Question.submitAnswer(first.id, 'A');

      const next = Question.getNextUnanswered(testGameId);
      expect(next.question_number).toBe(2);
    });

    it('should return undefined when all questions are answered', () => {
      const questions = Question.findByGameId(testGameId);
      questions.forEach(q => Question.submitAnswer(q.id, 'A'));

      const next = Question.getNextUnanswered(testGameId);
      expect(next).toBeUndefined();
    });
  });

  describe('submitAnswer', () => {
    let questionId;

    beforeEach(() => {
      const question = Question.create({
        gameId: testGameId,
        questionNumber: 1,
        questionText: 'What is 2+2?',
        options: { A: '3', B: '4', C: '5', D: '6' },
        correctAnswer: 'B'
      });
      questionId = question.id;
    });

    it('should mark answer as correct when correct', () => {
      const result = Question.submitAnswer(questionId, 'B');
      
      expect(result.user_answer).toBe('B');
      expect(result.is_correct).toBe(true);
    });

    it('should mark answer as incorrect when wrong', () => {
      const result = Question.submitAnswer(questionId, 'A');
      
      expect(result.user_answer).toBe('A');
      expect(result.is_correct).toBe(false);
    });

    it('should throw error for non-existent question', () => {
      expect(() => {
        Question.submitAnswer(99999, 'A');
      }).toThrow('Question not found');
    });

    it('should update answered_at timestamp', () => {
      const result = Question.submitAnswer(questionId, 'B');
      expect(result.answered_at).toBeDefined();
    });
  });

  describe('getGameQuestionStats', () => {
    beforeEach(() => {
      // Create 5 questions
      for (let i = 1; i <= 5; i++) {
        Question.create({
          gameId: testGameId,
          questionNumber: i,
          questionText: `Question ${i}?`,
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A'
        });
      }
    });

    it('should count total questions correctly', () => {
      const stats = Question.getGameQuestionStats(testGameId);
      expect(stats.total_questions).toBe(5);
    });

    it('should count answered questions', () => {
      const questions = Question.findByGameId(testGameId);
      Question.submitAnswer(questions[0].id, 'A');
      Question.submitAnswer(questions[1].id, 'B');

      const stats = Question.getGameQuestionStats(testGameId);
      expect(stats.answered).toBe(2);
    });

    it('should count correct and incorrect answers', () => {
      const questions = Question.findByGameId(testGameId);
      Question.submitAnswer(questions[0].id, 'A'); // Correct
      Question.submitAnswer(questions[1].id, 'A'); // Correct
      Question.submitAnswer(questions[2].id, 'B'); // Incorrect

      const stats = Question.getGameQuestionStats(testGameId);
      expect(stats.correct).toBe(2);
      expect(stats.incorrect).toBe(1);
    });

    it('should return zeros for game with no answers', () => {
      // Create a fresh game with no answers
      clearTables(testDb);
      const newGame = Game.create({ category: 'Empty Game', totalQuestions: 3 });
      
      for (let i = 1; i <= 3; i++) {
        Question.create({
          gameId: newGame.id,
          questionNumber: i,
          questionText: `Question ${i}?`,
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A'
        });
      }

      const stats = Question.getGameQuestionStats(newGame.id);
      expect(stats.answered).toBe(0);
      expect(stats.correct).toBe(0);
      expect(stats.incorrect).toBe(0);
    });
  });

  describe('deleteByGameId', () => {
    it('should delete all questions for a game', () => {
      // Create questions
      for (let i = 1; i <= 3; i++) {
        Question.create({
          gameId: testGameId,
          questionNumber: i,
          questionText: `Question ${i}?`,
          options: { A: '1', B: '2', C: '3', D: '4' },
          correctAnswer: 'A'
        });
      }

      Question.deleteByGameId(testGameId);

      const questions = Question.findByGameId(testGameId);
      expect(questions).toHaveLength(0);
    });

    it('should not affect questions from other games', () => {
      // Create another game
      const game2 = Game.create({ category: 'Another Category', totalQuestions: 5 });

      // Create questions for both games
      Question.create({
        gameId: testGameId,
        questionNumber: 1,
        questionText: 'Game 1 Q1?',
        options: { A: '1', B: '2', C: '3', D: '4' },
        correctAnswer: 'A'
      });

      Question.create({
        gameId: game2.id,
        questionNumber: 1,
        questionText: 'Game 2 Q1?',
        options: { A: '1', B: '2', C: '3', D: '4' },
        correctAnswer: 'B'
      });

      // Delete questions from game 1
      Question.deleteByGameId(testGameId);

      // Check game 2 questions are intact
      const game2Questions = Question.findByGameId(game2.id);
      expect(game2Questions).toHaveLength(1);
    });
  });
});
