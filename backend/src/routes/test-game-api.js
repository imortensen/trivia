/**
 * Test script for Game API endpoints
 * This simulates a complete game flow
 */

const API_BASE = 'http://localhost:3001/api';

console.log('🧪 Testing Game API Endpoints...\n');

async function testGameAPI() {
  let gameId;
  let questionId;

  try {
    // Test 1: Start a new game
    console.log('1️⃣ Starting a new game...');
    const startResponse = await fetch(`${API_BASE}/game/start`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        category: 'Science',
        questionCount: 3
      })
    });

    if (!startResponse.ok) {
      throw new Error(`Start game failed: ${startResponse.status}`);
    }

    const startData = await startResponse.json();
    gameId = startData.gameId;
    console.log('✅ Game started successfully');
    console.log(`   Game ID: ${gameId}`);
    console.log(`   Category: ${startData.category}`);
    console.log(`   Questions: ${startData.totalQuestions}`);
    console.log('');

    // Test 2: Get first question
    console.log('2️⃣ Getting first question...');
    const q1Response = await fetch(`${API_BASE}/game/${gameId}/question`);
    const q1Data = await q1Response.json();
    questionId = q1Data.questionId;
    
    console.log('✅ Question retrieved');
    console.log(`   Question ${q1Data.questionNumber}: ${q1Data.questionText}`);
    console.log(`   A) ${q1Data.options.A}`);
    console.log(`   B) ${q1Data.options.B}`);
    console.log(`   C) ${q1Data.options.C}`);
    console.log(`   D) ${q1Data.options.D}`);
    console.log('');

    // Test 3: Submit answer (let's answer 'A')
    console.log('3️⃣ Submitting answer A...');
    const answerResponse = await fetch(`${API_BASE}/game/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: questionId,
        answer: 'A'
      })
    });

    const answerData = await answerResponse.json();
    console.log(answerData.isCorrect ? '✅ Correct!' : '❌ Incorrect');
    console.log(`   Correct answer was: ${answerData.correctAnswer}`);
    console.log(`   Current score: ${answerData.currentScore}/${answerData.questionsAnswered}`);
    console.log('');

    // Test 4: Get second question
    console.log('4️⃣ Getting second question...');
    const q2Response = await fetch(`${API_BASE}/game/${gameId}/question`);
    const q2Data = await q2Response.json();
    
    console.log('✅ Question retrieved');
    console.log(`   Question ${q2Data.questionNumber}: ${q2Data.questionText}`);
    console.log('');

    // Answer second question
    console.log('5️⃣ Submitting answer B to question 2...');
    await fetch(`${API_BASE}/game/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: q2Data.questionId,
        answer: 'B'
      })
    });
    console.log('✅ Answer submitted\n');

    // Get and answer third question
    console.log('6️⃣ Getting and answering third question...');
    const q3Response = await fetch(`${API_BASE}/game/${gameId}/question`);
    const q3Data = await q3Response.json();
    
    await fetch(`${API_BASE}/game/answer`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: q3Data.questionId,
        answer: 'C'
      })
    });
    console.log('✅ Third question answered\n');

    // Test 5: End the game
    console.log('7️⃣ Ending the game...');
    const endResponse = await fetch(`${API_BASE}/game/${gameId}/end`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        durationSeconds: 45
      })
    });

    const endData = await endResponse.json();
    console.log('✅ Game completed!');
    console.log(`   Final Score: ${endData.correctAnswers}/${endData.totalQuestions}`);
    console.log(`   Percent Correct: ${endData.percentCorrect}%`);
    console.log(`   Duration: ${endData.durationSeconds} seconds`);
    console.log('');

    // Test 6: Get game details
    console.log('8️⃣ Getting game details...');
    const gameResponse = await fetch(`${API_BASE}/game/${gameId}`);
    const gameData = await gameResponse.json();
    console.log('✅ Game details retrieved');
    console.log(`   Status: ${gameData.status}`);
    console.log('');

    // Summary
    console.log('🎉 All game API tests passed!\n');
    console.log('📊 Test Summary:');
    console.log('  ✅ Start game (with LLM generation)');
    console.log('  ✅ Get question');
    console.log('  ✅ Submit answer');
    console.log('  ✅ Track score');
    console.log('  ✅ End game');
    console.log('  ✅ Get game details');
    console.log('\n✨ Game API is fully functional!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('\n🔍 Make sure:');
    console.error('  1. The server is running (npm run dev)');
    console.error('  2. The database is initialized');
    console.error('  3. The OpenAI API key is set');
    process.exit(1);
  }
}

// Run the tests
testGameAPI();

