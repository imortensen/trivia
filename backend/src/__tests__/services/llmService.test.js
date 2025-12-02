import { jest } from '@jest/globals';

// Mock OpenAI before importing the service
const mockCreate = jest.fn();
jest.unstable_mockModule('openai', () => ({
  default: jest.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: mockCreate
      }
    }
  }))
}));

// Import after mocking
const { generateQuestions, generateQuestionsWithRetry, getSupportedCategories } = await import('../../services/llmService.js');

describe('LLM Service', () => {
  beforeEach(() => {
    // Reset all mocks
    jest.clearAllMocks();
    
    // Set environment variable
    process.env.OPENAI_API_KEY = 'test-api-key';
  });

  afterEach(() => {
    delete process.env.OPENAI_API_KEY;
  });

  describe('generateQuestions', () => {
    it('should generate questions successfully', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                {
                  question: 'What is the capital of France?',
                  options: { A: 'London', B: 'Paris', C: 'Berlin', D: 'Madrid' },
                  correct_answer: 'B',
                  difficulty: 'easy',
                  explanation: 'Paris is the capital and largest city of France.'
                },
                {
                  question: 'What is 2+2?',
                  options: { A: '3', B: '4', C: '5', D: '6' },
                  correct_answer: 'B',
                  difficulty: 'easy',
                  explanation: 'Basic arithmetic: 2+2=4'
                }
              ]
            })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      const questions = await generateQuestions('Geography', 2);

      expect(questions).toHaveLength(2);
      expect(questions[0].questionText).toBe('What is the capital of France?');
      expect(questions[0].correctAnswer).toBe('B');
      expect(questions[0].difficulty).toBe('easy');
      expect(questions[0].explanation).toBeDefined();
    });

    it('should throw error when API key is missing', async () => {
      delete process.env.OPENAI_API_KEY;

      await expect(generateQuestions('Science', 5)).rejects.toThrow('OPENAI_API_KEY is not set');
    });

    it('should handle API timeout errors', async () => {
      const timeoutError = new Error('Request timeout');
      timeoutError.code = 'ETIMEDOUT';
      mockCreate.mockRejectedValue(timeoutError);

      await expect(generateQuestions('History', 3)).rejects.toThrow();
    });

    it('should handle rate limit errors', async () => {
      const rateLimitError = new Error('Rate limit exceeded');
      rateLimitError.status = 429;
      mockCreate.mockRejectedValue(rateLimitError);

      await expect(generateQuestions('Science', 5)).rejects.toThrow();
    });

    it('should handle authentication errors', async () => {
      const authError = new Error('Authentication failed');
      authError.status = 401;
      mockCreate.mockRejectedValue(authError);

      await expect(generateQuestions('Music', 3)).rejects.toThrow();
    });

    it('should handle invalid JSON responses', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: 'This is not valid JSON'
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      await expect(generateQuestions('Sports', 2)).rejects.toThrow();
    });

    it('should handle missing questions array in response', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({ something: 'else' })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      await expect(generateQuestions('Literature', 3)).rejects.toThrow('Response missing questions array');
    });

    it('should validate question format', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                {
                  question: 'Valid question?',
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'B',
                  difficulty: 'medium',
                  explanation: 'This is valid'
                },
                {
                  // Missing question text
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'A'
                }
              ]
            })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      const questions = await generateQuestions('Technology', 2);
      
      // Should only return valid question
      expect(questions).toHaveLength(1);
      expect(questions[0].questionText).toBe('Valid question?');
    });

    it('should default invalid difficulty to medium', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                {
                  question: 'Test question?',
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'A',
                  difficulty: 'invalid-difficulty',
                  explanation: 'Test'
                }
              ]
            })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      const questions = await generateQuestions('Science', 1);
      expect(questions[0].difficulty).toBe('medium');
    });

    it('should trim whitespace from question text and options', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                {
                  question: '  What is this?  ',
                  options: { 
                    A: '  Option A  ', 
                    B: '  Option B  ', 
                    C: '  Option C  ', 
                    D: '  Option D  ' 
                  },
                  correct_answer: 'A',
                  difficulty: 'easy',
                  explanation: '  Explanation  '
                }
              ]
            })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      const questions = await generateQuestions('History', 1);
      expect(questions[0].questionText).toBe('What is this?');
      expect(questions[0].options.A).toBe('Option A');
      expect(questions[0].explanation).toBe('Explanation');
    });

    it('should include all difficulty levels', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                {
                  question: 'Easy question?',
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'A',
                  difficulty: 'easy',
                  explanation: 'Easy'
                },
                {
                  question: 'Medium question?',
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'B',
                  difficulty: 'medium',
                  explanation: 'Medium'
                },
                {
                  question: 'Hard question?',
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'C',
                  difficulty: 'hard',
                  explanation: 'Hard'
                }
              ]
            })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      const questions = await generateQuestions('Science', 3);
      
      const difficulties = questions.map(q => q.difficulty);
      expect(difficulties).toContain('easy');
      expect(difficulties).toContain('medium');
      expect(difficulties).toContain('hard');
    });
  });

  describe('generateQuestionsWithRetry', () => {
    it('should succeed on first attempt', async () => {
      const mockResponse = {
        choices: [{
          message: {
            content: JSON.stringify({
              questions: [
                {
                  question: 'Test?',
                  options: { A: '1', B: '2', C: '3', D: '4' },
                  correct_answer: 'A',
                  difficulty: 'easy',
                  explanation: 'Test'
                }
              ]
            })
          }
        }]
      };

      mockCreate.mockResolvedValue(mockResponse);

      const questions = await generateQuestionsWithRetry('Science', 1, 3, false);
      
      expect(questions).toHaveLength(1);
      expect(mockCreate).toHaveBeenCalledTimes(1);
    });

    it('should use fallback questions after max retries', async () => {
      const timeoutError = new Error('Timeout');
      timeoutError.code = 'ETIMEDOUT';
      
      mockCreate.mockRejectedValue(timeoutError);

      // With fallback enabled
      const questions = await generateQuestionsWithRetry('Science', 3, 2, true);
      
      expect(questions).toBeDefined();
      expect(questions.length).toBeGreaterThan(0);
    }, 15000); // Increase timeout for retries
  });

  describe('getSupportedCategories', () => {
    it('should return list of supported categories', () => {
      const categories = getSupportedCategories();
      
      expect(Array.isArray(categories)).toBe(true);
      expect(categories.length).toBeGreaterThan(0);
      expect(categories).toContain('Science');
      expect(categories).toContain('History');
      expect(categories).toContain('Geography');
    });

    it('should return all 14 categories', () => {
      const categories = getSupportedCategories();
      expect(categories).toHaveLength(14);
    });
  });
});
