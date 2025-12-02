/**
 * Test script for Categories API endpoints
 * 
 * Tests:
 * - GET /api/categories (get all categories)
 * - GET /api/categories?search=... (search categories)
 * - GET /api/categories/:categoryId (get specific category)
 * - Error handling for invalid category ID
 * 
 * Run: node src/routes/test-categories-api.js
 * 
 * Make sure the server is running first:
 * npm run dev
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
 * Test functions
 */

async function testGetAllCategories() {
  console.log('\n📋 Test 1: Get all categories');
  console.log('GET /api/categories');
  
  const { status, data } = await request('GET', '/api/categories');
  
  console.log(`Status: ${status}`);
  console.log(`Total categories: ${data.total}`);
  console.log(`First 3 categories:`, data.categories.slice(0, 3));
  
  if (status === 200 && data.categories.length > 0) {
    console.log('✅ PASS: Successfully retrieved all categories\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to retrieve categories\n');
    return false;
  }
}

async function testSearchCategories() {
  console.log('\n🔍 Test 2: Search categories');
  console.log('GET /api/categories?search=science');
  
  const { status, data } = await request('GET', '/api/categories?search=science');
  
  console.log(`Status: ${status}`);
  console.log(`Total results: ${data.total}`);
  console.log(`Matching categories:`, data.categories);
  
  if (status === 200 && data.categories.some(cat => cat.name.toLowerCase().includes('science'))) {
    console.log('✅ PASS: Search functionality works\n');
    return true;
  } else {
    console.log('❌ FAIL: Search did not return expected results\n');
    return false;
  }
}

async function testGetSpecificCategory() {
  console.log('\n🎯 Test 3: Get specific category');
  console.log('GET /api/categories/science');
  
  const { status, data } = await request('GET', '/api/categories/science');
  
  console.log(`Status: ${status}`);
  console.log(`Category:`, data);
  
  if (status === 200 && data.id === 'science') {
    console.log('✅ PASS: Successfully retrieved specific category\n');
    return true;
  } else {
    console.log('❌ FAIL: Failed to retrieve specific category\n');
    return false;
  }
}

async function testInvalidCategory() {
  console.log('\n❓ Test 4: Get invalid category');
  console.log('GET /api/categories/invalid-category-xyz');
  
  const { status, data } = await request('GET', '/api/categories/invalid-category-xyz');
  
  console.log(`Status: ${status}`);
  console.log(`Error:`, data.error);
  console.log(`Message:`, data.message);
  
  if (status === 404 && data.error === 'Category not found') {
    console.log('✅ PASS: Properly handles invalid category\n');
    return true;
  } else {
    console.log('❌ FAIL: Did not handle invalid category correctly\n');
    return false;
  }
}

async function testCategoryStructure() {
  console.log('\n🏗️  Test 5: Verify category structure');
  console.log('Checking that categories have required fields');
  
  const { status, data } = await request('GET', '/api/categories');
  
  if (status !== 200) {
    console.log('❌ FAIL: Could not retrieve categories\n');
    return false;
  }
  
  const requiredFields = ['id', 'name', 'description', 'icon'];
  const sampleCategory = data.categories[0];
  
  console.log('Sample category:', sampleCategory);
  
  const hasAllFields = requiredFields.every(field => field in sampleCategory);
  
  if (hasAllFields) {
    console.log(`✅ PASS: Categories have all required fields: ${requiredFields.join(', ')}\n`);
    return true;
  } else {
    console.log(`❌ FAIL: Categories missing required fields\n`);
    return false;
  }
}

async function testCategoryCount() {
  console.log('\n🔢 Test 6: Verify category count');
  
  const { status, data } = await request('GET', '/api/categories');
  
  console.log(`Total categories: ${data.total}`);
  console.log(`Categories in response: ${data.categories.length}`);
  
  if (data.total === data.categories.length && data.total > 0) {
    console.log('✅ PASS: Category count is consistent\n');
    return true;
  } else {
    console.log('❌ FAIL: Category count mismatch\n');
    return false;
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🧪 Testing Categories API Endpoints');
  console.log('=' .repeat(50));
  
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

  // Run tests
  const results = [];
  
  results.push(await testGetAllCategories());
  results.push(await testSearchCategories());
  results.push(await testGetSpecificCategory());
  results.push(await testInvalidCategory());
  results.push(await testCategoryStructure());
  results.push(await testCategoryCount());

  // Summary
  console.log('=' .repeat(50));
  console.log('\n📊 Test Summary');
  console.log('=' .repeat(50));
  
  const passed = results.filter(r => r).length;
  const total = results.length;
  
  console.log(`Tests Passed: ${passed}/${total}`);
  
  if (passed === total) {
    console.log('\n🎉 All categories API tests passed!');
    console.log('\n✨ Categories API is fully functional!');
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

