-- ════════════════════════════════════════════════════════════════════════════════
-- DATABASE SEED DATA - Migration from Static Arrays to Dynamic Content
-- ════════════════════════════════════════════════════════════════════════════════
-- 
-- This SQL script populates the database with sample content from the existing
-- static PARCOURS arrays in the dashboard components.
--
-- Usage:
-- 1. Run this script against your MySQL database
-- 2. Verify data with SELECT queries below
-- 3. Update the IDs in your frontend if needed
--
-- ════════════════════════════════════════════════════════════════════════════════

-- ─────────────────────────────────────────────────────────────────────────────
-- SAMPLE 1: Professional Beginner (PROFESSIONNEL + DEBUTANT)
-- ─────────────────────────────────────────────────────────────────────────────

-- Session 1: Introduction à la cybersécurité
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES (
  'Introduction à la cybersécurité',
  'Fondamentaux, menaces et enjeux pour l\'entreprise',
  'DEBUTANT',
  'PROFESSIONNEL',
  '🥉',
  '🛡️',
  '#22d3ee',
  'Fondamentaux',
  120,
  0
);

-- Get the session ID (assuming it's 1)
SET @session_id = LAST_INSERT_ID();

-- Course 1.1: Video course
INSERT INTO cours (title, type, obligatoire, xp, ordre, session_id, duration, video_url, description)
VALUES (
  'La cybersécurité en 5 minutes',
  'video',
  true,
  50,
  0,
  @session_id,
  '5 min',
  'https://www.youtube.com/embed/inWWhr5tnEA',
  'Vue d\'ensemble de la cybersécurité : définitions, domaines clés et acteurs.'
);

SET @cours_id_1 = LAST_INSERT_ID();

-- Quiz for course 1.1
INSERT INTO quizzes (type, session_id, cours_id, ordre)
VALUES ('NORMAL', @session_id, @cours_id_1, 0);

SET @quiz_id_1 = LAST_INSERT_ID();

-- Questions for quiz
INSERT INTO questions (question_text, competence_tag, quiz_id, ordre)
VALUES (
  'La cybersécurité vise à protéger :',
  'Definition',
  @quiz_id_1,
  0
);

SET @question_id_1 = LAST_INSERT_ID();

-- Options for question 1
INSERT INTO options (option_text, is_correct, question_id, ordre)
VALUES 
  ('Uniquement les serveurs', false, @question_id_1, 0),
  ('Les systèmes, réseaux et données contre les attaques', true, @question_id_1, 1),
  ('Seulement les mots de passe', false, @question_id_1, 2),
  ('Les locaux physiques', false, @question_id_1, 3);

-- Course 1.2: Text course
INSERT INTO cours (title, type, obligatoire, xp, ordre, session_id, duration, description, content)
VALUES (
  'Définitions et périmètre',
  'text',
  true,
  50,
  1,
  @session_id,
  '6 min',
  'Comprendre les définitions, périmètres et objectifs de la cybersécurité moderne.',
  '[{"heading":"Cybersécurité vs Sécurité de l\'information","detail":"La cybersécurité protège les systèmes connectés (réseaux, serveurs, endpoints) contre les cybermenaces."}]'
);

SET @cours_id_2 = LAST_INSERT_ID();

-- Final quiz for session (after all courses)
INSERT INTO quizzes (type, session_id, cours_id, ordre)
VALUES ('FINAL', @session_id, NULL, 0);

SET @final_quiz_id = LAST_INSERT_ID();

-- Final quiz questions
INSERT INTO questions (question_text, competence_tag, quiz_id, ordre)
VALUES 
  ('Que signifie RSSI ?', 'Acronyms', @final_quiz_id, 0),
  ('La prévention en sécurité consiste à :', 'Prevention', @final_quiz_id, 1);

-- ─────────────────────────────────────────────────────────────────────────────
-- SAMPLE 2: Professional Intermediate (PROFESSIONNEL + INTERMEDIAIRE)
-- ─────────────────────────────────────────────────────────────────────────────

INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES (
  'Sécurité des réseaux',
  'Protocoles, menaces réseau et mécanismes de protection périmétrique',
  'INTERMEDIAIRE',
  'PROFESSIONNEL',
  '🥉',
  '🌐',
  '#22d3ee',
  'Network',
  120,
  0
);

SET @session_id_2 = LAST_INSERT_ID();

-- Courses for intermediate session
INSERT INTO cours (title, type, obligatoire, xp, ordre, session_id, duration, video_url, description)
VALUES (
  'TCP/IP et modèle OSI en cybersécurité',
  'video',
  true,
  50,
  0,
  @session_id_2,
  '7 min',
  'https://www.youtube.com/embed/3b_D8OAzHwI',
  'Comprendre les couches réseau et les vecteurs d\'attaque associés à chaque niveau.'
);

-- ─────────────────────────────────────────────────────────────────────────────
-- SAMPLE 3: Child/Enfant Level (ENFANT + INTERMEDIAIRE)
-- ─────────────────────────────────────────────────────────────────────────────

INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES (
  'Les bases de la sécurité informatique',
  'Apprenez les fondamentaux de manière ludique',
  'INTERMEDIAIRE',
  'ENFANT',
  '🥉',
  '🛡️',
  '#7c3aed',
  'Fondamentaux',
  100,
  0
);

SET @session_id_3 = LAST_INSERT_ID();

INSERT INTO cours (title, type, obligatoire, xp, ordre, session_id, duration, video_url, description)
VALUES (
  'Qu\'est-ce qu\'un mot de passe sécurisé ?',
  'video',
  true,
  40,
  0,
  @session_id_3,
  '4 min',
  'https://www.youtube.com/embed/dQw4w9WgXcQ',
  'Découvrez comment créer un mot de passe sécurisé et pourquoi c\'est important.'
);

-- ════════════════════════════════════════════════════════════════════════════════
-- VERIFICATION QUERIES
-- ════════════════════════════════════════════════════════════════════════════════

-- Check all sessions
SELECT 'Sessions' AS entity, COUNT(*) AS count FROM sessions;

-- Check all courses by session
SELECT 
  s.title AS session,
  COUNT(c.id) AS course_count
FROM sessions s
LEFT JOIN cours c ON s.id = c.session_id
GROUP BY s.id, s.title;

-- Check all quizzes
SELECT 'Quizzes' AS entity, COUNT(*) AS count FROM quizzes;

-- Check all questions
SELECT 'Questions' AS entity, COUNT(*) AS count FROM questions;

-- Check all options
SELECT 'Options' AS entity, COUNT(*) AS count FROM options;

-- Show complete session structure (PROFESSIONNEL + DEBUTANT)
SELECT 
  s.id AS session_id,
  s.title AS session_title,
  c.id AS course_id,
  c.title AS course_title,
  c.type AS course_type,
  q.id AS quiz_id,
  q.type AS quiz_type,
  COUNT(DISTINCT qu.id) AS question_count
FROM sessions s
LEFT JOIN cours c ON s.id = c.session_id
LEFT JOIN quizzes q ON s.id = q.session_id OR c.id = q.cours_id
LEFT JOIN questions qu ON q.id = qu.quiz_id
WHERE s.profil = 'PROFESSIONNEL' AND s.niveau = 'DEBUTANT'
GROUP BY s.id, s.title, c.id, c.title, c.type, q.id, q.type
ORDER BY s.ordre, c.ordre;

-- ════════════════════════════════════════════════════════════════════════════════
-- NOTES FOR PRODUCTION
-- ════════════════════════════════════════════════════════════════════════════════
--
-- 1. This is a MINIMAL seed data - expand with all courses/questions from static PARCOURS
-- 2. Use this script as a template to insert the remaining data
-- 3. Ensure all relationships are maintained (courses→sessions, questions→quizzes)
-- 4. After inserting data, verify with the SELECT queries above
-- 5. Update frontend API calls with correct session IDs if needed
-- 6. Test with different profil/niveau combinations
--
-- ════════════════════════════════════════════════════════════════════════════════
