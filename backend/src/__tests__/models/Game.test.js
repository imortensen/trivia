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
const { Game } = await import('../../models/Game.js');
const { clearTables } = await import('../helpers/testDb.js');

describe('Game Model', () => {
  beforeEach(() => {
    // Clear tables before each test
    clearTables(testDb);
  });

  describe('create', () => {
    it('should create a new game with valid data', () => {
      const gameData = {
        category: 'Science',
        totalQuestions: 10
      };

      const game = Game.create(gameData);

      expect(game).toBeDefined();
      expect(game.id).toBeDefined();
      expect(game.category).toBe('Science');
      expect(game.total_questions).toBe(10);
      expect(game.correct_answers).toBe(0);
      expect(game.total_score).toBe(0);
      expect(game.percent_correct).toBe(0);
      expect(game.status).toBe('in_progress');
    });

    it('should create multiple games independently', () => {
      const game1 = Game.create({ category: 'History', totalQuestions: 5 });
      const game2 = Game.create({ category: 'Geography', totalQuestions: 8 });

      expect(game1.id).not.toBe(game2.id);
      expect(game1.category).toBe('History');
      expect(game2.category).toBe('Geography');
    });
  });

  describe('findById', () => {
    it('should find an existing game by id', () => {
      const created = Game.create({ category: 'Music', totalQuestions: 7 });
      const found = Game.findById(created.id);

      expect(found).toBeDefined();
      expect(found.id).toBe(created.id);
      expect(found.category).toBe('Music');
      expect(found.total_questions).toBe(7);
    });

    it('should return undefined for non-existent game', () => {
      const found = Game.findById(99999);
      expect(found).toBeUndefined();
    });
  });

  describe('updateProgress', () => {
    it('should update game progress correctly', () => {
      const game = Game.create({ category: 'Sports', totalQuestions: 10 });
      
      const updated = Game.updateProgress(game.id, {
        correctAnswers: 7,
        totalScore: 7,
        percentCorrect: 70
      });

      expect(updated.correct_answers).toBe(7);
      expect(updated.total_score).toBe(7);
      expect(updated.percent_correct).toBe(70);
    });

    it('should maintain game id when updating', () => {
      const game = Game.create({ category: 'Technology', totalQuestions: 5 });
      const originalId = game.id;
      
      const updated = Game.updateProgress(game.id, {
        correctAnswers: 3,
        totalScore: 3,
        percentCorrect: 60
      });

      expect(updated.id).toBe(originalId);
    });
  });

  describe('complete', () => {
    it('should mark game as completed', () => {
      const game = Game.create({ category: 'Literature', totalQuestions: 6 });
      
      const completed = Game.complete(game.id, 120);

      expect(completed.status).toBe('completed');
      expect(completed.duration_seconds).toBe(120);
    });

    it('should preserve game data when completing', () => {
      const game = Game.create({ category: 'Art & Culture', totalQuestions: 8 });
      Game.updateProgress(game.id, {
        correctAnswers: 5,
        totalScore: 5,
        percentCorrect: 62.5
      });
      
      const completed = Game.complete(game.id, 180);

      expect(completed.category).toBe('Art & Culture');
      expect(completed.correct_answers).toBe(5);
      expect(completed.status).toBe('completed');
    });
  });

  describe('findAll', () => {
    beforeEach(() => {
      // Create test games
      Game.create({ category: 'Science', totalQuestions: 10 });
      Game.create({ category: 'History', totalQuestions: 8 });
      Game.create({ category: 'Science', totalQuestions: 5 });
    });

    it('should return all games without filters', () => {
      const games = Game.findAll();
      expect(games).toHaveLength(3);
    });

    it('should filter games by category', () => {
      const scienceGames = Game.findAll({ category: 'Science' });
      expect(scienceGames).toHaveLength(2);
      expect(scienceGames.every(g => g.category === 'Science')).toBe(true);
    });

    it('should respect limit parameter', () => {
      const games = Game.findAll({ limit: 2 });
      expect(games).toHaveLength(2);
    });

    it('should respect offset parameter', () => {
      const firstGame = Game.findAll({ limit: 1, offset: 0 })[0];
      const secondGame = Game.findAll({ limit: 1, offset: 1 })[0];
      expect(firstGame.id).not.toBe(secondGame.id);
    });
  });

  describe('getStats', () => {
    beforeEach(() => {
      // Create and complete test games with scores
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

    it('should calculate overall statistics correctly', () => {
      const stats = Game.getStats();

      expect(stats.total_games).toBe(3);
      expect(stats.total_points).toBe(18); // 8 + 6 + 4
      expect(stats.highest_score).toBe(8);
    });

    it('should calculate category-specific statistics', () => {
      const stats = Game.getStats();

      expect(stats.by_category).toHaveLength(2);
      
      const scienceStats = stats.by_category.find(c => c.category === 'Science');
      expect(scienceStats.games_played).toBe(2);
      expect(scienceStats.best_score).toBe(8);
    });
  });

  describe('getRecent', () => {
    it('should return recent completed games', () => {
      const game1 = Game.create({ category: 'Music', totalQuestions: 5 });
      Game.complete(game1.id, 60);

      const game2 = Game.create({ category: 'Sports', totalQuestions: 7 });
      Game.complete(game2.id, 80);

      const recent = Game.getRecent(10);
      expect(recent).toHaveLength(2);
      // Both games should be completed
      expect(recent.every(g => g.status === 'completed')).toBe(true);
      // Check categories are present
      const categories = recent.map(g => g.category);
      expect(categories).toContain('Music');
      expect(categories).toContain('Sports');
    });

    it('should respect limit parameter', () => {
      for (let i = 0; i < 5; i++) {
        const game = Game.create({ category: 'General Knowledge', totalQuestions: 5 });
        Game.complete(game.id, 60);
      }

      const recent = Game.getRecent(3);
      expect(recent).toHaveLength(3);
    });

    it('should only return completed games', () => {
      Game.create({ category: 'History', totalQuestions: 5 }); // Not completed
      
      const game2 = Game.create({ category: 'Science', totalQuestions: 5 });
      Game.complete(game2.id, 60);

      const recent = Game.getRecent(10);
      expect(recent).toHaveLength(1);
      expect(recent[0].status).toBe('completed');
    });
  });

  describe('delete', () => {
    it('should delete a game by id', () => {
      const game = Game.create({ category: 'Technology', totalQuestions: 5 });
      const gameId = game.id;

      Game.delete(gameId);

      const found = Game.findById(gameId);
      expect(found).toBeUndefined();
    });

    it('should not affect other games when deleting', () => {
      const game1 = Game.create({ category: 'History', totalQuestions: 5 });
      const game2 = Game.create({ category: 'Science', totalQuestions: 5 });

      Game.delete(game1.id);

      const found = Game.findById(game2.id);
      expect(found).toBeDefined();
    });
  });
});
