-- ============================================================
-- AI-Based Mental Wellness Support Platform
-- Database Schema (MySQL)
-- ============================================================

CREATE DATABASE IF NOT EXISTS wellness_platform;
USE wellness_platform;

-- ---------------------------------------------------------
-- 1. USERS
-- ---------------------------------------------------------
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------
-- 2. ASSESSMENTS + QUESTIONS + RESULTS
-- ---------------------------------------------------------
CREATE TABLE assessments (
    assessment_id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(120) NOT NULL,           -- e.g. "Stress Level", "Anxiety Level"
    description TEXT
);

CREATE TABLE questions (
    question_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL,
    question_text TEXT NOT NULL,
    option_a VARCHAR(255),
    option_b VARCHAR(255),
    option_c VARCHAR(255),
    option_d VARCHAR(255),
    FOREIGN KEY (assessment_id) REFERENCES assessments(assessment_id) ON DELETE CASCADE
);

CREATE TABLE assessment_results (
    result_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    assessment_id INT NOT NULL,
    score INT NOT NULL,
    result_label VARCHAR(50),              -- e.g. "Moderate", "High", "Low"
    suggestion TEXT,
    taken_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (assessment_id) REFERENCES assessments(assessment_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- 3. AI CHAT HISTORY
-- ---------------------------------------------------------
CREATE TABLE chat_history (
    chat_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    sender ENUM('user', 'ai') NOT NULL,
    message TEXT NOT NULL,
    sentiment VARCHAR(30),                 -- e.g. "positive", "negative", "neutral", "concerning"
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- 4. JOURNALING
-- ---------------------------------------------------------
CREATE TABLE journal_prompts (
    prompt_id INT AUTO_INCREMENT PRIMARY KEY,
    prompt_text VARCHAR(255) NOT NULL
);

CREATE TABLE journal_entries (
    entry_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    prompt_id INT,
    content TEXT NOT NULL,
    mood_tag VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (prompt_id) REFERENCES journal_prompts(prompt_id) ON DELETE SET NULL
);

CREATE TABLE reminders (
    reminder_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    reminder_time TIME NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- 5. COUNSELING
-- ---------------------------------------------------------
CREATE TABLE counselors (
    counselor_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    specialization VARCHAR(150),           -- e.g. "Anxiety Management", "Academic Stress"
    bio TEXT,
    email VARCHAR(150),
    is_available BOOLEAN DEFAULT TRUE
);

CREATE TABLE appointments (
    appointment_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    counselor_id INT NOT NULL,
    appointment_time DATETIME NOT NULL,
    status ENUM('pending', 'confirmed', 'completed', 'cancelled') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (counselor_id) REFERENCES counselors(counselor_id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- 6. MOOD TRACKING
-- ---------------------------------------------------------
CREATE TABLE mood_tracking (
    mood_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    mood VARCHAR(30) NOT NULL,             -- e.g. "happy", "neutral", "low", "stressed"
    logged_at DATE NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    UNIQUE KEY unique_daily_mood (user_id, logged_at)
);

-- ---------------------------------------------------------
-- Seed data: journal prompts (so the Journaling module has content on day 1)
-- ---------------------------------------------------------
INSERT INTO journal_prompts (prompt_text) VALUES
('What made you smile today?'),
('What is something you are grateful for?'),
('What was the biggest challenge you faced today?'),
('How are you feeling right now and why?');

-- ---------------------------------------------------------
-- Seed data: assessments
-- ---------------------------------------------------------
INSERT INTO assessments (title, description) VALUES
('Stress Level', 'Evaluates your current stress levels'),
('Anxiety Level', 'Evaluates your current anxiety levels'),
('Mood Check', 'Quick check-in on your current mood'),
('Emotional Well-being', 'General emotional well-being screening');

-- ---------------------------------------------------------
-- Seed data: assessment questions
-- (Full set — see questions_seed.sql for standalone version)
-- Scoring: option_a=0, option_b=1, option_c=2, option_d=3 points
-- ---------------------------------------------------------
SOURCE questions_seed.sql;

-- ---------------------------------------------------------
-- Seed data: counselors
-- ---------------------------------------------------------
SOURCE counselors_seed.sql;

