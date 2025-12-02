import express from 'express';

const router = express.Router();

/**
 * Predefined trivia categories
 * These categories are optimized for LLM question generation
 */
const TRIVIA_CATEGORIES = [
  {
    id: 'general-knowledge',
    name: 'General Knowledge',
    description: 'A mix of questions from various topics',
    icon: '🧠'
  },
  {
    id: 'science',
    name: 'Science',
    description: 'Biology, chemistry, physics, and more',
    icon: '🔬'
  },
  {
    id: 'history',
    name: 'History',
    description: 'World history, events, and historical figures',
    icon: '📜'
  },
  {
    id: 'geography',
    name: 'Geography',
    description: 'Countries, capitals, landmarks, and physical geography',
    icon: '🌍'
  },
  {
    id: 'literature',
    name: 'Literature',
    description: 'Books, authors, poetry, and literary works',
    icon: '📚'
  },
  {
    id: 'movies',
    name: 'Movies & Film',
    description: 'Cinema, actors, directors, and famous films',
    icon: '🎬'
  },
  {
    id: 'music',
    name: 'Music',
    description: 'Artists, songs, genres, and music history',
    icon: '🎵'
  },
  {
    id: 'sports',
    name: 'Sports',
    description: 'Athletes, teams, championships, and sports history',
    icon: '⚽'
  },
  {
    id: 'technology',
    name: 'Technology',
    description: 'Computing, internet, innovations, and tech companies',
    icon: '💻'
  },
  {
    id: 'art',
    name: 'Art',
    description: 'Paintings, artists, art movements, and sculptures',
    icon: '🎨'
  },
  {
    id: 'mythology',
    name: 'Mythology',
    description: 'Greek, Roman, Norse, and other mythologies',
    icon: '⚡'
  },
  {
    id: 'food',
    name: 'Food & Drink',
    description: 'Cuisine, cooking, beverages, and culinary history',
    icon: '🍕'
  },
  {
    id: 'animals',
    name: 'Animals & Nature',
    description: 'Wildlife, habitats, animal behavior, and ecosystems',
    icon: '🦁'
  },
  {
    id: 'space',
    name: 'Space & Astronomy',
    description: 'Planets, stars, space exploration, and the universe',
    icon: '🚀'
  },
  {
    id: 'pop-culture',
    name: 'Pop Culture',
    description: 'Trends, celebrities, TV shows, and entertainment',
    icon: '⭐'
  }
];

/**
 * GET /api/categories
 * Get all available trivia categories
 * 
 * Query params:
 *   - search: Filter categories by name (optional)
 * 
 * Returns: Array of category objects
 */
router.get('/', (req, res) => {
  try {
    const { search } = req.query;

    let categories = TRIVIA_CATEGORIES;

    // Filter by search term if provided
    if (search) {
      const searchLower = search.toLowerCase();
      categories = categories.filter(cat => 
        cat.name.toLowerCase().includes(searchLower) ||
        cat.description.toLowerCase().includes(searchLower)
      );
    }

    res.json({
      categories,
      total: categories.length,
      message: 'Categories retrieved successfully'
    });

  } catch (error) {
    console.error('❌ Error getting categories:', error);
    res.status(500).json({
      error: 'Failed to get categories',
      message: error.message
    });
  }
});

/**
 * GET /api/categories/:categoryId
 * Get details for a specific category
 * 
 * Returns: Single category object
 */
router.get('/:categoryId', (req, res) => {
  try {
    const { categoryId } = req.params;

    const category = TRIVIA_CATEGORIES.find(cat => cat.id === categoryId);

    if (!category) {
      return res.status(404).json({
        error: 'Category not found',
        message: `No category found with ID: ${categoryId}`,
        availableCategories: TRIVIA_CATEGORIES.map(c => c.id)
      });
    }

    res.json(category);

  } catch (error) {
    console.error('❌ Error getting category:', error);
    res.status(500).json({
      error: 'Failed to get category',
      message: error.message
    });
  }
});

/**
 * Helper function to validate if a category exists
 * Can be imported by other modules
 */
export function isValidCategory(categoryId) {
  return TRIVIA_CATEGORIES.some(cat => cat.id === categoryId);
}

/**
 * Helper function to get category name by ID
 * Can be imported by other modules
 */
export function getCategoryName(categoryId) {
  const category = TRIVIA_CATEGORIES.find(cat => cat.id === categoryId);
  return category ? category.name : null;
}

export default router;

