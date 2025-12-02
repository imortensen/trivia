// Jest setup file for global test configurations
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Set up __dirname and __filename for ES modules
global.__filename = __filename;
global.__dirname = __dirname;

// Set test environment variables
process.env.NODE_ENV = 'test';
process.env.OPENAI_API_KEY = process.env.OPENAI_API_KEY || 'test-api-key';

// Use a test database path
const testDbPath = join(__dirname, 'test-trivia.db');
process.env.DATABASE_PATH = testDbPath;

// Clean up test database before tests
if (fs.existsSync(testDbPath)) {
  fs.unlinkSync(testDbPath);
}

// Global cleanup after all tests
afterAll(() => {
  if (fs.existsSync(testDbPath)) {
    try {
      fs.unlinkSync(testDbPath);
    } catch (error) {
      // Ignore cleanup errors
    }
  }
});

