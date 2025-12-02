-- Trivia Game Database Schema

-- Games table: stores overall game information
CREATE TABLE IF NOT EXISTS games (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    total_questions INTEGER NOT NULL,
    correct_answers INTEGER NOT NULL DEFAULT 0,
    total_score INTEGER NOT NULL DEFAULT 0,
    percent_correct REAL NOT NULL DEFAULT 0.0,
    date_played DATETIME DEFAULT CURRENT_TIMESTAMP,
    duration_seconds INTEGER,
    status TEXT DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'abandoned'))
);

-- Questions table: stores individual questions and answers for each game
CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    game_id INTEGER NOT NULL,
    question_number INTEGER NOT NULL,
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    option_d TEXT NOT NULL,
    correct_answer TEXT NOT NULL CHECK(correct_answer IN ('A', 'B', 'C', 'D')),
    user_answer TEXT CHECK(user_answer IN ('A', 'B', 'C', 'D', NULL)),
    is_correct BOOLEAN,
    answered_at DATETIME,
    difficulty TEXT CHECK(difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium',
    explanation TEXT,
    FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_games_category ON games(category);
CREATE INDEX IF NOT EXISTS idx_games_date ON games(date_played);
CREATE INDEX IF NOT EXISTS idx_games_status ON games(status);
CREATE INDEX IF NOT EXISTS idx_questions_game_id ON questions(game_id);
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

-- View for game statistics
CREATE VIEW IF NOT EXISTS game_stats AS
SELECT 
    g.id,
    g.category,
    g.total_questions,
    g.correct_answers,
    g.total_score,
    g.percent_correct,
    g.date_played,
    g.duration_seconds,
    COUNT(q.id) as questions_answered
FROM games g
LEFT JOIN questions q ON g.id = q.game_id AND q.user_answer IS NOT NULL
GROUP BY g.id;

