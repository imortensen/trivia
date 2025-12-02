import { initializeDatabase } from './db.js';
import Game from '../models/Game.js';
import Question from '../models/Question.js';

console.log('🧪 Testing Database Operations...\n');

try {
  // Initialize database
  console.log('1️⃣ Initializing database...');
  initializeDatabase();
  console.log('✅ Database initialized\n');

  // Test 1: Create a game
  console.log('2️⃣ Creating a test game...');
  const game = Game.create({
    category: 'Science',
    totalQuestions: 5
  });
  console.log('✅ Game created:', game);
  console.log('');

  // Test 2: Create questions
  console.log('3️⃣ Creating test questions...');
  const questions = [
    {
      gameId: game.id,
      questionNumber: 1,
      questionText: 'What is the chemical symbol for water?',
      options: {
        A: 'H2O',
        B: 'CO2',
        C: 'O2',
        D: 'N2'
      },
      correctAnswer: 'A'
    },
    {
      gameId: game.id,
      questionNumber: 2,
      questionText: 'What planet is known as the Red Planet?',
      options: {
        A: 'Venus',
        B: 'Mars',
        C: 'Jupiter',
        D: 'Saturn'
      },
      correctAnswer: 'B'
    },
    {
      gameId: game.id,
      questionNumber: 3,
      questionText: 'What is the speed of light?',
      options: {
        A: '300,000 km/s',
        B: '150,000 km/s',
        C: '450,000 km/s',
        D: '600,000 km/s'
      },
      correctAnswer: 'A'
    }
  ];

  Question.createMany(questions);
  console.log('✅ Questions created\n');

  // Test 3: Get next question
  console.log('4️⃣ Getting next unanswered question...');
  const nextQuestion = Question.getNextUnanswered(game.id);
  console.log('✅ Next question:', nextQuestion);
  console.log('');

  // Test 4: Submit an answer
  console.log('5️⃣ Submitting answer to question 1...');
  const answeredQuestion = Question.submitAnswer(nextQuestion.id, 'A');
  console.log('✅ Answer submitted:', {
    id: answeredQuestion.id,
    user_answer: answeredQuestion.user_answer,
    is_correct: answeredQuestion.is_correct
  });
  console.log('');

  // Test 5: Update game progress
  console.log('6️⃣ Updating game progress...');
  const updatedGame = Game.updateProgress(game.id, {
    correctAnswers: 1,
    totalScore: 1,
    percentCorrect: 33.33
  });
  console.log('✅ Game updated:', updatedGame);
  console.log('');

  // Test 6: Get all questions for game
  console.log('7️⃣ Getting all questions for game...');
  const allQuestions = Question.findByGameId(game.id);
  console.log(`✅ Found ${allQuestions.length} questions`);
  console.log('');

  // Test 7: Complete the game
  console.log('8️⃣ Completing the game...');
  const completedGame = Game.complete(game.id, 120);
  console.log('✅ Game completed:', completedGame);
  console.log('');

  // Test 8: Get game stats
  console.log('9️⃣ Getting game statistics...');
  const stats = Game.getStats();
  console.log('✅ Game stats:', stats);
  console.log('');

  // Test 9: Get recent games
  console.log('🔟 Getting recent games...');
  const recentGames = Game.getRecent(5);
  console.log(`✅ Found ${recentGames.length} recent games`);
  console.log('');

  console.log('🎉 All database tests passed!');
  console.log('\n📊 Test Summary:');
  console.log('  ✅ Database initialization');
  console.log('  ✅ Game creation');
  console.log('  ✅ Question creation (batch)');
  console.log('  ✅ Question retrieval');
  console.log('  ✅ Answer submission');
  console.log('  ✅ Game progress tracking');
  console.log('  ✅ Game completion');
  console.log('  ✅ Statistics aggregation');
  console.log('  ✅ Recent games query');

} catch (error) {
  console.error('❌ Test failed:', error);
  process.exit(1);
}

process.exit(0);

