# Backend API Quick Reference

Complete reference for all trivia game API endpoints.

**Base URL:** `http://localhost:3001`

---

## Health Check

### GET `/api/health`
Check if server is running.

**Response:**
```json
{
  "status": "ok",
  "message": "Trivia API is running",
  "timestamp": "2025-11-25T21:17:12.000Z"
}
```

---

## 🎮 Game Management

### 1. Start Game
**POST** `/api/game/start`

Start a new game and generate questions.

**Request Body:**
```json
{
  "category": "Science",
  "questionCount": 10
}
```

**Response:**
```json
{
  "gameId": 1,
  "category": "Science",
  "totalQuestions": 10,
  "message": "Game started successfully",
  "startTime": "2025-11-25T21:17:12.000Z"
}
```

---

### 2. Get Next Question
**GET** `/api/game/:gameId/question`

Get the next unanswered question.

**Response:**
```json
{
  "questionId": 1,
  "questionNumber": 1,
  "questionText": "What is the chemical symbol for gold?",
  "options": {
    "A": "Au",
    "B": "Ag",
    "C": "Fe",
    "D": "Pb"
  },
  "totalQuestions": 10
}
```

---

### 3. Submit Answer
**POST** `/api/game/answer`

Submit an answer to a question.

**Request Body:**
```json
{
  "questionId": 1,
  "answer": "A"
}
```

**Response:**
```json
{
  "isCorrect": true,
  "correctAnswer": "A",
  "currentScore": 1,
  "questionsAnswered": 1,
  "totalQuestions": 10
}
```

---

### 4. End Game
**POST** `/api/game/:gameId/end`

Complete the game and get final results.

**Request Body:**
```json
{
  "durationSeconds": 180
}
```

**Response:**
```json
{
  "gameId": 1,
  "category": "Science",
  "finalScore": 8,
  "correctAnswers": 8,
  "totalQuestions": 10,
  "percentCorrect": 80.0,
  "durationSeconds": 180,
  "completedAt": "2025-11-25T21:20:00.000Z",
  "stats": {
    "answered": 10,
    "correct": 8,
    "incorrect": 2
  },
  "questions": [...]
}
```

---

### 5. Get Game Details
**GET** `/api/game/:gameId`

Get basic game information.

**Response:**
```json
{
  "id": 1,
  "category": "Science",
  "total_questions": 10,
  "correct_answers": 8,
  "total_score": 8,
  "percent_correct": 80.0,
  "date_played": "2025-11-25T21:17:12.000Z",
  "duration_seconds": 180,
  "status": "completed"
}
```

---

## 📊 Statistics

### 1. Get All Games
**GET** `/api/stats/games`

Get list of games with filtering and pagination.

**Query Parameters:**
- `category` - Filter by category
- `limit` - Results per page (default: 50, max: 100)
- `offset` - Pagination offset (default: 0)
- `orderBy` - Sort field (date_played, total_score, percent_correct)
- `orderDir` - Sort direction (ASC/DESC)
- `status` - Filter by status (completed, in_progress)

**Example:** `/api/stats/games?category=Science&limit=10&orderBy=total_score&orderDir=DESC`

**Response:**
```json
{
  "games": [...],
  "pagination": {
    "limit": 10,
    "offset": 0,
    "total": 25,
    "hasMore": true,
    "nextOffset": 10
  },
  "filters": {
    "category": "Science",
    "status": "completed",
    "orderBy": "total_score",
    "orderDir": "DESC"
  }
}
```

---

### 2. Get Summary Statistics
**GET** `/api/stats/summary`

Get aggregate statistics and insights.

**Response:**
```json
{
  "overall": {
    "totalGames": 15,
    "totalPoints": 120,
    "avgPercentCorrect": 75.5,
    "highestScore": 10
  },
  "byCategory": [
    {
      "category": "Science",
      "games_played": 5,
      "avg_percent": 80.0,
      "best_score": 10
    }
  ],
  "recentGames": [...],
  "performanceTrend": [...],
  "insights": {
    "bestGame": {...},
    "mostPlayedCategory": {...}
  }
}
```

---

### 3. Get Game Details
**GET** `/api/stats/game/:id`

Get complete game information including all questions.

**Response:**
```json
{
  "game": {
    "id": 1,
    "category": "Science",
    "status": "completed",
    "totalQuestions": 10,
    "correctAnswers": 8,
    "totalScore": 8,
    "percentCorrect": 80.0,
    "datePlayed": "2025-11-25T21:17:12.000Z",
    "durationSeconds": 180
  },
  "questions": [
    {
      "questionNumber": 1,
      "questionText": "...",
      "options": {...},
      "correctAnswer": "A",
      "userAnswer": "A",
      "isCorrect": true,
      "answeredAt": "..."
    }
  ],
  "stats": {
    "totalQuestions": 10,
    "answered": 10,
    "correct": 8,
    "incorrect": 2,
    "unanswered": 0
  }
}
```

---

### 4. Get Category Statistics
**GET** `/api/stats/categories`

Get statistics for each category played.

**Response:**
```json
{
  "categories": [
    {
      "category": "Science",
      "games_played": 5,
      "avg_percent": 80.0,
      "best_score": 10
    }
  ],
  "total": 3
}
```

---

### 5. Get Recent Games
**GET** `/api/stats/recent`

Quick access to recent games.

**Query Parameters:**
- `limit` - Number of games (default: 10, max: 50)

**Example:** `/api/stats/recent?limit=5`

**Response:**
```json
{
  "games": [...],
  "count": 5
}
```

---

## 📂 Categories

### 1. Get All Categories
**GET** `/api/categories`

Get list of all available categories.

**Query Parameters:**
- `search` - Filter by name or description

**Example:** `/api/categories?search=science`

**Response:**
```json
{
  "categories": [
    {
      "id": "science",
      "name": "Science",
      "description": "Biology, chemistry, physics, and more",
      "icon": "🔬"
    }
  ],
  "total": 15,
  "message": "Categories retrieved successfully"
}
```

---

### 2. Get Specific Category
**GET** `/api/categories/:categoryId`

Get details for a specific category.

**Example:** `/api/categories/science`

**Response:**
```json
{
  "id": "science",
  "name": "Science",
  "description": "Biology, chemistry, physics, and more",
  "icon": "🔬"
}
```

---

## Available Categories

| ID | Name | Icon |
|----|------|------|
| `general-knowledge` | General Knowledge | 🧠 |
| `science` | Science | 🔬 |
| `history` | History | 📜 |
| `geography` | Geography | 🌍 |
| `literature` | Literature | 📚 |
| `movies` | Movies & Film | 🎬 |
| `music` | Music | 🎵 |
| `sports` | Sports | ⚽ |
| `technology` | Technology | 💻 |
| `art` | Art | 🎨 |
| `mythology` | Mythology | ⚡ |
| `food` | Food & Drink | 🍕 |
| `animals` | Animals & Nature | 🦁 |
| `space` | Space & Astronomy | 🚀 |
| `pop-culture` | Pop Culture | ⭐ |

---

## Error Responses

All endpoints return consistent error responses:

```json
{
  "error": "Error type",
  "message": "Detailed error message"
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `201` - Created (new game)
- `400` - Bad Request (validation error)
- `404` - Not Found
- `500` - Internal Server Error

---

## Example Complete Game Flow

```bash
# 1. Get categories
curl http://localhost:3001/api/categories

# 2. Start game
curl -X POST http://localhost:3001/api/game/start \
  -H "Content-Type: application/json" \
  -d '{"category":"Science","questionCount":5}'
# Returns: {"gameId":1,...}

# 3. Get first question
curl http://localhost:3001/api/game/1/question
# Returns: {"questionId":1,"questionText":"..."}

# 4. Submit answer
curl -X POST http://localhost:3001/api/game/answer \
  -H "Content-Type: application/json" \
  -d '{"questionId":1,"answer":"A"}'
# Returns: {"isCorrect":true,"currentScore":1}

# 5. Repeat steps 3-4 for all questions

# 6. End game
curl -X POST http://localhost:3001/api/game/1/end \
  -H "Content-Type: application/json" \
  -d '{"durationSeconds":120}'
# Returns: Complete game results

# 7. View statistics
curl http://localhost:3001/api/stats/summary
# Returns: Aggregate statistics and insights
```

---

## JavaScript/TypeScript Examples

### Fetch with async/await

```typescript
// Start a game
const startGame = async (category: string, questionCount: number) => {
  const response = await fetch('http://localhost:3001/api/game/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category, questionCount })
  });
  return await response.json();
};

// Get next question
const getQuestion = async (gameId: number) => {
  const response = await fetch(
    `http://localhost:3001/api/game/${gameId}/question`
  );
  return await response.json();
};

// Submit answer
const submitAnswer = async (questionId: number, answer: string) => {
  const response = await fetch('http://localhost:3001/api/game/answer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ questionId, answer })
  });
  return await response.json();
};

// Get statistics
const getStats = async () => {
  const response = await fetch('http://localhost:3001/api/stats/summary');
  return await response.json();
};
```

---

## Testing

```bash
# Test database
npm run test:db

# Test LLM service
npm run test:llm

# Test game API
npm run test:game

# Test categories API
npm run test:categories

# Test statistics API
npm run test:stats
```

---

## Notes

- All timestamps are in ISO 8601 format
- Question counts must be 1-20
- Answers must be A, B, C, or D
- Games must be started before questions can be retrieved
- Questions are served sequentially (one at a time)
- All endpoints include error handling

---

**Last Updated:** November 25, 2025  
**API Version:** 1.0  
**Status:** Production Ready ✅

