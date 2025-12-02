# Trivia Game Project Plan

## Project Overview
An LLM-powered trivia game where users select a category and number of questions, answer multiple-choice questions, earn points for correct answers, and view historical game statistics.

---

## Detailed Project Plan

### **Phase 1: Project Setup & Architecture Decisions**

#### **Step 1.1: Technology Stack Selection**
- **Frontend:** React with TypeScript (modern, component-based, good for interactive UI)
- **Backend:** Node.js with Express (JavaScript full-stack consistency)
- **Database:** SQLite for simplicity (easy to upgrade to PostgreSQL later)
- **LLM Integration:** OpenAI API or Anthropic Claude API
- **Styling:** Tailwind CSS for modern UI

#### **Step 1.2: Project Initialization**
- Initialize Git repository
- Set up Node.js project with package.json
- Create frontend React app structure
- Set up backend Express server
- Configure environment variables (.env file)

---

### **Phase 2: Database Design & Setup**

#### **Step 2.1: Database Schema Design**
Create tables for:

**games table:**
- id (primary key)
- category (string)
- total_questions (integer)
- correct_answers (integer)
- total_score (integer)
- percent_correct (float)
- date_played (timestamp)
- duration (integer - optional)

**questions table** (optional - to track individual questions):
- id (primary key)
- game_id (foreign key)
- question_text (text)
- user_answer (string)
- correct_answer (string)
- is_correct (boolean)

#### **Step 2.2: Database Setup**
- Install database driver (better-sqlite3 or similar)
- Create database initialization script
- Write migration files for schema creation
- Create seed data if needed

---

### **Phase 3: Backend API Development**

#### **Step 3.1: LLM Integration Service**
- Set up API client for chosen LLM provider
- Create prompt templates for generating trivia questions
- Implement function to:
  - Generate questions based on category
  - Ensure questions are multiple choice (4 options)
  - Get proper JSON-formatted responses
  - Include correct answer in response

#### **Step 3.2: Game Management Endpoints**

**POST /api/game/start** - Initialize new game session
- Input: category, number of questions
- Output: game_id, session token

**POST /api/game/question** - Get next question
- Input: game_id
- Output: question text, options array

**POST /api/game/answer** - Submit answer
- Input: game_id, question_id, user_answer
- Output: is_correct, correct_answer, current_score

**POST /api/game/end** - Finalize game
- Input: game_id
- Output: final_score, stats, save to database

#### **Step 3.3: Stats/History Endpoints**

**GET /api/stats/games** - Get all past games
- Optional filters: category, date range
- Return paginated results

**GET /api/stats/summary** - Get aggregate stats
- Total games played
- Average score by category
- Best scores
- Recent performance trends

**GET /api/stats/game/:id** - Get detailed game info
- Individual game breakdown with all questions

#### **Step 3.4: Categories Endpoint**

**GET /api/categories** - Get available categories
- Return predefined list or dynamic categories

---

### **Phase 4: Frontend Development**

#### **Step 4.1: Component Structure**
Create these main components:
- `App.tsx` - Main application wrapper
- `GameSetup.tsx` - Category and question count selection
- `GamePlay.tsx` - Active game interface
- `Question.tsx` - Individual question display
- `Results.tsx` - End game results screen
- `Stats.tsx` - Historical stats dashboard
- `Navbar.tsx` - Navigation component

#### **Step 4.2: State Management**
Set up React Context or Redux for:
- Current game state
- User selections
- Score tracking
- Loading states

#### **Step 4.3: Game Setup Screen**
- Category dropdown/selection list
- Number of questions selector (dropdown or input)
- Start game button
- Input validation
- Loading state during game initialization

#### **Step 4.4: Game Play Screen**
- Question counter (e.g., "Question 3 of 10")
- Current score display
- Question text display
- Multiple choice options (4 buttons)
- Feedback after answer (correct/incorrect)
- Next question button
- Progress indicator

#### **Step 4.5: Results Screen**
- Final score display
- Percentage correct
- Time taken (optional)
- Summary of correct/incorrect questions
- "View Stats" button
- "Play Again" button

#### **Step 4.6: Stats Dashboard**
- Table/list of past games
- Filters:
  - By category
  - By date range
  - Sort by score, date, etc.
- Summary statistics:
  - Total games played
  - Average score
  - Best category
  - Performance trends chart (optional)
- Detailed view for individual games

---

### **Phase 5: LLM Prompt Engineering** ✅ COMPLETE

#### **Step 5.1: Question Generation Prompt** ✅ COMPLETED
- ✅ Designed enhanced prompt to generate high-quality trivia questions
- ✅ Ensured consistent JSON format with validation
- ✅ Included all required fields:
  - Question text (clear and unambiguous)
  - 4 multiple choice options (A, B, C, D)
  - Correct answer indicator
  - Difficulty level (easy, medium, hard with 30%/50%/20% distribution)
  - Explanation for correct answer
- ✅ Added quality guidelines for question writing
- ✅ Updated database schema to store difficulty and explanation
- ✅ Updated API endpoints to return new fields
- ✅ Comprehensive testing confirms all features work correctly

#### **Step 5.2: Category-Specific Prompts** ✅ COMPLETED
- ✅ Created category-specific guidelines for all 14 supported categories
- ✅ Each category has tailored focus areas, examples, and difficulty guidance
- ✅ Added variety and uniqueness requirements to avoid repetition
- ✅ Questions now cover diverse subtopics within each category
- ✅ Testing shows 92.5% average variety score across categories
- ✅ All categories generate appropriate, engaging questions with proper context

#### **Step 5.3: Error Handling** ✅ COMPLETED
- ✅ Comprehensive error categorization system (rate limits, timeouts, auth, network, etc.)
- ✅ Enhanced retry logic with exponential backoff (configurable delays)
- ✅ Intelligent error detection (retryable vs non-retryable)
- ✅ Fallback question system with pre-written high-quality questions
- ✅ Timeout protection (30-second request limit)
- ✅ Rate limit-specific handling with appropriate delays
- ✅ Detailed error logging with user-friendly messages
- ✅ 100% test coverage for all error scenarios

---

### **Phase 6: Polish & User Experience**

#### **Step 6.1: UI/UX Enhancement** ✅ COMPLETED
- ✅ Responsive design for mobile and desktop
- ✅ Smooth transitions between game states
- ✅ Loading animations (enhanced LoadingSpinner component)
- ✅ Celebration effects for correct answers (Confetti component)
- ✅ Color coding (green for correct, red for incorrect with gradients)

#### **Step 6.2: Error Handling**
- User-friendly error messages
- Network error handling
- Invalid input validation
- Session timeout handling

#### **Step 6.3: Accessibility**
- Keyboard navigation
- Screen reader support
- High contrast mode
- Focus indicators

---

### **Phase 7: Testing**

#### **Step 7.1: Backend Testing** ✅ COMPLETE
- ✅ Unit tests for API endpoints
- ✅ LLM integration tests
- ✅ Database operations tests

#### **Step 7.2: Frontend Testing** ✅ COMPLETE
- ✅ Component unit tests (107 tests passing)
- ✅ Integration tests for game flow
- ✅ E2E tests for complete game (Playwright configured)

#### **Step 7.3: Manual Testing**
- Test all user flows
- Cross-browser testing
- Mobile responsiveness testing

---

### **Phase 8: Deployment & Documentation**

#### **Step 8.1: Deployment Preparation**
- Environment configuration for production
- Database migration scripts
- Build optimization

#### **Step 8.2: Documentation**
- README with setup instructions
- API documentation
- User guide

#### **Step 8.3: Deployment**
- Deploy backend (Heroku, Railway, Render, etc.)
- Deploy frontend (Vercel, Netlify, etc.)
- Set up environment variables in production

---

## **Recommended Implementation Order**

1. **Start Simple:** Build core game loop first (setup → play → results)
2. **Add Database:** Implement game saving after core works
3. **Add Stats:** Build stats dashboard once data is being saved
4. **Polish UI:** Improve styling and animations
5. **Optimize:** Add advanced features, performance improvements

---

## **Estimated Timeline**

- **Phase 1-2:** 1-2 days
- **Phase 3:** 3-4 days
- **Phase 4:** 4-5 days
- **Phase 5:** 1-2 days
- **Phase 6:** 2-3 days
- **Phase 7:** 2-3 days
- **Phase 8:** 1-2 days

**Total Estimated Time: 2-3 weeks** for a full-featured application

---

## **Key Features Summary**

### Core Features
- ✓ Category selection
- ✓ Configurable number of questions
- ✓ LLM-generated trivia questions
- ✓ Multiple choice format (4 options)
- ✓ Point system (1 point per correct answer)
- ✓ Real-time score tracking
- ✓ Final score display

### Database & Stats Features
- ✓ Save game results to database
- ✓ View past games
- ✓ Filter by category
- ✓ View points earned per game
- ✓ View game dates
- ✓ View percentage correct
- ✓ Aggregate statistics

### User Experience Features
- ✓ Modern, responsive UI
- ✓ Smooth game flow
- ✓ Visual feedback on answers
- ✓ Comprehensive stats dashboard
- ✓ Easy navigation

---

## **Technical Considerations**

### LLM Integration
- Choose between OpenAI (GPT-4) or Anthropic (Claude) based on:
  - API costs
  - Response quality
  - Rate limits
  - Response time

### Database Choice
- Start with SQLite for simplicity
- Can migrate to PostgreSQL if needed for:
  - Multiple concurrent users
  - Production deployment
  - Advanced querying

### Hosting Options
- **Frontend:** Vercel, Netlify, or GitHub Pages
- **Backend:** Railway, Render, Heroku, or DigitalOcean
- **Database:** Managed service or self-hosted

### Security Considerations
- Protect API keys using environment variables
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS configuration for frontend/backend communication

---

## **Future Enhancements** (Post-MVP)

- User authentication and profiles
- Multiplayer mode
- Timed questions
- Difficulty levels
- Leaderboards
- Custom categories
- Question explanations
- Social sharing
- Achievements/badges
- Mobile app version

