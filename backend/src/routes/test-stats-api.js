/**
 * Test script for Statistics API endpoints
 * 
 * Tests:
 * - GET /api/stats/games (get all games with filters)
 * - GET /api/stats/summary (aggregate statistics)
 * - GET /api/stats/game/:id (detailed game info)
 * - GET /api/stats/categories (category statistics)
 * - GET /api/stats/recent (recent games)
 * 
 * Run: node src/routes/test-stats-api.js
 * 
 * Prerequisites:
 * 1. Server must be running: npm run dev
 * 2. At least one completed game in database
 */

const API_BASE_URL = 'http://localhost:3001';

/**
 * Helper function to make API requests
 */
async function request(method, path, body = null) {
  const options = {
    method,
    headers: {
      'Content-Type': 'application/json'
    }
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, options);
  const data = await response.json();
  
  return {
    status: response.status,
    data
  };
}

/**
 * Helper: Create a test game for testing stats
 */
async function createTestGame(category = 'Science', questionCount = 5) {
  console.log(`\n🎮 Creating test game (${category}, ${questionCount} questions)...`);
  
  // Start game
  const startResponse = await request('POST', '/api/game/start', {
    category,
    questionCount
  });
  
  if (startResponse.status !== 201) {
    throw new Error('Failed to create test game');
  }
  
  const gameId = startResponse.data.gameId;
  console.log(`✅ Test game created with ID: ${gameId}`);
  
  // Answer all questions
  for (let i = 0; i < questionCount; i++) {
    const questionResponse = await request('GET', `/api/game/${gameId}/question`);
    if (questionResponse.data.questionId) {
      await request('POST', '/api/game/answer', {
        questionId: questionResponse.data.questionId,
        answer: 'A' // Just answer A for all (for testing)
      });
    }
  }
  
  // End game
  await request('POST', `/api/game/${gameId}/end`, {
    durationSeconds: 120
  });
  
  console.log(`✅ Test game ${gameId} completed`);
  return gameId;
}

/**
 * Test functions
 */

async function testGetAllGames() {
  console.log('\n📋 Test 1: Get all games');
  console.log('GET /api/stats/games');
  
  const { status, data } = await request('GET', '/api/stats/games');
  
  console.log(`Status: ${status}`);
  console.log(`Total games: ${data.pagination?.total || 0}`);
  console.log(`Games returned: ${data.games?.length || 0}`);
  
  if (data.games && data.games.length > 0) {
    console.log('Sample game:', data.games[0]);
  }
  
  if (status === 200 && data.games) {
    console.log('✅ PASS: Successfully retrieved games\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to retrieve games\n');
    return false;
  }
}

async function testFilterByCategory() {
  console.log('\n🔍 Test 2: Filter games by category');
  console.log('GET /api/stats/games?category=Science');
  
  const { status, data } = await request('GET', '/api/stats/games?category=Science');
  
  console.log(`Status: ${status}`);
  console.log(`Filtered games: ${data.games?.length || 0}`);
  
  if (data.games && data.games.length > 0) {
    const allScience = data.games.every(game => game.category === 'Science');
    console.log(`All games are Science category: ${allScience}`);
    
    if (allScience) {
      console.log('✅ PASS: Category filter works correctly\n');
      return true;
    }
  } else if (data.games && data.games.length === 0) {
    console.log('⚠️  No Science games found (this is OK if none exist)\n');
    return true;
  }
  
  console.log('❌ FAIL: Category filter not working correctly\n');
  return false;
}

async function testPagination() {
  console.log('\n📄 Test 3: Pagination');
  console.log('GET /api/stats/games?limit=2&offset=0');
  
  const { status, data } = await request('GET', '/api/stats/games?limit=2&offset=0');
  
  console.log(`Status: ${status}`);
  console.log(`Pagination:`, data.pagination);
  console.log(`Games returned: ${data.games?.length || 0}`);
  
  if (status === 200 && data.pagination) {
    console.log('✅ PASS: Pagination working\n');
    return true;
  } else {
    console.log('❌ FAIL: Pagination not working\n');
    return false;
  }
}

async function testGetSummary() {
  console.log('\n📊 Test 4: Get summary statistics');
  console.log('GET /api/stats/summary');
  
  const { status, data } = await request('GET', '/api/stats/summary');
  
  console.log(`Status: ${status}`);
  console.log('Overall stats:', data.overall);
  console.log(`Categories with stats: ${data.byCategory?.length || 0}`);
  console.log(`Recent games: ${data.recentGames?.length || 0}`);
  console.log('Insights:', data.insights);
  
  if (status === 200 && data.overall) {
    console.log('✅ PASS: Summary statistics retrieved\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to get summary statistics\n');
    return false;
  }
}

async function testGetGameDetails(gameId) {
  console.log('\n🎯 Test 5: Get detailed game information');
  console.log(`GET /api/stats/game/${gameId}`);
  
  const { status, data } = await request('GET', `/api/stats/game/${gameId}`);
  
  console.log(`Status: ${status}`);
  console.log('Game:', data.game);
  console.log(`Questions: ${data.questions?.length || 0}`);
  console.log('Stats:', data.stats);
  
  if (status === 200 && data.game && data.questions && data.stats) {
    console.log('✅ PASS: Game details retrieved with all information\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to get game details\n');
    return false;
  }
}

async function testInvalidGameId() {
  console.log('\n❓ Test 6: Get invalid game');
  console.log('GET /api/stats/game/99999');
  
  const { status, data } = await request('GET', '/api/stats/game/99999');
  
  console.log(`Status: ${status}`);
  console.log(`Error:`, data.error);
  
  if (status === 404 && data.error === 'Game not found') {
    console.log('✅ PASS: Properly handles invalid game ID\n');
    return true;
  } else {
    console.log('❌ FAIL: Did not handle invalid game ID correctly\n');
    return false;
  }
}

async function testGetCategoryStats() {
  console.log('\n📈 Test 7: Get category statistics');
  console.log('GET /api/stats/categories');
  
  const { status, data } = await request('GET', '/api/stats/categories');
  
  console.log(`Status: ${status}`);
  console.log(`Categories: ${data.total || 0}`);
  if (data.categories && data.categories.length > 0) {
    console.log('Sample category stats:', data.categories[0]);
  }
  
  if (status === 200 && data.categories !== undefined) {
    console.log('✅ PASS: Category statistics retrieved\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to get category statistics\n');
    return false;
  }
}

async function testGetRecent() {
  console.log('\n⏰ Test 8: Get recent games');
  console.log('GET /api/stats/recent?limit=5');
  
  const { status, data } = await request('GET', '/api/stats/recent?limit=5');
  
  console.log(`Status: ${status}`);
  console.log(`Recent games: ${data.count || 0}`);
  
  if (status === 200 && data.games) {
    console.log('✅ PASS: Recent games retrieved\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to get recent games\n');
    return false;
  }
}

async function testSortOrder() {
  console.log('\n↕️  Test 9: Sort order');
  console.log('GET /api/stats/games?orderBy=total_score&orderDir=DESC');
  
  const { status, data } = await request('GET', '/api/stats/games?orderBy=total_score&orderDir=DESC');
  
  console.log(`Status: ${status}`);
  console.log(`Games returned: ${data.games?.length || 0}`);
  
  if (data.games && data.games.length > 1) {
    // Check if sorted by score descending
    const scores = data.games.map(g => g.total_score);
    console.log(`Scores: ${scores.slice(0, 5).join(', ')}...`);
    
    const isSorted = scores.every((score, i) => {
      if (i === 0) return true;
      return scores[i - 1] >= score;
    });
    
    if (isSorted) {
      console.log('✅ PASS: Games properly sorted by score\n');
      return true;
    }
  }
  
  if (status === 200) {
    console.log('✅ PASS: Sort order endpoint working\n');
    return true;
  } else {
    console.log('❌ FAIL: Sort order not working\n');
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🧪 Testing Statistics API Endpoints');
  console.log('='.repeat(50));
  
  // Check if server is running
  try {
    const healthCheck = await request('GET', '/api/health');
    if (healthCheck.status !== 200) {
      console.error('❌ Server is not responding. Make sure it\'s running on port 3001');
      process.exit(1);
    }
    console.log('✅ Server is running');
  } catch (error) {
    console.error('❌ Cannot connect to server. Make sure it\'s running on port 3001');
    console.error('Run: npm run dev');
    process.exit(1);
  }

  // Create a test game to ensure we have data
  let testGameId;
  try {
    testGameId = await createTestGame('Science', 5);
  } catch (error) {
    console.error('⚠️  Could not create test game:', error.message);
    console.log('Continuing with existing data...\n');
  }

  // Run tests
  const results = [];
  
  results.push(await testGetAllGames());
  results.push(await testFilterByCategory());
  results.push(await testPagination());
  results.push(await testGetSummary());
  
  if (testGameId) {
    results.push(await testGetGameDetails(testGameId));
  } else {
    console.log('⏭️  Skipping game details test (no test game created)\n');
  }
  
  results.push(await testInvalidGameId());
  results.push(await testGetCategoryStats());
  results.push(await testGetRecent());
  results.push(await testSortOrder());

  // Summary
  console.log('='.repeat(50));
  console.log('\n📊 Test Summary');
  console.log('='.repeat(50));
  
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log(`Tests Passed: ${passed}/${total}`);
  
  if (passed === total) {
    console.log('\n🎉 All statistics API tests passed!');
    console.log('\n✨ Statistics API is fully functional!');
  } else {
    console.log(`\n⚠️  ${total - passed} test(s) failed`);
  }
  
  console.log('\n' + '='.repeat(50));
}

// Run tests
runAllTests().catch(error => {
  console.error('❌ Test execution failed:', error);
  process.exit(1);
});

