/**
 * Fallback Questions Service
 * Provides backup questions when LLM service fails
 * These are high-quality, pre-written questions as a safety net
 */

/**
 * Fallback questions organized by category
 * These serve as a safety net when the LLM service is unavailable
 */
const FALLBACK_QUESTIONS = {
  'Science': [
    {
      questionText: 'What is the chemical symbol for water?',
      options: { A: 'H2O', B: 'CO2', C: 'O2', D: 'NaCl' },
      correctAnswer: 'A',
      difficulty: 'easy',
      explanation: 'Water is composed of two hydrogen atoms and one oxygen atom, giving it the chemical formula H2O.'
    },
    {
      questionText: 'What is the speed of light in a vacuum?',
      options: { A: '299,792 kilometers per second', B: '150,000 kilometers per second', C: '500,000 kilometers per second', D: '100,000 kilometers per second' },
      correctAnswer: 'A',
      difficulty: 'medium',
      explanation: 'The speed of light in a vacuum is approximately 299,792 kilometers per second (or about 186,282 miles per second).'
    },
    {
      questionText: 'What is the powerhouse of the cell?',
      options: { A: 'Nucleus', B: 'Mitochondria', C: 'Ribosome', D: 'Golgi apparatus' },
      correctAnswer: 'B',
      difficulty: 'easy',
      explanation: 'Mitochondria are known as the powerhouse of the cell because they generate most of the cell\'s ATP, which is used as chemical energy.'
    },
    {
      questionText: 'What is the most abundant gas in Earth\'s atmosphere?',
      options: { A: 'Oxygen', B: 'Carbon Dioxide', C: 'Nitrogen', D: 'Hydrogen' },
      correctAnswer: 'C',
      difficulty: 'easy',
      explanation: 'Nitrogen makes up about 78% of Earth\'s atmosphere, making it the most abundant gas.'
    },
    {
      questionText: 'What is the name of the process by which plants convert sunlight into energy?',
      options: { A: 'Respiration', B: 'Photosynthesis', C: 'Fermentation', D: 'Transpiration' },
      correctAnswer: 'B',
      difficulty: 'easy',
      explanation: 'Photosynthesis is the process by which plants use sunlight, water, and carbon dioxide to produce oxygen and energy in the form of sugar.'
    }
  ],
  'History': [
    {
      questionText: 'In what year did World War II end?',
      options: { A: '1943', B: '1944', C: '1945', D: '1946' },
      correctAnswer: 'C',
      difficulty: 'easy',
      explanation: 'World War II ended in 1945, with Germany surrendering in May and Japan in September after the atomic bombings.'
    },
    {
      questionText: 'Who was the first President of the United States?',
      options: { A: 'Thomas Jefferson', B: 'George Washington', C: 'John Adams', D: 'Benjamin Franklin' },
      correctAnswer: 'B',
      difficulty: 'easy',
      explanation: 'George Washington served as the first President of the United States from 1789 to 1797.'
    },
    {
      questionText: 'Which ancient wonder of the world is still standing today?',
      options: { A: 'Hanging Gardens of Babylon', B: 'Colossus of Rhodes', C: 'Great Pyramid of Giza', D: 'Lighthouse of Alexandria' },
      correctAnswer: 'C',
      difficulty: 'medium',
      explanation: 'The Great Pyramid of Giza is the only one of the Seven Wonders of the Ancient World that remains largely intact today.'
    },
    {
      questionText: 'What year did the Berlin Wall fall?',
      options: { A: '1987', B: '1989', C: '1991', D: '1993' },
      correctAnswer: 'B',
      difficulty: 'medium',
      explanation: 'The Berlin Wall fell on November 9, 1989, marking a pivotal moment in the end of the Cold War.'
    },
    {
      questionText: 'Who was the first person to circumnavigate the globe?',
      options: { A: 'Christopher Columbus', B: 'Vasco da Gama', C: 'Ferdinand Magellan', D: 'Marco Polo' },
      correctAnswer: 'C',
      difficulty: 'medium',
      explanation: 'Ferdinand Magellan\'s expedition (1519-1522) was the first to circumnavigate the globe, though Magellan himself died during the voyage.'
    }
  ],
  'Geography': [
    {
      questionText: 'What is the capital of France?',
      options: { A: 'London', B: 'Berlin', C: 'Paris', D: 'Madrid' },
      correctAnswer: 'C',
      difficulty: 'easy',
      explanation: 'Paris has been the capital of France since the 12th century and is known for landmarks like the Eiffel Tower.'
    },
    {
      questionText: 'Which is the largest ocean on Earth?',
      options: { A: 'Atlantic Ocean', B: 'Indian Ocean', C: 'Arctic Ocean', D: 'Pacific Ocean' },
      correctAnswer: 'D',
      difficulty: 'easy',
      explanation: 'The Pacific Ocean is the largest and deepest ocean, covering more than 30% of Earth\'s surface.'
    },
    {
      questionText: 'What is the longest river in the world?',
      options: { A: 'Amazon River', B: 'Nile River', C: 'Mississippi River', D: 'Yangtze River' },
      correctAnswer: 'B',
      difficulty: 'medium',
      explanation: 'The Nile River in Africa is generally considered the longest river in the world at approximately 6,650 kilometers.'
    },
    {
      questionText: 'Which country has the most time zones?',
      options: { A: 'Russia', B: 'United States', C: 'France', D: 'China' },
      correctAnswer: 'C',
      difficulty: 'hard',
      explanation: 'France has 12 time zones, the most in the world, due to its overseas territories scattered around the globe.'
    },
    {
      questionText: 'What is the smallest country in the world?',
      options: { A: 'Monaco', B: 'San Marino', C: 'Vatican City', D: 'Liechtenstein' },
      correctAnswer: 'C',
      difficulty: 'easy',
      explanation: 'Vatican City is the smallest country in the world, covering just 0.44 square kilometers (0.17 square miles).'
    }
  ],
  'General Knowledge': [
    {
      questionText: 'How many continents are there?',
      options: { A: '5', B: '6', C: '7', D: '8' },
      correctAnswer: 'C',
      difficulty: 'easy',
      explanation: 'There are seven continents: Africa, Antarctica, Asia, Europe, North America, Australia/Oceania, and South America.'
    },
    {
      questionText: 'What is the largest planet in our solar system?',
      options: { A: 'Saturn', B: 'Jupiter', C: 'Neptune', D: 'Uranus' },
      correctAnswer: 'B',
      difficulty: 'easy',
      explanation: 'Jupiter is the largest planet in our solar system, with a mass more than twice that of all other planets combined.'
    },
    {
      questionText: 'Who painted the Mona Lisa?',
      options: { A: 'Michelangelo', B: 'Leonardo da Vinci', C: 'Raphael', D: 'Vincent van Gogh' },
      correctAnswer: 'B',
      difficulty: 'easy',
      explanation: 'The Mona Lisa was painted by Leonardo da Vinci in the early 16th century and is now housed in the Louvre Museum.'
    },
    {
      questionText: 'What is the hardest natural substance on Earth?',
      options: { A: 'Gold', B: 'Iron', C: 'Diamond', D: 'Platinum' },
      correctAnswer: 'C',
      difficulty: 'medium',
      explanation: 'Diamond is the hardest natural substance on Earth, ranking 10 on the Mohs hardness scale.'
    },
    {
      questionText: 'How many bones are in the adult human body?',
      options: { A: '186', B: '206', C: '226', D: '246' },
      correctAnswer: 'B',
      difficulty: 'medium',
      explanation: 'An adult human body has 206 bones, though babies are born with about 270 that fuse together as they grow.'
    }
  ]
};

/**
 * Get fallback questions for a category
 * @param {string} category - The category to get fallback questions for
 * @param {number} count - Number of questions needed
 * @returns {Array} Array of fallback questions
 */
export function getFallbackQuestions(category, count) {
  // Get fallback questions for this category, or use General Knowledge as default
  let categoryQuestions = FALLBACK_QUESTIONS[category] || FALLBACK_QUESTIONS['General Knowledge'];
  
  // If we don't have enough questions, supplement with General Knowledge
  if (categoryQuestions.length < count) {
    const generalKnowledge = FALLBACK_QUESTIONS['General Knowledge'];
    categoryQuestions = [...categoryQuestions, ...generalKnowledge];
  }
  
  // Shuffle and take the requested number
  const shuffled = [...categoryQuestions].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);
  
  console.log(`📦 Using ${selected.length} fallback questions for ${category}`);
  
  return selected;
}

/**
 * Check if fallback questions are available for a category
 * @param {string} category 
 * @returns {boolean}
 */
export function hasFallbackQuestions(category) {
  return !!FALLBACK_QUESTIONS[category] || !!FALLBACK_QUESTIONS['General Knowledge'];
}

/**
 * Get all categories that have fallback questions
 * @returns {Array<string>}
 */
export function getFallbackCategories() {
  return Object.keys(FALLBACK_QUESTIONS);
}

export default {
  getFallbackQuestions,
  hasFallbackQuestions,
  getFallbackCategories
};

