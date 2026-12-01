-- ============================================================
-- Counselor seed data — additive, safe to run on your
-- existing database.
-- ============================================================

USE wellness_platform;

DELETE FROM counselors;

INSERT INTO counselors (full_name, specialization, bio, email, is_available) VALUES
('Dr. Ananya Rao', 'Anxiety Management', 'Clinical psychologist with 8 years of experience helping students manage anxiety and academic pressure.', 'ananya.rao@wellness.example', TRUE),
('Dr. Vikram Shah', 'Stress Counseling', 'Specializes in stress management and burnout prevention for young adults.', 'vikram.shah@wellness.example', TRUE),
('Ms. Fatima Sheikh', 'Academic Stress Support', 'Counselor focused on exam stress, academic pressure, and study-life balance.', 'fatima.sheikh@wellness.example', TRUE),
('Dr. Rohan Mehta', 'General Mental Wellness', 'General counselor offering a supportive space to talk through everyday emotional challenges.', 'rohan.mehta@wellness.example', TRUE);
