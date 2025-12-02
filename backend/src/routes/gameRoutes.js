import express from 'express';
import Game from '../models/Game.js';
import Question from '../models/Question.js';
import { generateQuestionsWithRetry } from '../services/llmService.js';

const router = express.Router();

/**
 * POST /api/game/start
 * Start a new game with generated questions
 * 
 * Body: { category: string, questionCount: number }
 * Returns: { gameId, category, totalQuestions, message }
 */
router.post('/start', async (req, res) => {
  try {
    const { category, questionCount } = req.body;

    // Validate input
    if (!category || !questionCount) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Both category and questionCount are required'
      });
    }

    if (questionCount < 1 || questionCount > 20) {
      return res.status(400).json({
        error: 'Invalid question count',
        message: 'Question count must be between 1 and 20'
      });
    }

    console.log(`🎮 Starting new game: ${category}, ${questionCount} questions`);

    // Create the game in database
    const game = Game.create({
      category,
      totalQuestions: questionCount
    });

    console.log(`✅ Game created with ID: ${game.id}`);

    // Generate questions using LLM
    console.log(`🤖 Generating ${questionCount} questions...`);
    const generatedQuestions = await generateQuestionsWithRetry(category, questionCount);

    // Store questions in database
    const questionsToStore = generatedQuestions.map((q, index) => ({
      gameId: game.id,
      questionNumber: index + 1,
      questionText: q.questionText,
      options: q.options,
      correctAnswer: q.correctAnswer,
      difficulty: q.difficulty,
      explanation: q.explanation
    }));

    Question.createMany(questionsToStore);
    console.log(`✅ ${questionsToStore.length} questions stored in database`);

    // Return success response
    res.status(201).json({
      gameId: game.id,
      category: game.category,
      totalQuestions: game.total_questions,
      message: 'Game started successfully',
      startTime: game.date_played
    });

  } catch (error) {
    console.error('❌ Error starting game:', error);
    res.status(500).json({
      error: 'Failed to start game',
      message: error.message
    });
  }
});

/**
 * GET /api/game/:gameId/question
 * Get the next unanswered question for a game
 * 
 * Returns: { questionId, questionNumber, questionText, options, totalQuestions }
 */
router.get('/:gameId/question', async (req, res) => {
  try {
    const { gameId } = req.params;

    // Check if game exists
    const game = Game.findById(gameId);
    if (!game) {
      return res.status(404).json({
        error: 'Game not found',
        message: `No game found with ID ${gameId}`
      });
    }

    // Get next unanswered question
    const question = Question.getNextUnanswered(gameId);

    if (!question) {
      return res.status(200).json({
        message: 'No more questions',
        allQuestionsAnswered: true
      });
    }

    // Return question WITHOUT the correct answer and explanation
    res.json({
      questionId: question.id,
      questionNumber: question.question_number,
      questionText: question.question_text,
      options: {
        A: question.option_a,
        B: question.option_b,
        C: question.option_c,
        D: question.option_d
      },
      difficulty: question.difficulty,
      totalQuestions: game.total_questions
    });

  } catch (error) {
    console.error('❌ Error getting question:', error);
    res.status(500).json({
      error: 'Failed to get question',
      message: error.message
    });
  }
});

/**
 * POST /api/game/answer
 * Submit an answer to a question
 * 
 * Body: { questionId: number, answer: string }
 * Returns: { isCorrect, correctAnswer, currentScore }
 */
router.post('/answer', async (req, res) => {
  try {
    const { questionId, answer } = req.body;

    // Validate input
    if (!questionId || !answer) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Both questionId and answer are required'
      });
    }

    if (!['A', 'B', 'C', 'D'].includes(answer)) {
      return res.status(400).json({
        error: 'Invalid answer',
        message: 'Answer must be A, B, C, or D'
      });
    }

    // Submit the answer
    const result = Question.submitAnswer(questionId, answer);

    // Get the game to calculate current score
    const question = Question.findById(questionId);
    const gameId = question.game_id;
    
    // Get all questions for this game to calculate progress
    const stats = Question.getGameQuestionStats(gameId);
    
    // Update game progress
    const percentCorrect = stats.answered > 0 
      ? (stats.correct / stats.answered) * 100 
      : 0;

    Game.updateProgress(gameId, {
      correctAnswers: stats.correct,
      totalScore: stats.correct,
      percentCorrect: parseFloat(percentCorrect.toFixed(2))
    });

    // Return result with explanation
    res.json({
      isCorrect: result.is_correct,
      correctAnswer: result.correct_answer,
      explanation: question.explanation,
      currentScore: stats.correct,
      questionsAnswered: stats.answered,
      totalQuestions: stats.total_questions
    });

  } catch (error) {
    console.error('❌ Error submitting answer:', error);
    res.status(500).json({
      error: 'Failed to submit answer',
      message: error.message
    });
  }
});

/**
 * POST /api/game/:gameId/end
 * End a game and get final results
 * 
 * Body: { durationSeconds: number } (optional)
 * Returns: { finalScore, percentCorrect, stats, questions }
 */
router.post('/:gameId/end', async (req, res) => {
  try {
    const { gameId } = req.params;
    const { durationSeconds } = req.body;

    // Check if game exists
    const game = Game.findById(gameId);
    if (!game) {
      return res.status(404).json({
        error: 'Game not found',
        message: `No game found with ID ${gameId}`
      });
    }

    // Mark game as completed
    const completedGame = Game.complete(gameId, durationSeconds || null);

    // Get all questions with answers
    const questions = Question.findByGameId(gameId);

    // Get final stats
    const stats = Question.getGameQuestionStats(gameId);

    // Format questions for response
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
      isCorrect: q.is_correct === 1
    }));

    res.json({
      gameId: completedGame.id,
      category: completedGame.category,
      finalScore: completedGame.total_score,
      correctAnswers: completedGame.correct_answers,
      totalQuestions: completedGame.total_questions,
      percentCorrect: completedGame.percent_correct,
      durationSeconds: completedGame.duration_seconds,
      completedAt: new Date().toISOString(),
      stats: {
        answered: stats.answered,
        correct: stats.correct,
        incorrect: stats.incorrect
      },
      questions: questionDetails
    });

  } catch (error) {
    console.error('❌ Error ending game:', error);
    res.status(500).json({
      error: 'Failed to end game',
      message: error.message
    });
  }
});

/**
 * GET /api/game/:gameId
 * Get game details
 */
router.get('/:gameId', async (req, res) => {
  try {
    const { gameId } = req.params;

    const game = Game.findById(gameId);
    if (!game) {
      return res.status(404).json({
        error: 'Game not found',
        message: `No game found with ID ${gameId}`
      });
    }

    res.json(game);

  } catch (error) {
    console.error('❌ Error getting game:', error);
    res.status(500).json({
      error: 'Failed to get game',
      message: error.message
    });
  }
});

export default router;

