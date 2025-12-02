import OpenAI from 'openai';
import { getFallbackQuestions } from './fallbackQuestions.js';

// Lazy initialization - client is created only when needed
let openai = null;

// Configuration for error handling
const CONFIG = {
  REQUEST_TIMEOUT: 30000, // 30 seconds
  MAX_RETRIES: 3,
  RETRY_DELAYS: [1000, 2000, 5000], // Exponential backoff delays
  USE_FALLBACK_ON_FAILURE: true
};

function getOpenAIClient() {
  if (!openai) {
    openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      timeout: CONFIG.REQUEST_TIMEOUT,
      maxRetries: 0 // We handle retries ourselves for better control
    });
  }
  return openai;
}

/**
 * Categorize errors for better handling
 */
function categorizeError(error) {
  const errorMessage = error.message?.toLowerCase() || '';
  const errorCode = error.code || error.status;

  // Rate limit errors
  if (errorCode === 429 || errorMessage.includes('rate limit')) {
    return {
      type: 'RATE_LIMIT',
      message: 'API rate limit exceeded. Please try again in a moment.',
      retryable: true,
      retryDelay: 10000 // Wait longer for rate limits
    };
  }

  // Timeout errors
  if (errorCode === 'ETIMEDOUT' || errorCode === 'ECONNABORTED' || errorMessage.includes('timeout')) {
    return {
      type: 'TIMEOUT',
      message: 'Request timed out. The AI service is taking too long to respond.',
      retryable: true,
      retryDelay: 2000
    };
  }

  // Authentication errors
  if (errorCode === 401 || errorMessage.includes('authentication') || errorMessage.includes('api key')) {
    return {
      type: 'AUTH',
      message: 'API authentication failed. Please check your API key configuration.',
      retryable: false
    };
  }

  // Invalid request errors
  if (errorCode === 400 || errorMessage.includes('invalid') || errorMessage.includes('bad request')) {
    return {
      type: 'INVALID_REQUEST',
      message: 'Invalid request to AI service. This may be a configuration issue.',
      retryable: false
    };
  }

  // Network errors
  if (errorCode === 'ECONNREFUSED' || errorCode === 'ENOTFOUND' || errorMessage.includes('network')) {
    return {
      type: 'NETWORK',
      message: 'Network connection failed. Please check your internet connection.',
      retryable: true,
      retryDelay: 3000
    };
  }

  // JSON parsing errors
  if (errorMessage.includes('json') || errorMessage.includes('parse')) {
    return {
      type: 'PARSE_ERROR',
      message: 'Failed to parse AI response. The response format was invalid.',
      retryable: true,
      retryDelay: 1000
    };
  }

  // Service unavailable
  if (errorCode === 503 || errorMessage.includes('service unavailable')) {
    return {
      type: 'SERVICE_UNAVAILABLE',
      message: 'AI service is temporarily unavailable.',
      retryable: true,
      retryDelay: 5000
    };
  }

  // Generic/unknown error
  return {
    type: 'UNKNOWN',
    message: error.message || 'An unexpected error occurred',
    retryable: true,
    retryDelay: 2000
  };
}

/**
 * Generate trivia questions using OpenAI
 * @param {string} category - The category of trivia questions
 * @param {number} count - Number of questions to generate
 * @returns {Promise<Array>} Array of question objects
 */
export async function generateQuestions(category, count) {
  if (!process.env.OPENAI_API_KEY) {
    const error = new Error('OPENAI_API_KEY is not set in environment variables');
    error.type = 'CONFIG';
    throw error;
  }

  const prompt = createPrompt(category, count);
  
  try {
    console.log(`🤖 Generating ${count} questions for category: ${category}`);
    
    const client = getOpenAIClient();
    
    // Create a timeout promise
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => {
        const error = new Error(`Request timeout after ${CONFIG.REQUEST_TIMEOUT}ms`);
        error.code = 'ETIMEDOUT';
        reject(error);
      }, CONFIG.REQUEST_TIMEOUT);
    });

    // Race between the API call and timeout
    const apiPromise = client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'You are an expert trivia question writer with deep knowledge across many subjects. Your questions are educational, engaging, and perfectly balanced in difficulty. You create multiple choice questions that test knowledge while remaining fair and unambiguous. Always respond with valid JSON matching the exact format requested.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      response_format: { type: 'json_object' },
      temperature: 0.8, // Balance between creativity and consistency
      max_tokens: 3000 // Increased to accommodate explanations
    });

    const response = await Promise.race([apiPromise, timeoutPromise]);

    // Validate response structure
    if (!response || !response.choices || !response.choices[0]) {
      throw new Error('Invalid response structure from AI service');
    }

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('Empty response content from AI service');
    }

    // Parse JSON with error handling
    let data;
    try {
      data = JSON.parse(content);
    } catch (parseError) {
      console.error('❌ JSON parse error. Response content:', content.substring(0, 200));
      throw new Error('Failed to parse JSON response from AI service');
    }

    // Validate data structure
    if (!data.questions || !Array.isArray(data.questions)) {
      throw new Error('Response missing questions array');
    }
    
    // Validate and format the questions
    const questions = validateAndFormatQuestions(data.questions, count);
    
    if (questions.length === 0) {
      throw new Error('No valid questions generated');
    }
    
    console.log(`✅ Successfully generated ${questions.length} questions`);
    return questions;
    
  } catch (error) {
    // Categorize the error for better handling
    const categorized = categorizeError(error);
    
    console.error(`❌ Error generating questions [${categorized.type}]:`, categorized.message);
    
    // Attach error metadata
    error.errorType = categorized.type;
    error.retryable = categorized.retryable;
    error.retryDelay = categorized.retryDelay;
    error.userMessage = categorized.message;
    
    throw error;
  }
}

/**
 * Create enhanced prompt for generating high-quality trivia questions
 * Now includes category-specific guidelines to tailor questions appropriately
 */
function createPrompt(category, count) {
  const categoryGuidelines = getCategorySpecificGuidelines(category);
  
  return `You are an expert trivia question writer. Generate ${count} high-quality trivia questions about ${category}.

CATEGORY-SPECIFIC GUIDELINES FOR ${category.toUpperCase()}:
- Focus: ${categoryGuidelines.focus}
- Example Topics: ${categoryGuidelines.examples}
- Difficulty Balance: ${categoryGuidelines.difficulty}
- Avoid: ${categoryGuidelines.avoid}
- Variety: ${categoryGuidelines.variety}

GENERAL QUALITY GUIDELINES:
1. Questions should be clear, unambiguous, and well-phrased
2. Each question must have exactly 4 multiple choice options (A, B, C, D)
3. The correct answer should be definitively correct based on factual information
4. Wrong answers (distractors) should be:
   - Plausible and related to the topic
   - Not obviously wrong
   - Similar in length and complexity to the correct answer
5. Avoid questions that are:
   - Too easy (common knowledge everyone knows)
   - Too obscure (only experts would know)
   - Ambiguous or trick questions
   - Dependent on current events that may become outdated
6. Vary the difficulty across questions: include easy (30%), medium (50%), and hard (20%)

QUESTION WRITING BEST PRACTICES:
- Start questions with interrogative words (What, Which, Who, When, Where, How)
- Be specific and avoid vague language
- Don't use "All of the above" or "None of the above" as options
- Ensure cultural neutrality when possible
- Make questions interesting and educational

VARIETY AND UNIQUENESS (CRITICAL):
- Each question in this set MUST cover different subtopics within ${category}
- DO NOT ask multiple questions about the same person, event, or concept
- Vary question styles: factual, reasoning, identification, comparison
- Use diverse time periods, regions, or aspects of the topic
- Make each question feel fresh and unique
- If generating questions for a common category, avoid the most clichéd questions
- Think creatively to make questions interesting rather than predictable

Return your response in this EXACT JSON format:
{
  "questions": [
    {
      "question": "What is the capital of France?",
      "options": {
        "A": "London",
        "B": "Paris",
        "C": "Berlin",
        "D": "Madrid"
      },
      "correct_answer": "B",
      "difficulty": "easy",
      "explanation": "Paris has been the capital of France since the 12th century."
    }
  ]
}

CRITICAL REQUIREMENTS:
- Generate exactly ${count} questions
- Each question MUST be about ${category}
- The "correct_answer" field must be exactly "A", "B", "C", or "D"
- The "difficulty" field must be exactly "easy", "medium", or "hard"
- Include a brief explanation for why the answer is correct
- Ensure variety in question topics within the ${category} category
- DO NOT repeat questions or use very similar questions

DIFFICULTY DISTRIBUTION:
- Easy: ${Math.ceil(count * 0.3)} questions - Well-known facts, widely recognized information
- Medium: ${Math.floor(count * 0.5)} questions - Requires some knowledge or reasoning
- Hard: ${Math.floor(count * 0.2)} questions - Requires deeper knowledge or careful analysis`;
}

/**
 * Validate and format questions from LLM response
 */
function validateAndFormatQuestions(questions, expectedCount) {
  if (!Array.isArray(questions)) {
    throw new Error('Questions must be an array');
  }

  if (questions.length !== expectedCount) {
    console.warn(`⚠️  Expected ${expectedCount} questions, got ${questions.length}`);
  }

  const validQuestions = [];
  const difficulties = { easy: 0, medium: 0, hard: 0 };

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    
    // Validate required fields
    if (!q.question || typeof q.question !== 'string') {
      console.warn(`⚠️  Question ${i + 1} missing or invalid question text`);
      continue;
    }

    if (!q.options || typeof q.options !== 'object') {
      console.warn(`⚠️  Question ${i + 1} missing or invalid options`);
      continue;
    }

    if (!q.options.A || !q.options.B || !q.options.C || !q.options.D) {
      console.warn(`⚠️  Question ${i + 1} missing one or more options`);
      continue;
    }

    if (!['A', 'B', 'C', 'D'].includes(q.correct_answer)) {
      console.warn(`⚠️  Question ${i + 1} has invalid correct_answer: ${q.correct_answer}`);
      continue;
    }

    // Validate difficulty (optional but preferred)
    const difficulty = q.difficulty && ['easy', 'medium', 'hard'].includes(q.difficulty) 
      ? q.difficulty 
      : 'medium'; // Default to medium if not specified or invalid

    if (q.difficulty && !['easy', 'medium', 'hard'].includes(q.difficulty)) {
      console.warn(`⚠️  Question ${i + 1} has invalid difficulty: ${q.difficulty}, defaulting to medium`);
    }

    // Track difficulty distribution
    difficulties[difficulty]++;

    // Format the question
    validQuestions.push({
      questionText: q.question.trim(),
      options: {
        A: q.options.A.trim(),
        B: q.options.B.trim(),
        C: q.options.C.trim(),
        D: q.options.D.trim()
      },
      correctAnswer: q.correct_answer,
      difficulty: difficulty,
      explanation: q.explanation ? q.explanation.trim() : null
    });
  }

  if (validQuestions.length === 0) {
    throw new Error('No valid questions were generated');
  }

  // Log difficulty distribution
  console.log(`📊 Difficulty distribution: Easy: ${difficulties.easy}, Medium: ${difficulties.medium}, Hard: ${difficulties.hard}`);

  return validQuestions;
}

/**
 * Get category-specific guidelines and context
 * This helps tailor questions to be appropriate for each category
 */
function getCategorySpecificGuidelines(category) {
  const guidelines = {
    'Science': {
      focus: 'Cover diverse scientific fields including biology, chemistry, physics, and earth sciences',
      examples: 'chemical elements, biological processes, physical laws, scientific discoveries',
      difficulty: 'Balance between common scientific knowledge and more advanced concepts',
      avoid: 'Overly technical jargon without context, extremely advanced theoretical physics',
      variety: 'Mix questions about scientists, discoveries, processes, and fundamental concepts'
    },
    'History': {
      focus: 'Cover different time periods and geographical regions',
      examples: 'major events, historical figures, wars, revolutions, ancient civilizations',
      difficulty: 'Include well-known events (easy) to specific dates and lesser-known facts (hard)',
      avoid: 'Questions requiring exact dates unless famous, overly specific local history',
      variety: 'Mix different eras (ancient, medieval, modern), regions (Europe, Asia, Americas, Africa)'
    },
    'Geography': {
      focus: 'Cover countries, capitals, physical geography, and cultural geography',
      examples: 'capitals, landmarks, rivers, mountains, continents, population facts',
      difficulty: 'From major capitals to lesser-known geographical facts',
      avoid: 'Obscure small towns, constantly changing political boundaries',
      variety: 'Mix physical geography (rivers, mountains) with political geography (capitals, countries)'
    },
    'Movies & TV': {
      focus: 'Cover classic and popular films and TV shows across different eras',
      examples: 'directors, actors, plot points, awards, famous quotes, release dates',
      difficulty: 'From blockbusters and popular shows to acclaimed independent films',
      avoid: 'Ultra-recent releases (past year), extremely obscure indie films, spoilers',
      variety: 'Mix different genres, time periods, and mediums (film vs TV)'
    },
    'Music': {
      focus: 'Cover various genres, artists, and music history',
      examples: 'artists, albums, songs, musical instruments, composers, genres',
      difficulty: 'From legendary artists to specific albums and music theory',
      avoid: 'Ultra-niche genres, extremely recent releases, questions requiring audio recognition',
      variety: 'Mix classical, rock, pop, jazz, and other genres; different time periods'
    },
    'Sports': {
      focus: 'Cover major sports and famous athletes from around the world',
      examples: 'athletes, championships, records, teams, sporting events',
      difficulty: 'From famous champions to specific records and historical moments',
      avoid: 'Very recent games (past month), minor league details, constantly changing records',
      variety: 'Mix different sports (football, basketball, soccer, tennis, Olympics, etc.)'
    },
    'Literature': {
      focus: 'Cover classic and contemporary literature from various cultures',
      examples: 'authors, books, characters, literary movements, famous quotes',
      difficulty: 'From famous authors and books to specific plot details and literary devices',
      avoid: 'Extremely obscure authors, spoilers of plot twists, overly academic literary criticism',
      variety: 'Mix different genres (fiction, poetry, drama), time periods, and cultures'
    },
    'Technology': {
      focus: 'Cover computing, internet, innovations, and technological history',
      examples: 'inventors, companies, programming languages, devices, internet history',
      difficulty: 'From common tech terms to specific innovations and computer science concepts',
      avoid: 'Very recent product releases, constantly changing tech specs, overly technical jargon',
      variety: 'Mix hardware, software, internet, historical inventions, and modern innovations'
    },
    'Art & Culture': {
      focus: 'Cover visual arts, artists, movements, and cultural phenomena',
      examples: 'painters, sculptures, art movements, museums, famous artworks',
      difficulty: 'From famous artists and works to specific art movements and techniques',
      avoid: 'Extremely obscure artists, overly technical art terminology',
      variety: 'Mix different art forms (painting, sculpture, architecture), time periods, cultures'
    },
    'Food & Drink': {
      focus: 'Cover cuisines, ingredients, cooking techniques, and culinary history',
      examples: 'dishes, ingredients, cooking methods, national cuisines, famous chefs',
      difficulty: 'From common dishes to specific ingredients and culinary history',
      avoid: 'Very regional dishes unknown outside small areas, constantly changing restaurant rankings',
      variety: 'Mix different cuisines, cooking techniques, beverages, and food history'
    },
    'Nature & Animals': {
      focus: 'Cover animals, plants, ecosystems, and natural phenomena',
      examples: 'animal species, habitats, behaviors, plant life, ecosystems',
      difficulty: 'From common animals to specific species and biological facts',
      avoid: 'Extremely rare species, overly technical taxonomy',
      variety: 'Mix mammals, birds, reptiles, insects, marine life, and plants'
    },
    'Space & Astronomy': {
      focus: 'Cover planets, stars, space exploration, and astronomical phenomena',
      examples: 'planets, astronauts, space missions, celestial bodies, astronomical discoveries',
      difficulty: 'From basic solar system facts to specific missions and astronomical concepts',
      avoid: 'Very recent space missions, extremely technical astrophysics',
      variety: 'Mix our solar system, deep space, space exploration history, and astronomers'
    },
    'Video Games': {
      focus: 'Cover classic and popular video games across different platforms',
      examples: 'game titles, characters, developers, gaming history, consoles',
      difficulty: 'From iconic games to specific game mechanics and industry history',
      avoid: 'Ultra-recent releases (past 6 months), extremely niche indie games',
      variety: 'Mix different genres, platforms, and eras of gaming'
    },
    'General Knowledge': {
      focus: 'Cover a wide variety of topics for broad general knowledge',
      examples: 'mix of facts from multiple categories: science, history, culture, nature',
      difficulty: 'From common knowledge to interesting lesser-known facts',
      avoid: 'Too specialized in one area, overly obscure facts',
      variety: 'Ensure questions span multiple domains of knowledge'
    }
  };

  return guidelines[category] || guidelines['General Knowledge'];
}

/**
 * Generate questions with enhanced retry logic and fallback support
 * @param {string} category 
 * @param {number} count 
 * @param {number} maxRetries 
 * @param {boolean} useFallback - Whether to use fallback questions on complete failure
 * @returns {Promise<Array>}
 */
export async function generateQuestionsWithRetry(category, count, maxRetries = CONFIG.MAX_RETRIES, useFallback = CONFIG.USE_FALLBACK_ON_FAILURE) {
  let lastError;
  const errors = [];
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const questions = await generateQuestions(category, count);
      
      // If we succeeded after retries, log it
      if (attempt > 1) {
        console.log(`✅ Successfully generated questions on attempt ${attempt}`);
      }
      
      return questions;
      
    } catch (error) {
      lastError = error;
      errors.push({
        attempt,
        type: error.errorType || 'UNKNOWN',
        message: error.message
      });
      
      const errorType = error.errorType || 'UNKNOWN';
      console.warn(`⚠️  Attempt ${attempt}/${maxRetries} failed [${errorType}]: ${error.userMessage || error.message}`);
      
      // Don't retry if the error is not retryable
      if (error.retryable === false) {
        console.error(`❌ Non-retryable error encountered: ${errorType}`);
        break;
      }
      
      // If not the last attempt, wait before retrying
      if (attempt < maxRetries) {
        const delay = error.retryDelay || CONFIG.RETRY_DELAYS[attempt - 1] || 2000;
        console.log(`⏳ Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
  
  // All retries failed - try fallback questions if enabled
  if (useFallback) {
    console.warn(`⚠️  All ${maxRetries} attempts failed. Using fallback questions...`);
    console.warn(`📋 Error summary: ${errors.map(e => e.type).join(', ')}`);
    
    try {
      const fallbackQuestions = getFallbackQuestions(category, count);
      
      if (fallbackQuestions && fallbackQuestions.length > 0) {
        console.log(`✅ Retrieved ${fallbackQuestions.length} fallback questions for ${category}`);
        return fallbackQuestions;
      }
    } catch (fallbackError) {
      console.error('❌ Failed to retrieve fallback questions:', fallbackError.message);
    }
  }
  
  // If we get here, everything failed including fallback
  const errorSummary = errors.map(e => `[${e.attempt}] ${e.type}`).join(', ');
  throw new Error(
    `Failed to generate questions after ${maxRetries} attempts (${errorSummary}). ` +
    `Last error: ${lastError.userMessage || lastError.message}`
  );
}

/**
 * Get list of supported categories
 */
export function getSupportedCategories() {
  return [
    'Science',
    'History',
    'Geography',
    'Movies & TV',
    'Music',
    'Sports',
    'Literature',
    'Technology',
    'Art & Culture',
    'Food & Drink',
    'Nature & Animals',
    'Space & Astronomy',
    'Video Games',
    'General Knowledge'
  ];
}

export default {
  generateQuestions,
  generateQuestionsWithRetry,
  getSupportedCategories
};

