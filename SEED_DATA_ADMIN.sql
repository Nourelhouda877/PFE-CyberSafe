-- ════════════════════════════════════════════════════════════════
-- AJOUTER L'ADMIN dans la table users
-- Email    : admin@gmail.com
-- Password : Admin@2026
-- ════════════════════════════════════════════════════════════════

-- Insérer dans la table users (pour connexion via /login normal)
INSERT INTO users (email, password, role, profil, niveau, provider, nom, prenom)
VALUES (
  'admin@gmail.com',
  '$2a$10$TcyEOcBFWVV9lIjs1Ojc3uabSnwfNmPjmNBTJQFW1wwjPj7AealJ2',
  'ADMIN',
  'PROFESSIONNEL',
  'EXPERT',
  'LOCAL',
  'Admin',
  'Super'
)
ON DUPLICATE KEY UPDATE
  password = '$2a$10$TcyEOcBFWVV9lIjs1Ojc3uabSnwfNmPjmNBTJQFW1wwjPj7AealJ2',
  role = 'ADMIN';

-- Insérer aussi dans la table admins (pour connexion via /admin/login)
INSERT INTO admins (email, password)
VALUES (
  'admin@gmail.com',
  '$2a$10$TcyEOcBFWVV9lIjs1Ojc3uabSnwfNmPjmNBTJQFW1wwjPj7AealJ2'
)
ON DUPLICATE KEY UPDATE
  password = '$2a$10$TcyEOcBFWVV9lIjs1Ojc3uabSnwfNmPjmNBTJQFW1wwjPj7AealJ2';

-- Vérification
SELECT '✅ Admin créé avec succès !' AS status;
SELECT id, email, role, profil FROM users WHERE email = 'admin@gmail.com';