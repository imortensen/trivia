-- Migration: Add difficulty and explanation columns to questions table
-- Created for Phase 5, Step 5.1: Enhanced question generation with difficulty levels

-- Add difficulty column
ALTER TABLE questions ADD COLUMN difficulty TEXT CHECK(difficulty IN ('easy', 'medium', 'hard')) DEFAULT 'medium';

-- Add explanation column
ALTER TABLE questions ADD COLUMN explanation TEXT;

-- Create index for difficulty (useful for filtering by difficulty)
CREATE INDEX IF NOT EXISTS idx_questions_difficulty ON questions(difficulty);

