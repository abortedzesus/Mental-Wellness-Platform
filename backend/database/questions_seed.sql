-- ============================================================
-- Assessment Questions — additive seed script
-- Safe to run on your EXISTING database (won't touch users,
-- results, or anything else). Run this in MySQL Workbench.
--
-- Scoring convention used across all assessments:
--   option_a = 0 points   (e.g. "Never")
--   option_b = 1 point    (e.g. "Sometimes")
--   option_c = 2 points   (e.g. "Often")
--   option_d = 3 points   (e.g. "Always")
-- 5 questions per assessment -> max score 15.
-- ============================================================

USE wellness_platform;

-- Clear out any previous question seed so this script can be re-run safely
DELETE FROM questions;

-- ---------- Stress Level ----------
INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'In the past week, how often have you felt overwhelmed by your responsibilities?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Stress Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you had trouble relaxing, even when you had free time?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Stress Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt irritable or on edge?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Stress Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often has stress affected your sleep?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Stress Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt like you have too much to handle?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Stress Level';

-- ---------- Anxiety Level ----------
INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt nervous or on edge?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Anxiety Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you been unable to stop or control worrying?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Anxiety Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you worried too much about different things?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Anxiety Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you had trouble sitting still because of restlessness?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Anxiety Level';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt afraid something awful might happen?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Anxiety Level';

-- ---------- Mood Check ----------
INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How would you describe your overall mood today?', 'Very good', 'Okay', 'Low', 'Very low'
FROM assessments WHERE title = 'Mood Check';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often today have you felt interested or engaged in what you were doing?', 'Always', 'Often', 'Sometimes', 'Never'
FROM assessments WHERE title = 'Mood Check';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often today have you felt down or hopeless?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Mood Check';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How was your energy level today?', 'High', 'Moderate', 'Low', 'Very low'
FROM assessments WHERE title = 'Mood Check';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How connected did you feel to people around you today?', 'Very connected', 'Somewhat connected', 'A little isolated', 'Very isolated'
FROM assessments WHERE title = 'Mood Check';

-- ---------- Emotional Well-being ----------
INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often over the past week have you felt satisfied with your life?', 'Always', 'Often', 'Sometimes', 'Never'
FROM assessments WHERE title = 'Emotional Well-being';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt able to cope with day-to-day challenges?', 'Always', 'Often', 'Sometimes', 'Never'
FROM assessments WHERE title = 'Emotional Well-being';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt emotionally drained?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Emotional Well-being';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you felt a sense of purpose in what you do?', 'Always', 'Often', 'Sometimes', 'Never'
FROM assessments WHERE title = 'Emotional Well-being';

INSERT INTO questions (assessment_id, question_text, option_a, option_b, option_c, option_d)
SELECT assessment_id, 'How often have you found it hard to enjoy things you normally like?', 'Never', 'Sometimes', 'Often', 'Always'
FROM assessments WHERE title = 'Emotional Well-being';
