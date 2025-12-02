import express from 'express';
import Game from '../models/Game.js';
import Question from '../models/Question.js';
import { getDatabase } from '../database/db.js';

const router = express.Router();

/**
 * GET /api/stats/games
 * Get all past games with optional filters
 * 
 * Query params:
 *   - category: Filter by category (optional)
 *   - limit: Number of results per page (default: 50, max: 100)
 *   - offset: Pagination offset (default: 0)
 *   - orderBy: Sort field (default: date_played)
 *   - orderDir: Sort direction ASC/DESC (default: DESC)
 *   - status: Filter by status (optional, default: completed)
 * 
 * Returns: { games: [...], pagination: {...} }
 */
router.get('/games', async (req, res) => {
  try {
    const {
      category,
      limit = 50,
      offset = 0,
      orderBy = 'date_played',
      orderDir = 'DESC',
      status = 'completed'
    } = req.query;

    // Validate limit
    const limitNum = Math.min(parseInt(limit) || 50, 100);
    const offsetNum = parseInt(offset) || 0;

    // Validate orderBy to prevent SQL injection
    const allowedOrderFields = ['date_played', 'total_score', 'percent_correct', 'category', 'total_questions'];
    const validOrderBy = allowedOrderFields.includes(orderBy) ? orderBy : 'date_played';
    
    // Validate orderDir
    const validOrderDir = orderDir.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    // Get games with filters
    const games = Game.findAll({
      category,
      limit: limitNum + 1, // Get one extra to check if there are more
      offset: offsetNum,
      orderBy: validOrderBy,
      orderDir: validOrderDir
    });

    // Filter by status if needed
    let filteredGames = games;
    if (status) {
      filteredGames = games.filter(game => game.status === status);
    }

    // Check if there are more results
    const hasMore = filteredGames.length > limitNum;
    const results = hasMore ? filteredGames.slice(0, limitNum) : filteredGames;

    // Calculate total count (for pagination info)
    const db = getDatabase();
    let countQuery = 'SELECT COUNT(*) as total FROM games WHERE 1=1';
    const countParams = [];
    
    if (category) {
      countQuery += ' AND category = ?';
      countParams.push(category);
    }
    if (status) {
      countQuery += ' AND status = ?';
      countParams.push(status);
    }
    
    const { total } = db.prepare(countQuery).get(...countParams);

    res.json({
      games: results,
      pagination: {
        limit: limitNum,
        offset: offsetNum,
        total,
        hasMore,
        nextOffset: hasMore ? offsetNum + limitNum : null
      },
      filters: {
        category: category || null,
        status: status || null,
        orderBy: validOrderBy,
        orderDir: validOrderDir
      }
    });

  } catch (error) {
    console.error('❌ Error getting games:', error);
    res.status(500).json({
      error: 'Failed to get games',
      message: error.message
    });
  }
});

/**
 * GET /api/stats/summary
 * Get aggregate statistics across all games
 * 
 * Returns: {
 *   overall: { total_games, total_points, avg_percent_correct, highest_score },
 *   by_category: [...],
 *   recent_games: [...],
 *   performance_trend: [...]
 * }
 */
router.get('/summary', async (req, res) => {
  try {
    // Get overall statistics
    const stats = Game.getStats();

    // Get recent games for trend analysis
    const recentGames = Game.getRecent(10);

    // Calculate performance trend (last 10 games)
    const performanceTrend = recentGames.map(game => ({
      gameId: game.id,
      date: game.date_played,
      category: game.category,
      score: game.total_score,
      percentCorrect: game.percent_correct,
      totalQuestions: game.total_questions
    })).reverse(); // Reverse to show oldest to newest

    // Find best game
    const bestGame = recentGames.reduce((best, current) => {
      if (!best || current.total_score > best.total_score) {
        return current;
      }
      return best;
    }, null);

    // Find most played category
    const mostPlayedCategory = stats.by_category && stats.by_category.length > 0
      ? stats.by_category[0]
      : null;

    res.json({
      overall: {
        totalGames: stats.total_games || 0,
        totalPoints: stats.total_points || 0,
        avgPercentCorrect: stats.avg_percent_correct 
          ? parseFloat(stats.avg_percent_correct.toFixed(2)) 
          : 0,
        highestScore: stats.highest_score || 0
      },
      byCategory: stats.by_category || [],
      recentGames: recentGames.map(game => ({
        id: game.id,
        category: game.category,
        score: game.total_score,
        percentCorrect: game.percent_correct,
        totalQuestions: game.total_questions,
        datePlayed: game.date_played
      })),
      performanceTrend,
      insights: {
        bestGame: bestGame ? {
          id: bestGame.id,
          category: bestGame.category,
          score: bestGame.total_score,
          percentCorrect: bestGame.percent_correct,
          datePlayed: bestGame.date_played
        } : null,
        mostPlayedCategory: mostPlayedCategory ? {
          category: mostPlayedCategory.category,
          gamesPlayed: mostPlayedCategory.games_played,
          avgPercent: parseFloat(mostPlayedCategory.avg_percent.toFixed(2))
        } : null
      }
    });

  } catch (error) {
    console.error('❌ Error getting summary stats:', error);
    res.status(500).json({
      error: 'Failed to get summary statistics',
      message: error.message
    });
  }
});

/**
 * GET /api/stats/game/:id
 * Get detailed information for a specific game including all questions
 * 
 * Returns: {
 *   game: {...},
 *   questions: [...],
 *   stats: {...}
 * }
 */
router.get('/game/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Get game details
    const game = Game.findById(id);
    
    if (!game) {
      return res.status(404).json({
        error: 'Game not found',
        message: `No game found with ID ${id}`
      });
    }

    // Get all questions for this game
    const questions = Question.findByGameId(id);

    // Get question statistics
    const questionStats = Question.getGameQuestionStats(id);

    // Format questions with full details
    const questionDetails = questions.map(q => ({
      questionNumber: q.question_number,
      questionText: q.question_text,
      options: {
        A: q.option_a,
        B: q.option_b,
        C: q.option_c,
        D: q.option_d
      },
      correctAnswer: q.correct_answer,
      userAnswer: q.user_answer,
      isCorrect: q.is_correct === 1,
      answeredAt: q.answered_at
    }));

    res.json({
      game: {
        id: game.id,
        category: game.category,
        status: game.status,
        totalQuestions: game.total_questions,
        correctAnswers: game.correct_answers,
        totalScore: game.total_score,
        percentCorrect: game.percent_correct,
        datePlayed: game.date_played,
        durationSeconds: game.duration_seconds
      },
      questions: questionDetails,
      stats: {
        totalQuestions: questionStats.total_questions,
        answered: questionStats.answered,
        correct: questionStats.correct,
        incorrect: questionStats.incorrect,
        unanswered: questionStats.total_questions - questionStats.answered
      }
    });

  } catch (error) {
    console.error('❌ Error getting game details:', error);
    res.status(500).json({
      error: 'Failed to get game details',
      message: error.message
    });
  }
});

/**
 * GET /api/stats/categories
 * Get statistics by category
 * 
 * Returns: Array of category statistics
 */
router.get('/categories', async (req, res) => {
  try {
    const stats = Game.getStats();

    res.json({
      categories: stats.by_category || [],
      total: stats.by_category ? stats.by_category.length : 0
    });

  } catch (error) {
    console.error('❌ Error getting category stats:', error);
    res.status(500).json({
      error: 'Failed to get category statistics',
      message: error.message
    });
  }
});

/**
 * GET /api/stats/recent
 * Get recent games (shortcut endpoint)
 * 
 * Query params:
 *   - limit: Number of games to return (default: 10, max: 50)
 * 
 * Returns: Array of recent games
 */
router.get('/recent', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    
    const recentGames = Game.getRecent(limit);

    res.json({
      games: recentGames,
      count: recentGames.length
    });

  } catch (error) {
    console.error('❌ Error getting recent games:', error);
    res.status(500).json({
      error: 'Failed to get recent games',
      message: error.message
    });
  }
});

export default router;

