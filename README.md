# 🎯 Trivia Game

An AI-powered trivia game where players test their knowledge across different categories. Built with React, Node.js, and LLM integration.

## Features

- 🎮 Multiple trivia categories
- 🤖 AI-generated questions using LLM (OpenAI/Claude)
- ✅ Multiple choice format
- 📊 Score tracking and statistics
- 📈 Historical game data with analytics
- 🎨 Modern, responsive UI with Tailwind CSS

## Tech Stack

### Frontend
- **React** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling

### Backend
- **Node.js** with Express
- **OpenAI API** for question generation
- **SQLite** for database (to be added in Phase 2)

## Project Structure

```
trivia/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.tsx      # Main app component
│   │   └── main.tsx     # Entry point
│   └── package.json
├── backend/           # Express backend API
│   ├── src/
│   │   ├── server.js    # Main server file
│   │   ├── routes/      # API routes (coming soon)
│   │   ├── services/    # Business logic (coming soon)
│   │   └── database/    # Database setup (coming soon)
│   └── package.json
├── PROJECT_PLAN.md    # Detailed implementation plan
└── README.md          # This file
```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- OpenAI API key (or Anthropic Claude API key)

### Installation

1. **Clone the repository**
   ```bash
   cd trivia
   ```

2. **Set up the backend**
   ```bash
   cd backend
   npm install
   
   # Copy the environment template and add your API key
   cp env.template .env
   # Edit .env and add your OPENAI_API_KEY
   ```

3. **Set up the frontend**
   ```bash
   cd ../frontend
   npm install
   
   # Copy the environment template
   cp env.template .env
   ```

### Running the Application

#### Start the Backend Server

```bash
cd backend
npm run dev
```

The backend will run on `http://localhost:3001`

#### Start the Frontend Development Server

```bash
cd frontend
npm run dev
```

The frontend will run on `http://localhost:5173`

### Environment Variables

#### Backend (`backend/.env`)

```env
PORT=3001
NODE_ENV=development
OPENAI_API_KEY=your_openai_api_key_here
DATABASE_PATH=./trivia.db
FRONTEND_URL=http://localhost:5173
```

#### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:3001
```

## API Endpoints

### Health Check
- `GET /api/health` - Check if the API is running

### Game Management (Coming in Phase 3)
- `POST /api/game/start` - Start a new game
- `POST /api/game/question` - Get next question
- `POST /api/game/answer` - Submit an answer
- `POST /api/game/end` - End game and save results

### Statistics (Coming in Phase 3)
- `GET /api/stats/games` - Get all past games
- `GET /api/stats/summary` - Get aggregate statistics
- `GET /api/stats/game/:id` - Get specific game details

### Categories (Coming in Phase 3)
- `GET /api/categories` - Get available categories

## Development Progress

### ✅ Phase 1: Project Setup (COMPLETED)
- [x] Initialize Git repository
- [x] Set up backend with Node.js and Express
- [x] Set up frontend with React and TypeScript
- [x] Configure Tailwind CSS
- [x] Create environment variable templates
- [x] Create README with setup instructions

### ✅ Phase 2: Database Design & Setup (COMPLETED)
- [x] Design database schema
- [x] Set up SQLite database
- [x] Create database initialization script
- [x] Implement database models
- [x] Test all database operations

### 🔄 Phase 3: Backend API Development (NEXT)
- [ ] LLM integration service
- [ ] Game management endpoints
- [ ] Statistics endpoints
- [ ] Categories endpoint

### 🎨 Phase 4: Frontend Development (UPCOMING)
- [ ] Component structure
- [ ] Game setup screen
- [ ] Game play screen
- [ ] Results screen
- [ ] Stats dashboard

### 🚀 Phase 5-8: See PROJECT_PLAN.md for details

## Contributing

This is a personal project. Feel free to fork and modify as needed.

## License

MIT

## Acknowledgments

- Built with React and Vite
- Powered by OpenAI's GPT models
- Styled with Tailwind CSS

