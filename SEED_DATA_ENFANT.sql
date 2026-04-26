-- ════════════════════════════════════════════════════════════════════════════
-- SEED DATA ENFANT — VERSION COMPLETE ET DEFINITIVE
-- Inclut : INSERT + UPDATE URLs videos + verification
-- Compatible 100% avec les entites Spring Boot / Hibernate
-- 
-- Structure exacte des tables :
-- sessions    : id, title, niveau, profil, badge, emoji, accent_color, tag, xp, ordre, description
-- cours       : id, title, type, obligatoire, xp, ordre, duration, video_url, description, content(JSON), session_id
-- video_cours : id, video_url, video_titre, video_desc, cours_id
-- text_cours  : id, content (LONGTEXT), cours_id
-- game_cours  : id, game_url, cours_id
-- quizzes     : id, type (NORMAL/FINAL), ordre, session_id, cours_id
-- questions   : id, question_text, competence_tag, ordre, quiz_id
-- options     : id, option_text, is_correct, ordre, question_id
-- ════════════════════════════════════════════════════════════════════════════

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ════════════════════════════════════════════════════════════════════
-- NETTOYAGE : supprimer les anciennes donnees ENFANT
-- ════════════════════════════════════════════════════════════════════
DELETE FROM options WHERE question_id IN (
  SELECT id FROM questions WHERE quiz_id IN (
    SELECT id FROM quizzes WHERE session_id IN (
      SELECT id FROM sessions WHERE profil = 'ENFANT')));

DELETE FROM questions WHERE quiz_id IN (
  SELECT id FROM quizzes WHERE session_id IN (
    SELECT id FROM sessions WHERE profil = 'ENFANT'));

DELETE FROM quizzes WHERE session_id IN (
  SELECT id FROM sessions WHERE profil = 'ENFANT');

DELETE FROM game_cours WHERE cours_id IN (
  SELECT id FROM cours WHERE session_id IN (
    SELECT id FROM sessions WHERE profil = 'ENFANT'));

DELETE FROM video_cours WHERE cours_id IN (
  SELECT id FROM cours WHERE session_id IN (
    SELECT id FROM sessions WHERE profil = 'ENFANT'));

DELETE FROM text_cours WHERE cours_id IN (
  SELECT id FROM cours WHERE session_id IN (
    SELECT id FROM sessions WHERE profil = 'ENFANT'));

DELETE FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil = 'ENFANT');

DELETE FROM sessions WHERE profil = 'ENFANT';

-- ═══ SESSION : Les Mots de Passe Magiques ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Les Mots de Passe Magiques', 'Apprends a creer des mots de passe forts pour proteger tes comptes comme un vrai gardien du numerique !', 'DEBUTANT', 'ENFANT', '🥉', '🔑', '#ff6b9d', 'MotDePasse', 120, 0);
SET @s = LAST_INSERT_ID();
-- Cours video : C est quoi un mot de passe ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('C est quoi un mot de passe ?', 'video', true, 40, 0, '5 min', 'Decouvre pourquoi les mots de passe existent et comment ils nous protegent chaque jour sur Internet.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/aEmXMmWkPeU', 'C est quoi un mot de passe ?', 'Dans cette video tu vas decouvrir pourquoi les mots de passe sont indispensables et comment ils protegent tes donnees.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('A quoi sert un mot de passe ?', 'MotDePasse', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A decorer l ecran de connexion', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A proteger nos informations personnelles des inconnus', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A rendre l ordinateur plus rapide', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A choisir la couleur du bureau', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Lequel est un compte qui a besoin d un mot de passe ?', 'MotDePasse', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une lampe connectee', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ton compte de jeu video en ligne', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La telecommande de la tele', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un livre papier', false, 3, @qq);
-- Cours texte : La recette du mot de passe fort
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('La recette du mot de passe fort', 'text', true, 40, 1, '6 min', 'Apprends les 4 ingredients secrets pour creer un mot de passe aussi solide qu un super-heros !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Les 4 ingredients d un bon mot de passe","detail":"Un bon mot de passe doit avoir : au moins 8 lettres (plus c est long mieux c est), des MAJUSCULES et des minuscules melangees, des chiffres comme 4 7 2, et des symboles comme ! @ # $. Ensemble ces ingredients creent un mot de passe impossible a deviner."},{"heading":"Ce qu il ne faut jamais utiliser","detail":"Certains mots de passe sont trop faciles : ton prenom ou ta date de naissance, les mots courants comme chat 1234 ou azerty, le nom de ton animal ou ton equipe preferee. Les pirates les connaissent tous et les essaient en premier !"},{"heading":"L astuce de la phrase secrete","detail":"Pense a une phrase que tu aimes, prends la premiere lettre de chaque mot et ajoutes des chiffres. Par exemple J aime manger des pizzas le vendredi devient J@mdplv7! — 12 caracteres impossible a deviner mais facile a retenir !"}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Lequel est le mot de passe le plus fort ?', 'MotDePasse', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('chat', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('1234', false, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('M@gi3Lune!47', true, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('lucas', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Combien de caracteres minimum doit avoir un bon mot de passe ?', 'MotDePasse', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('3 caracteres', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('5 caracteres', false, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('8 caracteres ou plus', true, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('2 caracteres seulement', false, 3, @qq);
-- Cours jeu : Jeu : Fort ou Faible ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Fort ou Faible ?', 'game', true, 40, 2, '5 min', 'Teste tes connaissances en trouvant les mots de passe forts parmi les exemples donnes !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-pwd', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Avec qui peut-on partager son mot de passe ?', 'MotDePasse', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Son meilleur ami', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ses parents si necessaire', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tout le monde c est plus pratique', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les inconnus sur Internet', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un gestionnaire de mots de passe c est :', 'MotDePasse', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un carnet papier pour noter ses mots de passe', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un outil securise qui memorise tous tes mots de passe', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video de securite', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une application pour inventer des noms', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Que ne doit-on jamais mettre dans un mot de passe ?', 'MotDePasse', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des chiffres', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Son prenom et sa date de naissance', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des symboles comme @ ou !', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des lettres majuscules', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi faut-il un mot de passe different par site ?', 'MotDePasse', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour s entrainer a en inventer', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Si un site est pirate les autres comptes restent proteges', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour satisfaire les exigences des sites web', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('C est une regle inventee par les informaticiens', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quelle methode aide a creer un MDP fort et memorable ?', 'MotDePasse', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser le nom de son animal', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La methode de la phrase secrete', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Taper des touches au hasard', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser sa date de naissance', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le double facteur 2FA c est quoi ?', 'MotDePasse', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Avoir deux mots de passe identiques', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Verifier son identite avec deux methodes differentes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer son MDP deux fois par jour', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Partager son MDP avec deux personnes de confiance', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L attaque qui essaie des millions de MDP s appelle ?', 'MotDePasse', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le phishing', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L attaque par force brute', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le ransomware', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le DDoS', false, 3, @qq);
-- ═══ SESSION : Internet : Sur ou Dangereux ? ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Internet : Sur ou Dangereux ?', 'Apprends a reconnaitre les sites surs, les pieges en ligne et les arnaques pour surfer tranquillement !', 'DEBUTANT', 'ENFANT', '🥉', '🌐', '#f59e0b', 'Navigation', 120, 1);
SET @s = LAST_INSERT_ID();
-- Cours video : Le cadenas vert : c est quoi ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Le cadenas vert : c est quoi ?', 'video', true, 40, 0, '4 min', 'Decouvre ce que signifie le petit cadenas dans la barre d adresse et comment reconnaitre un site securise.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/T4Df5_cojAs', 'Le cadenas vert : c est quoi ?', 'Apprends a reconnaitre les sites securises grace au cadenas et au HTTPS dans la barre d adresse.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le cadenas dans la barre adresse veut dire :', 'Navigation', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le site est interdit aux enfants', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connexion est chiffree et les donnees sont protegees', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le site est en panne', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L ordinateur est verrouille', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Que signifie HTTPS dans une adresse web ?', 'Navigation', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le site est tres populaire', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connexion est securisee et chiffree', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le site appartient a un hacker', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tu peux tout telecharger gratuitement', false, 3, @qq);
-- Cours texte : Reconnaitre les faux sites et les arnaques
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Reconnaitre les faux sites et les arnaques', 'text', true, 40, 1, '7 min', 'Les astuces pour ne pas se faire pieger par les pirates qui creent de faux sites pour voler tes informations.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Comment reperer un faux site web","detail":"Les pirates creent des sites qui ressemblent aux vrais mais avec des differences : une faute dans l adresse (gooogle.com au lieu de google.com), une extension bizarre comme .xyz ou .tk, l absence du cadenas. Regle d or : regarde toujours l adresse complete dans la barre de navigation."},{"heading":"Les arnaques les plus courantes","detail":"Tu as peut-etre deja vu : Tu as gagne un iPhone ! — c est toujours faux. URGENT ! Ton compte sera supprime dans 2h ! — c est du phishing pour te faire paniquer. Telecharge ce logiciel gratuit sur un site suspect — il contient souvent un virus."},{"heading":"Le phishing : l hamecon numerique","detail":"Le phishing est une technique ou des pirates envoient de faux emails en se faisant passer pour ta banque ou ton ecole. Ils veulent que tu cliques sur un lien et que tu entres ton mot de passe. Les vrais services ne demandent jamais ton mot de passe par email !"}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un site dit Tu as gagne un iPhone gratuit ! Tu dois :', 'Navigation', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Cliquer tout de suite pour ne pas rater le cadeau', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Fermer la page et en parler a un adulte', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donner ton adresse pour recevoir le cadeau', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Partager le lien avec tes amis', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le phishing c est :', 'Navigation', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu de peche en ligne', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une technique pour voler tes infos via de faux messages', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus gratuit recommande', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un reseau social pour enfants', false, 3, @qq);
-- Cours jeu : Jeu : Sur ou Danger ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Sur ou Danger ?', 'game', true, 40, 2, '5 min', 'Entraine-toi a reperer les situations dangereuses sur Internet et prendre les bonnes decisions !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-vf', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quelle adresse web est sure ?', 'Navigation', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('http://amaz0n-promo.tk', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('https://www.amazon.fr', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('amazon-livraison-gratuite.xyz', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('www.amaZon.fr.hacker.ru', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quelle information peut-on partager sans danger ?', 'Navigation', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Son adresse postale complete', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Sa couleur de jeu preferee', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Son numero de telephone', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le nom de son ecole', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('HTTPS garantit que :', 'Navigation', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le site est toujours legitime', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connexion entre toi et le site est chiffree', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le site est gratuit', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il n y a aucune publicite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un inconnu en ligne demande ton adresse. Tu :', 'Navigation', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La donnes si la personne semble sympa', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Refuses et en parles a un adulte de confiance', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donnes seulement ton numero de rue', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Demandes son adresse en echange', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quel indice montre qu un email est du phishing ?', 'Navigation', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L email est bien ecrit et sans fautes', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L email cree une urgence et demande de cliquer sur un lien', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L email vient d une adresse que tu connais', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L email contient une image de ton equipe favorite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Qu est-ce qu un pseudonyme ?', 'Navigation', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un vrai nom utilise en ligne', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un surnom pour proteger son identite reelle', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le nom de son avatar dans un jeu uniquement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un mot de passe secret', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un site suspect te demande d installer un logiciel. Tu :', 'Navigation', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Installes si le site semble joli', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Fermes le site et en parles a un adulte', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Acceptes si c est ecrit gratuit', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Demandes a un ami de l installer', false, 3, @qq);
-- ═══ SESSION : Les Virus et les Mechants ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Les Virus et les Mechants', 'Comprends comment fonctionnent les virus informatiques, les pirates, et comment se proteger efficacement.', 'DEBUTANT', 'ENFANT', '🥈', '🦠', '#ef4444', 'Virus', 130, 2);
SET @s = LAST_INSERT_ID();
-- Cours video : C est quoi un virus informatique ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('C est quoi un virus informatique ?', 'video', true, 45, 0, '5 min', 'Decouvre ce qu est un virus informatique, comment il entre dans un ordinateur et les degats qu il peut causer.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/n8mbzU0X2nQ', 'C est quoi un virus informatique ?', 'Comprends ce qu est un virus informatique, comment il se propage et comment s en proteger.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un virus informatique peut :', 'Virus', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accelerer l ordinateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Voler des donnees et abimer le systeme', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Aider a faire les devoirs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rendre l ecran plus colore', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Comment un virus entre-t-il le plus souvent dans un ordinateur ?', 'Virus', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Par la connexion electrique', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Via un email malveillant ou un telechargement suspect', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Par la webcam allumee', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Par les mises a jour Windows', false, 3, @qq);
-- Cours texte : Les types de logiciels malveillants
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les types de logiciels malveillants', 'text', true, 45, 1, '7 min', 'Il n y a pas qu un seul type de virus ! Decouvre les differents malwares et comment s en proteger.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Virus, trojans et ransomwares","detail":"Les malwares se presentent sous plusieurs formes. Le virus se copie lui-meme d un fichier a l autre comme une vraie maladie. Le cheval de Troie se deguise en programme utile mais est malveillant. Le ransomware est le plus dangereux : il bloque tous tes fichiers et demande de l argent — comme un kidnappeur numerique !"},{"heading":"Les chemins d entree des malwares","detail":"Les malwares entrent par : les pieces jointes d emails d inconnus (un fichier .exe ou .zip inattendu), les cles USB trouvees dans la rue (un pirate les laisse expres !), les logiciels pirates telecharges illegalement, et les liens suspects recus par SMS. Le maitre mot : si tu n attends pas quelque chose, ne l ouvre pas."},{"heading":"Comment se proteger des malwares","detail":"La protection passe par 4 actions simples : installer un antivirus sur l ordinateur et le garder a jour, faire les mises a jour du systeme regulierement (elles bouchent les trous de securite), ne jamais ouvrir les pieces jointes ou les liens suspects, et ne pas utiliser de cles USB inconnues. L antivirus surveille ton ordinateur comme un gardien qui ne dort jamais !"}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Tu trouves une cle USB par terre dans la rue. Tu :', 'Virus', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La branches tout de suite pour voir ce qu il y a dedans', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La donnes a un adulte sans jamais la brancher', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La gardes dans ta poche pour plus tard', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La branches sur l ordinateur de l ecole', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un ransomware c est :', 'Virus', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus tres puissant', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un virus qui bloque tes fichiers et demande de l argent', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video de cybersecurite', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un logiciel de protection gratuit', false, 3, @qq);
-- Cours jeu : Jeu : Detecte les Menaces !
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Detecte les Menaces !', 'game', true, 40, 2, '5 min', 'Entraine-toi a reperer les situations dangereuses avant que le virus n entre dans l ordinateur !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-threat', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('A quoi sert un antivirus ?', 'Virus', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A accelerer la connexion Internet', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A detecter et supprimer les logiciels malveillants', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A creer des mots de passe forts', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A bloquer les publicites en ligne', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi faut-il faire les mises a jour du systeme ?', 'Virus', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour changer la couleur de l interface', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour corriger les failles de securite que les pirates exploitent', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour supprimer des fichiers inutiles', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ca n est pas vraiment necessaire', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quel fichier est le plus dangereux recu par email d un inconnu ?', 'Virus', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un fichier .txt texte simple', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un fichier .exe programme executabledun inconnu', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un fichier .jpg photo', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un fichier .pdf d une source connue', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Qu est-ce qu un cheval de Troie en informatique ?', 'Virus', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video sur la mythologie grecque', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un programme malveillant cache dans un logiciel normal', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus tres puissant', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un site educatif sur l histoire', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi sauvegarder ses fichiers importants ?', 'Virus', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour liberer de la memoire', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour les recuperer si un virus les detruit ou les bloque', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Parce que les profs l exigent', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ce n est pas necessaire si on a un antivirus', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un spyware logiciel espion sert a :', 'Virus', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accelerer l ordinateur en arriere-plan', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Espionner silencieusement et voler tes informations', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des sauvegardes automatiques', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Proteger la vie privee des utilisateurs', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le meilleur moyen de se proteger des virus est :', 'Virus', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne jamais allumer l ordinateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Antivirus + mises a jour + prudence dans les telechargements', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser uniquement Internet Explorer', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer son mot de passe tous les jours', false, 3, @qq);
-- ═══ SESSION : Etre Gentil en Ligne ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Etre Gentil en Ligne', 'Apprends a te comporter de facon respectueuse et securisee sur les reseaux et dans les jeux en ligne.', 'DEBUTANT', 'ENFANT', '🥈', '💝', '#ec4899', 'Cyber-respect', 120, 3);
SET @s = LAST_INSERT_ID();
-- Cours video : Le cyberharcelement c est quoi ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Le cyberharcelement c est quoi ?', 'video', true, 40, 0, '5 min', 'Comprends ce qu est le cyberharcelement, comment le reconnaitre et que faire si ca t arrive.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/7Ox6f-YiLYQ', 'Le cyberharcelement c est quoi ?', 'Decouvre ce qu est le cyberharcelement et les bons reflexes pour le signaler et s en proteger.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Si quelqu un t embete regulierement en ligne tu dois :', 'Respect', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L insulter encore plus fort pour te defendre', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('En parler a un adulte de confiance et bloquer la personne', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Garder le secret pour ne pas inquieter tes parents', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer de prenom sur Internet', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le cyberharcelement c est quand :', 'Respect', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('On perd une partie dans un jeu en ligne', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Quelqu un est blesse ou menace en ligne de facon repetee', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('On recoit trop de messages de ses amis', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L Internet est trop lent', false, 3, @qq);
-- Cours texte : Les regles d or du numerique
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les regles d or du numerique', 'text', true, 40, 1, '6 min', 'Comment se comporter en ligne pour que tout le monde soit respecte et en securite.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"La regle d or : traite les autres comme tu voudrais etre traite","detail":"En ligne comme dans la vraie vie, les mots peuvent faire mal. Avant d envoyer un message, demande-toi : Est-ce que je dirais ca a cette personne en face d elle ? Si la reponse est non, ne l envoie pas. C est la regle des 3 secondes. Les messages negatifs peuvent etre copies et partages."},{"heading":"Tes droits en ligne","detail":"Tu as le droit a l image : personne ne peut publier ta photo sans ta permission. Tu peux demander a quelqu un de supprimer une photo de toi. Ces droits sont proteges par la loi, meme pour les enfants. En France le numero 3018 est le numero national gratuit contre le cyberharcelement."},{"heading":"Securite dans les jeux en ligne","detail":"Dans les jeux multijoueurs, reste vigilant. Ne partage jamais ton adresse ou ton ecole. Mefiete des inconnus qui offrent des cadeaux virtuels — c est souvent une manipulation. Si quelqu un te met mal a l aise quitte la partie et parles-en a un adulte immediatement."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Ton ami veut publier une photo de toi. Tu dois :', 'Respect', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accepter automatiquement c est ton ami', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Demander a voir la photo et donner ton accord avant', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lui envoyer d autres photos a la place', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ca n a aucune importance', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('En France quel numero pour le cyberharcelement ?', 'Respect', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le 15 SAMU', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le 3018 numero national contre le cyberharcelement', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le 112 urgences', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le 17 police', false, 3, @qq);
-- Cours jeu : Jeu : Detecte les Messages Suspects
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Detecte les Messages Suspects', 'game', true, 40, 2, '5 min', 'Repere les messages gentils et les messages mechants et prends les bonnes decisions !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-detective', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un site promet des V-Bucks Fortnite illimites gratuits. C est :', 'Respect', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une vraie offre officielle de Fortnite', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tres probablement une arnaque pour voler ton compte', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une offre reservee aux abonnes premium', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un bug du systeme a exploiter vite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Dans un jeu en ligne un inconnu sympa demande ton ecole. Tu :', 'Respect', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reponds si tu joues avec lui depuis longtemps', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne reponds pas et parles-en a un adulte si ca te derange', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donnes le nom de l ecole de ton ami a la place', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Demandes-lui son ecole en echange', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quelles infos ne faut-il jamais partager en ligne ?', 'Respect', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ta couleur preferee', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ton adresse ecole et numero de telephone', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ton film prefere', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le nom de ton equipe de sport favorite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Si un inconnu en ligne veut te rencontrer dans la vraie vie tu :', 'Respect', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Y vas si c est dans un endroit public', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Refuses et en parles immediatement a tes parents', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Y vas avec ton meilleur ami', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lui demandes une photo pour verifier', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le droit a l image c est :', 'Respect', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le droit de regarder toutes les images sur Internet', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le droit de controler l utilisation des photos et videos de toi', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le droit de prendre des photos de n importe qui', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le droit d utiliser les images des autres sans permission', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Si tu es TEMOIN de cyberharcelement que dois-tu faire ?', 'Respect', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Aimer et partager les messages pour que tout le monde voie', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne pas partager, soutenir la victime en prive et signaler le contenu', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ignorer ca ne te concerne pas', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rejoindre le groupe pour ne pas etre exclu', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La regle des 3 secondes avant d envoyer un message veut dire :', 'Respect', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attendre 3 secondes pour que le reseau soit plus rapide', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reflechir si on dirait ce message en face avant de l envoyer', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Relire son message 3 fois pour les fautes', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('N envoyer que 3 messages par jour', false, 3, @qq);
-- ═══ SESSION : Reseaux Sociaux et Vie Privee ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Reseaux Sociaux et Vie Privee', 'Maitrise les parametres de confidentialite, comprends l empreinte numerique et protege ta vie privee en ligne.', 'INTERMEDIAIRE', 'ENFANT', '🥉', '🛡️', '#8b5cf6', 'Confidentialite', 150, 0);
SET @s = LAST_INSERT_ID();
-- Cours video : Parametres de confidentialite mode d emploi
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Parametres de confidentialite mode d emploi', 'video', true, 50, 0, '6 min', 'Apprends a configurer la confidentialite de tes comptes sur les principaux reseaux sociaux.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/aO2JBvWF1_g', 'Parametres de confidentialite mode d emploi', 'Comprends comment configurer tes parametres de confidentialite pour proteger tes donnees en ligne.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Ton profil sur un reseau social devrait etre :', 'Confidentialite', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Public pour avoir plus de followers', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Prive pour controler qui voit tes publications', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Visible par tout Internet', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ca n a aucune importance', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L age minimum legal pour la plupart des reseaux sociaux est :', 'Confidentialite', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('10 ans', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('13 ans', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('18 ans', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il n y a pas d age minimum', false, 3, @qq);
-- Cours texte : Ton empreinte numerique
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Ton empreinte numerique', 'text', true, 50, 1, '7 min', 'Comprends ce qu est l empreinte numerique, pourquoi elle dure si longtemps et comment la gerer intelligemment.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Qu est-ce que l empreinte numerique ?","detail":"Chaque fois que tu utilises Internet tu laisses des traces invisibles qu on appelle ton empreinte numerique. Cela inclut les photos et videos que tu publies, les commentaires que tu ecris, les sites que tu visites, les jeux auxquels tu joues en ligne. Tout cela forme ton identite numerique qui te represente en ligne."},{"heading":"Le probleme : les traces durent tres longtemps","detail":"Ce que tu publies en ligne peut rester accessible des annees voire pour toujours. Meme si tu supprimes une photo quelqu un a peut-etre deja fait une capture d ecran. Dans 10 ans quand tu chercheras un travail les employeurs regardent souvent les reseaux sociaux. Ce que tu postes aujourd hui peut affecter ton futur !"},{"heading":"Le test des 10 ans : decide avant de publier","detail":"Avant de publier quoi que ce soit pose-toi cette question : Est-ce que j aurais honte que mes parents mon professeur ou mon futur employeur voient ca dans 10 ans ? Si la reponse est oui ne publie pas. Cette simple regle te protegers de beaucoup d erreurs regrettables."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Une fois une photo publiee sur Internet :', 'Confidentialite', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Elle disparait automatiquement apres 24h', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Elle peut rester accessible tres longtemps meme si tu la supprimes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Elle n est visible que par tes amis directs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Elle est totalement effacee si tu fermes ton compte', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Ton empreinte numerique inclut :', 'Confidentialite', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement les photos que tu publies', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Toutes les traces que tu laisses en ligne photos commentaires recherches jeux', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement les messages prives', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rien Internet ne garde pas de traces', false, 3, @qq);
-- Cours jeu : Jeu : Protege ton Profil
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Protege ton Profil', 'game', true, 50, 2, '6 min', 'Configure les bons parametres et prends les bonnes decisions pour proteger ton profil en ligne !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-strength', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Tu recois une demande d ami d un inconnu avec un profil peu renseigne. Tu :', 'Confidentialite', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Acceptes si la photo de profil est jolie', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Refuses et signales si le profil semble suspect', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Acceptes pour avoir plus d abonnes', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lui envoies ton numero pour mieux communiquer', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un inconnu en ligne veut te donner des items gratuits dans un jeu. C est probablement :', 'Confidentialite', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une vraie generosite sans arriere-pensee', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Potentiellement une manipulation pour creer un sentiment de dette', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un bug du jeu a exploiter', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un programme officiel du jeu pour fideliser', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Que signifie 2FA ou double authentification ?', 'Confidentialite', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Avoir deux comptes sur le meme reseau', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Verifier son identite avec deux methodes differentes ex MDP plus SMS', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un virus qui s installe en deux fois', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Partager son MDP avec un ami de confiance', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quel indice montre qu un profil est probablement faux ?', 'Confidentialite', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le profil a beaucoup d amis communs avec toi', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Peu de photos compte recent et te presse a se rencontrer', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le profil commente beaucoup de publications publiques', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La photo de profil est en noir et blanc', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Si quelqu un en ligne veut garder votre conversation secrete de tes parents tu dois :', 'Confidentialite', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accepter si tu lui fais confiance', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Voir ca comme un signal d alarme et en parler a tes parents', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Garder le secret si la personne est sympa', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('En parler uniquement a ton meilleur ami', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L empreinte numerique peut-elle affecter ton futur ?', 'Confidentialite', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Non Internet oublie tout apres quelques annees', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Oui les employeurs et universites regardent souvent les reseaux sociaux', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement si tu as plus de 18 ans', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Non les donnees personnelles sont supprimees a 18 ans', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Sur cybermalveillance.gouv.fr tu peux :', 'Confidentialite', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Jouer a des jeux de cybersecurite', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Signaler des cybermenaces et obtenir de l aide si tu es victime', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Telecharger des films gratuitement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Obtenir des mots de passe gratuits', false, 3, @qq);
-- ═══ SESSION : Le Chiffrement et les Codes Secrets ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Le Chiffrement et les Codes Secrets', 'Explore l histoire du chiffrement du code de Cesar aux algorithmes modernes qui securisent Internet.', 'INTERMEDIAIRE', 'ENFANT', '🥉', '🔒', '#f59e0b', 'Chiffrement', 150, 1);
SET @s = LAST_INSERT_ID();
-- Cours video : C est quoi le chiffrement ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('C est quoi le chiffrement ?', 'video', true, 50, 0, '5 min', 'Comprends comment le chiffrement transforme des donnees lisibles en code secret illisible sans la bonne cle.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/AQDCe585Lnc', 'C est quoi le chiffrement ?', 'Decouvre comment le chiffrement protege tes donnees et secures les communications sur Internet.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le chiffrement sert a :', 'Chiffrement', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accelerer les telechargements', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rendre les donnees illisibles sans la cle de dechiffrement', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Supprimer des fichiers de facon definitive', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des sauvegardes automatiques', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('HTTPS utilise le chiffrement pour :', 'Chiffrement', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rendre les sites plus rapides', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Proteger les donnees echangees entre toi et le serveur', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Bloquer les publicites', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Enregistrer ton historique de navigation', false, 3, @qq);
-- Cours texte : Du code de Cesar au chiffrement moderne
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Du code de Cesar au chiffrement moderne', 'text', true, 50, 1, '8 min', 'Voyage a travers l histoire du chiffrement de l Antiquite jusqu aux algorithmes qui protegent Internet aujourd hui.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Jules Cesar et son code secret il y a 2000 ans","detail":"Jules Cesar decalait chaque lettre de 3 positions dans l alphabet pour envoyer des messages secrets a ses soldats. Exemple avec decalage plus 3 : A devient D, B devient E, C devient F. Donc BONJOUR devient ERQMRXU. Pour dechiffrer il suffit de faire l inverse. C est simple mais facilement cassable de nos jours !"},{"heading":"Chiffrement symetrique et asymetrique","detail":"Le chiffrement symetrique utilise la meme cle pour chiffrer et dechiffrer comme Cesar. Pratique mais il faut partager la cle secrete avec l autre personne. Le chiffrement asymetrique utilise deux cles : une cle publique que tout le monde peut voir pour chiffrer, et une cle privee secrete pour dechiffrer. C est ce qu utilise HTTPS."},{"heading":"AES et RSA : les gardiens d Internet","detail":"AES (Advanced Encryption Standard) est un chiffrement symetrique ultra-securise utilise pour chiffrer les fichiers et bases de donnees. RSA est un chiffrement asymetrique base sur la difficulte a factoriser de tres grands nombres. Ces deux algorithmes protegent tes messages, tes achats en ligne et tes donnees bancaires chaque jour."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Avec le chiffre de Cesar plus 3 la lettre A devient :', 'Chiffrement', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('A', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('D', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Z', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('C', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Dans le chiffrement asymetrique la cle PUBLIQUE sert a :', 'Chiffrement', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Dechiffrer les messages recus', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer les messages envoyes a quelqu un', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des mots de passe forts', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Signer numeriquement des documents', false, 3, @qq);
-- Cours jeu : Jeu : Dechiffre le Code !
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Dechiffre le Code !', 'game', true, 50, 2, '7 min', 'Dechiffre les messages secrets avec le code de Cesar et deviens un expert en cryptographie !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-crypto', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi les sites stockent le hash du MDP plutot que le MDP lui-meme ?', 'Chiffrement', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour gagner de l espace disque', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour que meme si les donnees sont volees les MDP restent proteges', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Parce que les MDP sont trop longs a stocker', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour rendre la connexion plus rapide', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le port utilise par HTTPS par defaut est :', 'Chiffrement', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('80', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('443', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('22', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('8080', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Que signifie chiffrement de bout en bout ?', 'Chiffrement', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le message est chiffre seulement a mi-chemin', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seul l expediteur et le destinataire peuvent lire le message', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le message est visible par l operateur telephonique', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le chiffrement s arrete a la frontiere du pays', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Base64 c est :', 'Chiffrement', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un chiffrement tres securise recommande par l ANSSI', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un encodage facilement decodable pas un vrai chiffrement', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus gratuit', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un reseau social securise', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('SHA-256 produit une empreinte de :', 'Chiffrement', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Variable selon la longueur du texte', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('256 bits soit 64 caracteres hexadecimaux toujours identique', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('128 bits exactement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Toujours 10 caracteres', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('AES est un algorithme de :', 'Chiffrement', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Hachage asymetrique', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrement symetrique standard utilise mondialement', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Compression de fichiers', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Detection de virus', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Laquelle de ces proprietes est VRAIE pour une fonction de hachage ?', 'Chiffrement', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('On peut retrouver le texte original depuis son hash', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le meme texte donne toujours le meme hash', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le hash est toujours plus court que le texte original', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Deux textes differents peuvent avoir le meme hash sans probleme', false, 3, @qq);
-- ═══ SESSION : Detectif Anti-Arnaque ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Detectif Anti-Arnaque', 'Deviens expert pour reperer les arnaques en ligne : phishing avance, smishing, vishing et ingenierie sociale.', 'INTERMEDIAIRE', 'ENFANT', '🥈', '🕵️', '#ef4444', 'Phishing', 160, 2);
SET @s = LAST_INSERT_ID();
-- Cours video : Les techniques avancees d hameconnage
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les techniques avancees d hameconnage', 'video', true, 55, 0, '6 min', 'Phishing avance, spear phishing, vishing, smishing : decouvre toutes les variantes et comment les reperer.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/u9dBGWVwMMA', 'Les techniques avancees d hameconnage', 'Plonge dans les techniques de phishing avancees et apprends a reperer chaque type d attaque.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le spear phishing est different du phishing classique parce que :', 'Phishing', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il utilise une lance comme arme', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il est cible et personnalise avec des infos sur la victime', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il attaque seulement les smartphones', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il passe par les reseaux WiFi uniquement', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le smishing est du phishing via :', 'Phishing', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Email', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('SMS', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Appel telephonique', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reseau social', false, 3, @qq);
-- Cours texte : Les 5 signaux d alarme d une arnaque
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les 5 signaux d alarme d une arnaque', 'text', true, 55, 1, '7 min', 'Memorise les 5 indices qui trahissent toujours une arnaque quel que soit le canal utilise.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Signal 1 : L urgence artificielle","detail":"Les arnaques creent presque toujours une pression temporelle pour t empecher de reflechir : URGENT ! Ton compte sera ferme dans 2 heures ! ou Offre valable seulement 10 minutes ! Les vraies entreprises ne fonctionnent pas comme ca. Si tu te sens presse prends justement le temps de verifier avant d agir."},{"heading":"Signal 2 et 3 : Trop beau et Expediteur bizarre","detail":"Tu as gagne 1000 euros sans participer ! — si tu n as rien fait pour gagner quelque chose mefie-toi. Et regarde toujours l adresse de l expediteur en entier : support@g00gle-securite.tk n est PAS Google. Les arnaques utilisent des adresses avec des variations subtiles (0 a la place de o, support- au lieu de @)."},{"heading":"Signal 4 et 5 : Demande d infos sensibles et Liens suspects","detail":"Aucune vraie entreprise ne te demande ton mot de passe ton numero de carte bancaire ou ton code PIN par email ou SMS. Et avant de cliquer sur un lien survole-le avec ta souris sans cliquer : l adresse reelle apparait en bas du navigateur. Si elle ne correspond pas a l entreprise annoncee n y va pas !"}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L email vient de banque-alerte@securite-bancaire.tk. C est :', 'Phishing', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un email officiel de ta banque', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Probablement un email de phishing a ne pas ouvrir', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une offre promotionnelle interessante', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un email de ton ecole', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Ta banque peut-elle te demander ton code PIN par SMS ?', 'Phishing', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Oui c est une procedure normale de securite', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Non jamais c est toujours une arnaque', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Oui seulement si tu as oublie ton code', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Oui mais seulement par SMS securise', false, 3, @qq);
-- Cours jeu : Jeu : L Enquete du Detectif
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : L Enquete du Detectif', 'game', true, 50, 2, '7 min', 'Mene l enquete et trouve les arnaques parmi les messages : emails, SMS et liens suspects !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-detective', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Si tu as clique sur un lien suspect la premiere chose a faire est :', 'Phishing', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Continuer a naviguer pour voir ce qui se passe', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Prevenir un adulte et changer les mots de passe concernes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Eteindre l ordinateur et ne plus l utiliser', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Transferer le lien a tes amis pour les prevenir', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un manipulateur qui dit Je suis le directeur de l ecole utilise le levier de :', 'Phishing', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La sympathie', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L autorite', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La rarete', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La reciprocite', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le vishing est du phishing via :', 'Phishing', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Email', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Appel telephonique', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('SMS', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reseau social', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un ransomware c est :', 'Phishing', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus gratuit', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un virus qui chiffre tes fichiers et demande une rancon', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un navigateur Internet securise', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video de cybersecurite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La fraude au president BEC consiste a :', 'Phishing', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pirater le compte du president de la Republique', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Se faire passer pour un dirigeant pour demander un virement urgent', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Hacker le site de l Elysee', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Envoyer des emails en masse a des inconnus', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Si tu recois un SMS Colis bloque payez 1.99 ici tu dois :', 'Phishing', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Payer rapidement pour recuperer ton colis', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne pas cliquer supprimer le SMS et en parler a tes parents', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Repondre STOP pour te desabonner', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le transferer a tes parents pour qu ils paient', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L OSINT dans le contexte des arnaques c est :', 'Phishing', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un outil de protection contre les virus', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La collecte d infos publiques sur une victime pour mieux la cibler', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un service de signalement officiel', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un algorithme de chiffrement', false, 3, @qq);
-- ═══ SESSION : Reseaux WiFi VPN et Protection ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Reseaux WiFi VPN et Protection', 'Comprends les risques des WiFi publics, le fonctionnement d un VPN et les bases de la securite reseau.', 'INTERMEDIAIRE', 'ENFANT', '🥈', '🌿', '#10b981', 'Reseau', 150, 3);
SET @s = LAST_INSERT_ID();
-- Cours video : WiFi public : pourquoi c est risque ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('WiFi public : pourquoi c est risque ?', 'video', true, 50, 0, '5 min', 'Decouvre les attaques possibles sur les reseaux WiFi publics et comment les pirates peuvent intercepter tes donnees.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/aUSmh1MBYh0', 'WiFi public : pourquoi c est risque ?', 'Apprends pourquoi les reseaux WiFi publics sont dangereux et quelles precautions prendre.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Sur un WiFi public cafe hotel il vaut mieux eviter de :', 'Reseau', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Regarder des videos YouTube', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Faire des achats en ligne ou se connecter a sa banque', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Consulter la meteo', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lire des articles d actualite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L attaque Evil Twin sur WiFi consiste a :', 'Reseau', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Jumeler deux appareils Bluetooth', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer un faux point acces WiFi portant le meme nom que le vrai', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attaquer un reseau avec deux ordinateurs en meme temps', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Infecter un routeur avec un virus', false, 3, @qq);
-- Cours texte : Le VPN : ton tunnel secret sur Internet
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Le VPN : ton tunnel secret sur Internet', 'text', true, 50, 1, '7 min', 'Comprends comment un VPN fonctionne et pourquoi c est essentiel pour se proteger sur les reseaux non securises.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Comment fonctionne un VPN ?","detail":"Un VPN (Virtual Private Network) cree un tunnel chiffre entre ton appareil et un serveur VPN. Toutes tes donnees passent par ce tunnel et sont illisibles pour quiconque les intercepterait. C est comme envoyer une lettre dans une enveloppe blindee plutot qu une carte postale que tout le monde peut lire. Sur un WiFi public le VPN protege toutes tes donnees."},{"heading":"Ce que fait et ne fait pas un VPN","detail":"Un VPN chiffre ta connexion sur les reseaux non securises et cache ton adresse IP (l identifiant de ton appareil sur Internet). Mais un VPN ne te rend pas totalement anonyme, ne te protege pas des virus ou du phishing, et ne te permet pas de faire des choses illegales sans consequence. C est un outil de protection pas d invisibilite totale."},{"heading":"Adresse IP pare-feu et protocoles reseau","detail":"Ton adresse IP est comme l adresse de ta maison sur Internet : elle identifie ton appareil. Un pare-feu (firewall) est un gardien qui filtre le trafic reseau et laisse passer ce qui est autorise en bloquant le reste. Les protocoles reseau sont les langages que les ordinateurs utilisent pour se parler : TCP/IP pour la navigation, UDP pour les jeux, HTTPS pour les sites securises."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un VPN sert principalement a :', 'Reseau', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accelerer la connexion Internet', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer ta connexion et proteger tes donnees sur les reseaux non securises', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Bloquer toutes les publicites', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rendre ton ordinateur invulnerable aux virus', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un pare-feu firewall sert a :', 'Reseau', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chauffer la piece ou est l ordinateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Filtrer le trafic reseau et bloquer les connexions non autorisees', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Stocker les mots de passe de facon securisee', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ameliorer la qualite du signal WiFi', false, 3, @qq);
-- Cours jeu : Jeu : Construis ton Reseau Securise
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Construis ton Reseau Securise', 'game', true, 50, 2, '6 min', 'Installe les bonnes defenses pour proteger ton reseau contre les pirates !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-network', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pour securiser le WiFi a la maison il faut :', 'Reseau', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Laisser le mot de passe par defaut pour ne pas l oublier', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer le mot de passe admin et activer le chiffrement WPA2 ou WPA3', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Eteindre le routeur chaque nuit', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Partager son mot de passe WiFi avec les voisins pour etre sympa', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Qu est-ce qu une adresse IP ?', 'Reseau', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L adresse postale du fabricant de l ordinateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un identifiant unique qui localise ton appareil sur Internet', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le numero de serie de ta carte reseau', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ton nom d utilisateur sur les sites web', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le protocole WPA3 est utilise pour :', 'Reseau', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer les emails', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Securiser les connexions WiFi', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des mots de passe forts', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Bloquer les publicites en ligne', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Une attaque Man-in-the-Middle sur WiFi permet a un pirate de :', 'Reseau', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Eteindre l ordinateur de la victime a distance', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Intercepter et lire toutes les communications de la victime', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Voler le routeur WiFi physiquement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer le mot de passe WiFi de la victime', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quel signe montre que tu pourrais etre victime d une attaque MitM ?', 'Reseau', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connexion est plus rapide que d habitude', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le navigateur affiche une erreur de certificat SSL inattendue', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L ecran devient plus lumineux', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les publicites disparaissent du navigateur', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pour proteger les appareils connectes TV camera a la maison il faut :', 'Reseau', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les debrancher quand on ne les utilise pas', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Mettre a jour leur firmware et changer les mots de passe par defaut', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les connecter sur un reseau WiFi different du telephone', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ils sont securises par defaut aucune action n est necessaire', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('TCP/IP c est :', 'Reseau', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus pour les reseaux d entreprise', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La suite de protocoles fondamentaux qui permet la communication sur Internet', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un type de chiffrement asymetrique', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un mot de passe reseau par defaut', false, 3, @qq);
-- ═══ SESSION : Introduction au Hacking Ethique ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Introduction au Hacking Ethique', 'Decouvre le metier de hacker ethique, les phases d un pentest et l ethique qui guide ces professionnels.', 'EXPERT', 'ENFANT', '🥉', '🎯', '#059669', 'Pentest', 200, 0);
SET @s = LAST_INSERT_ID();
-- Cours video : Le hacker ethique : un super-heros du numerique
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Le hacker ethique : un super-heros du numerique', 'video', true, 65, 0, '7 min', 'Comprends la difference entre un hacker malveillant et un hacker ethique et decouvre ce passionnant metier.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/5oMl-GeEK60', 'Le hacker ethique : un super-heros du numerique', 'Decouvre le monde fascinant du hacking ethique et comment ces professionnels protegent nos systemes.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un hacker ethique pentesteur travaille pour :', 'Pentest', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Voler des donnees d entreprises', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Trouver des failles pour aider a securiser les systemes avec autorisation', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des virus pour gagner de l argent', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Espionner les concurrents d une entreprise', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La difference entre un White Hat et un Black Hat hacker :', 'Pentest', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La couleur de leur ecran de travail', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('White Hat agit legalement avec autorisation Black Hat est malveillant et illegal', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Leur niveau de competences techniques', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L entreprise pour laquelle ils travaillent', false, 3, @qq);
-- Cours texte : Les 5 phases d un test de penetration
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les 5 phases d un test de penetration', 'text', true, 65, 1, '8 min', 'Decouvre la methodologie structuree que suivent les hackers ethiques professionnels lors d un pentest.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Phase 1 Reconnaissance et Phase 2 Scanning","detail":"La reconnaissance consiste a collecter des informations publiques sur la cible sans interagir directement avec elle : recherches Google, LinkedIn, WHOIS, archives web. C est comme observer un batiment avant d y entrer. Le scanning est l etape suivante : scanner les ports ouverts avec des outils comme Nmap, identifier les services actifs et les versions des logiciels pour trouver les potentielles vulnerabilites."},{"heading":"Phase 3 Exploitation et Phase 4 Post-Exploitation","detail":"L exploitation consiste a tenter d utiliser les failles trouvees pour acceder au systeme uniquement dans le cadre de l autorisation donnee. Le pentesteur documente tout ce qu il trouve. La post-exploitation consiste a explorer jusqu ou va l acces obtenu : quelles donnees sont accessibles, peut-on acceder a d autres systemes et quel est l impact reel de la faille."},{"heading":"Phase 5 : Le Rapport la plus importante","detail":"Le rapport est la livraison principale du pentesteur a son client. Il doit contenir : une liste de toutes les vulnerabilites trouvees avec leur score de criticite CVSS, la preuve de concept comment la faille a ete exploitee, et des recommandations precises pour corriger chaque faille. Un bon rapport permet a l entreprise d ameliorer sa securite. Sans rapport le pentest ne sert a rien !"}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La PREMIERE chose a faire avant de commencer un pentest c est :', 'Pentest', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scanner immediatement tous les ports du reseau cible', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Obtenir une autorisation ecrite signee du proprietaire du systeme', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Installer des outils de hacking sur son ordinateur', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chercher les failles connues sur Google', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Dans un pentest la phase de reconnaissance consiste a :', 'Pentest', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lancer des attaques sur le systeme cible', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Collecter des informations publiques sur la cible sans l attaquer', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rediger le rapport final du pentest', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Corriger les failles decouvertes', false, 3, @qq);
-- Cours jeu : Jeu : Simulateur de Pentest
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Simulateur de Pentest', 'game', true, 70, 2, '8 min', 'Prends les bonnes decisions comme un vrai hacker ethique dans des scenarios realistes !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-pentest', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Tu trouves une faille dans le site web de ton ecole. Tu dois :', 'Pentest', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L exploiter pour voir toutes les notes des eleves', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La signaler au responsable informatique de l ecole (responsible disclosure)', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La vendre a un pirate sur Internet', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L ignorer pour ne pas avoir d ennuis', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un score CVSS de 9.8 indique que la vulnerabilite est :', 'Pentest', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Faible et peut attendre', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Critique et doit etre corrigee en urgence sous 24h', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Moderee a corriger dans le mois', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('9.8 n est pas un score valide', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Kali Linux est :', 'Pentest', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus gratuit', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un systeme d exploitation specialise pour les tests de securite', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un reseau social pour les hackers', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video de cybersecurite', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Une injection SQL consiste a :', 'Pentest', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Vacciner un ordinateur contre les virus', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Inserer du code SQL malveillant dans un formulaire pour attaquer la base de donnees', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un langage de programmation pour debutants', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une mise a jour de securite automatique', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Wireshark est un outil qui permet de :', 'Pentest', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des sites web securises', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Capturer et analyser le trafic reseau en temps reel', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Gerer les mots de passe de facon securisee', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scanner les virus sur un ordinateur', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le responsible disclosure divulgation responsable consiste a :', 'Pentest', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Publier une faille immediatement sur les reseaux sociaux', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Signaler une faille au proprietaire du systeme en prive pour qu il la corrige', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Vendre une faille au plus offrant', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ignorer les failles pour ne pas avoir d ennuis', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Nmap est un outil de :', 'Pentest', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrement de fichiers', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scan de ports reseau pour decouvrir les services actifs', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creation de mots de passe forts', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Gestion des emails professionnels', false, 3, @qq);
-- ═══ SESSION : Cryptographie et Securite des Donnees ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Cryptographie et Securite des Donnees', 'Plonge dans les algorithmes de chiffrement modernes, les fonctions de hachage et la cryptographie qui protege Internet.', 'EXPERT', 'ENFANT', '🥉', '🔐', '#7c3aed', 'Cryptographie', 200, 1);
SET @s = LAST_INSERT_ID();
-- Cours video : Les algorithmes de hachage avances
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les algorithmes de hachage avances', 'video', true, 65, 0, '7 min', 'Explore en profondeur les fonctions de hachage SHA-256, bcrypt et leur role dans la securite des systemes modernes.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/b4b8ktEV4Bg', 'Les algorithmes de hachage avances', 'Decouvre comment les fonctions de hachage protegent les mots de passe et garantissent l integrite des fichiers.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un hash MD5 produit toujours :', 'Cryptographie', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un resultat de longueur variable selon la taille du texte', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Exactement 32 caracteres hexadecimaux (128 bits)', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un resultat de 64 caracteres en base64', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Toujours moins de 10 caracteres', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi MD5 et SHA-1 ne sont plus recommandes pour la securite ?', 'Cryptographie', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ils sont trop lents pour les ordinateurs modernes', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des collisions ont ete trouvees : deux entrees differentes peuvent donner le meme hash', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ils produisent des hashs trop longs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ils ne sont pas compatibles avec les nouveaux systemes', false, 3, @qq);
-- Cours texte : Chiffrement asymetrique et signatures numeriques
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Chiffrement asymetrique et signatures numeriques', 'text', true, 65, 1, '9 min', 'Maitrise le chiffrement a cle publique/privee, RSA, les courbes elliptiques et les signatures numeriques.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"RSA : le chiffrement base sur les grands nombres premiers","detail":"RSA est le chiffrement asymetrique le plus utilise. Sa securite repose sur un probleme mathematique : multiplier deux grands nombres premiers est facile, mais factoriser leur produit est extremement difficile. Exemple : 17 multiplier par 19 egal 323 (facile). Mais trouver 17 et 19 a partir de 323 prend du temps. Avec des nombres de 2048 bits les meilleurs ordinateurs mettraient des millions d annees."},{"heading":"Les courbes elliptiques ECC : plus fort plus leger","detail":"L ECC (Elliptic Curve Cryptography) est une alternative moderne a RSA. Pour un niveau de securite equivalent ECC utilise des cles beaucoup plus courtes : une cle ECC de 256 bits est aussi securisee qu une cle RSA de 3072 bits. C est pour ca qu ECC est utilise sur les smartphones et les appareils IoT ou la puissance de calcul est limitee. Bitcoin et les cryptomonnaies utilisent ECC."},{"heading":"La signature numerique : authentifier et garantir l integrite","detail":"Une signature numerique permet de prouver deux choses : l authenticite (le message vient bien de qui l affirme) et l integrite (le message n a pas ete modifie). Fonctionnement : l expediteur calcule le hash du message et le chiffre avec sa cle privee. Le destinataire dechiffre la signature avec la cle publique de l expediteur et compare le hash. C est utilise pour les certificats SSL, les logiciels signes et les emails S/MIME."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pour chiffrer un message envoye a Alice tu utilises :', 'Cryptographie', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ta propre cle privee', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La cle publique d Alice', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ta propre cle publique', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La cle privee d Alice', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La signature numerique permet de verifier :', 'Cryptographie', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Que le message est chiffre avec AES-256', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L authenticite de l expediteur et l integrite du message', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Que le message n a pas ete lu pendant le trajet', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La date et l heure d envoi du message', false, 3, @qq);
-- Cours jeu : Jeu : Capture The Flag Crypto
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Capture The Flag Crypto', 'game', true, 70, 2, '8 min', 'Releve des defis de cryptographie et capture les flags : Base64, hashes, ports et plus encore !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-ctf', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quand tu visites un site HTTPS ton navigateur verifie :', 'Cryptographie', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La vitesse du serveur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Que le certificat est valide non expire et signe par une CA de confiance', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le nombre de visiteurs du site', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La langue du site', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le port utilise par HTTPS par defaut est :', 'Cryptographie', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('80', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('443', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('22', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('8080', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('SHA-256 produit une empreinte de :', 'Cryptographie', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Variable selon la longueur du texte', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('256 bits soit 64 caracteres hexadecimaux toujours identique', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('128 bits exactement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Toujours 10 caracteres', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L avantage principal de l ECC sur RSA est :', 'Cryptographie', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('ECC est plus ancien et donc plus eprouve', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('ECC offre le meme niveau de securite avec des cles beaucoup plus courtes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('ECC est plus facile a comprendre mathematiquement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('ECC ne necessite pas de cle privee', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('AES-256 est un algorithme de chiffrement :', 'Cryptographie', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Asymetrique base sur les grands nombres premiers', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Symetrique standard recommande mondialement par le NIST', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('De hachage utilise pour les mots de passe', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reseau pour securiser les connexions WiFi', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Let s Encrypt est :', 'Cryptographie', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un gestionnaire de mots de passe gratuit', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une autorite de certification qui delivre des certificats SSL gratuits', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un algorithme de chiffrement open source', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un protocole de securite reseau', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le Perfect Forward Secrecy PFS garantit que :', 'Cryptographie', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chaque utilisateur a un mot de passe parfait', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La compromission future d une cle privee ne compromet pas les sessions passees', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connexion ne peut jamais etre interrompue', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le chiffrement est impossible a casser a tout jamais', false, 3, @qq);
-- ═══ SESSION : Securite des Applications Web ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Securite des Applications Web', 'Explore les vulnerabilites OWASP Top 10, les attaques XSS et SQLi, et les techniques pour securiser les apps web.', 'EXPERT', 'ENFANT', '🥈', '🌐', '#0284c7', 'WebSecurity', 210, 2);
SET @s = LAST_INSERT_ID();
-- Cours video : OWASP Top 10 : les risques critiques du web
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('OWASP Top 10 : les risques critiques du web', 'video', true, 70, 0, '8 min', 'Decouvre le classement OWASP des 10 vulnerabilites les plus critiques et dangereuses des applications web modernes.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/rWHvp7rUka8', 'OWASP Top 10 : les risques critiques du web', 'Comprends les 10 vulnerabilites web les plus critiques et comment les corriger.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('OWASP Top 10 repertorie :', 'WebSecurity', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les 10 meilleurs langages de programmation', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les 10 risques de securite les plus critiques pour les applications web', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les 10 antivirus les plus populaires', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les 10 hackers les plus celebres', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('En 2021 quelle vulnerabilite est en tete de l OWASP Top 10 ?', 'WebSecurity', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le XSS Cross-Site Scripting', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le controle d acces defaillant Broken Access Control', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L injection SQL', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les mauvaises configurations de securite', false, 3, @qq);
-- Cours texte : XSS SQL Injection et CSRF en detail
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('XSS SQL Injection et CSRF en detail', 'text', true, 70, 1, '9 min', 'Comprends en profondeur les trois attaques web les plus courantes et les techniques pour s en proteger.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Injection SQL : manipuler la base de donnees","detail":"L injection SQL exploite les formulaires mal securises pour envoyer du code SQL malveillant. Exemple classique : dans un champ login un attaquant tape admin -- au lieu d un vrai nom. La requete devient SELECT * FROM users WHERE name=admin -- et le -- met en commentaire le reste en supprimant la verification du mot de passe. Protection : utiliser des requetes SQL preparees (parameterized queries) ou les ORM modernes."},{"heading":"XSS : injecter du JavaScript malveillant","detail":"Le XSS (Cross-Site Scripting) permet d injecter du JavaScript dans une page web vue par d autres utilisateurs. Exemple : dans la section commentaires d un forum non protege un attaquant poste un script qui envoie les cookies de chaque visiteur au pirate. Types : Stored XSS (stocke en base de donnees et affecte tous les visiteurs), Reflected XSS (dans l URL), DOM-based XSS. Protection : echapper toutes les donnees utilisateur avant de les afficher."},{"heading":"CSRF : forcer des actions a l insu de l utilisateur","detail":"Le CSRF (Cross-Site Request Forgery) force un utilisateur connecte a effectuer des actions sans le savoir. Exemple : tu es connecte a ta banque. Un pirate te fait cliquer sur un lien qui envoie secretement une requete a ta banque pour virer de l argent. La banque voit une requete valide de ton navigateur connecte. Protection : les tokens CSRF un code secret aleatoire inclus dans chaque formulaire que le serveur verifie. Sans ce token la requete est rejetee."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La meilleure protection contre l injection SQL est :', 'WebSecurity', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser un antivirus sur le serveur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser des requetes SQL preparees (parameterized queries)', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer le mot de passe de la base de donnees chaque semaine', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Desactiver tous les formulaires du site', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un XSS stocke Stored XSS est particulierement dangereux car :', 'WebSecurity', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il est stocke sur le disque dur de la victime', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le code malveillant est sauvegarde en BDD et affecte tous les visiteurs', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il peut supprimer le serveur web', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il est impossible a detecter par les antivirus', false, 3, @qq);
-- Cours jeu : Jeu : Pirate du Web ou Defenseur ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Pirate du Web ou Defenseur ?', 'game', true, 70, 2, '8 min', 'Prends les bonnes decisions en tant qu hacker ethique sur des applications web reelles !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-pentest', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le DAST Dynamic Application Security Testing consiste a :', 'WebSecurity', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analyser le code source sans executer l application', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tester l application en cours d execution comme le ferait un attaquant', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer automatiquement toutes les donnees', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Effectuer des sauvegardes dynamiques', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le header HTTP Content-Security-Policy protege principalement contre :', 'WebSecurity', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les attaques DDoS', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les attaques XSS en controlant quels scripts peuvent s executer', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les injections SQL', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les attaques par force brute sur les mots de passe', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un bug bounty program c est :', 'WebSecurity', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu ou on trouve des bugs dans des jeux video', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un programme ou les entreprises remunerent les chercheurs qui trouvent leurs failles', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un logiciel pour creer et gerer des bugs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un concours de programmation pour etudiants', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('HTTPS utilise quel protocole de securite pour chiffrer les donnees ?', 'WebSecurity', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('HTTP version 2', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('TLS Transport Layer Security', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('VPN encapsule', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('FTP securise', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le CSRF est protege par :', 'WebSecurity', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L encodage des donnees en base64', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des tokens CSRF uniques verifies a chaque requete de formulaire', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le hachage SHA-256 des mots de passe', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La mise a jour reguliere du navigateur', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le clickjacking consiste a :', 'WebSecurity', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Voler les clics de souris pour les vendre', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Superposer une iframe invisible sur un bouton pour tromper le clic de l utilisateur', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Automatiser des clics pour simuler du trafic', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Bloquer la souris d un ordinateur a distance', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le header HTTP HSTS Strict-Transport-Security force :', 'WebSecurity', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L utilisation d un mot de passe fort', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le navigateur a toujours utiliser HTTPS pour ce site', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le chiffrement des cookies', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L authentification a deux facteurs', false, 3, @qq);
-- ═══ SESSION : CTF et Defis de Cybersecurite ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('CTF et Defis de Cybersecurite', 'Plonge dans l univers des competitions Capture The Flag et entraine-toi sur des defis reels de cybersecurite.', 'EXPERT', 'ENFANT', '🥇', '🏆', '#f59e0b', 'CTF', 220, 3);
SET @s = LAST_INSERT_ID();
-- Cours video : Les competitions CTF c est quoi ?
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les competitions CTF c est quoi ?', 'video', true, 70, 0, '7 min', 'Decouvre l univers des competitions Capture The Flag, les categories de challenges et les plateformes pour s entrainer.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/8ev9ZX9J45A', 'Les competitions CTF c est quoi ?', 'Comprends ce que sont les competitions CTF et comment elles permettent d apprendre la cybersecurite de facon ludique.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('CTF signifie :', 'CTF', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Computer Task Force', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Capture The Flag', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Cybersecurity Testing Framework', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Critical Threat Firewall', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quelle plateforme CTF est recommandee pour les debutants ?', 'CTF', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('HackTheBox niveau avance uniquement', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('PicoCTF concu pour les etudiants et debutants gratuit', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('DEFCON CTF reserve aux professionnels', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les CTF sont uniquement pour les entreprises', false, 3, @qq);
-- Cours texte : Les categories de challenges CTF en detail
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les categories de challenges CTF en detail', 'text', true, 70, 1, '9 min', 'Maitrise les 6 grandes categories de challenges CTF et les outils utilises dans chacune.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Cryptographie et Forensics","detail":"Cryptographie : dechiffrer des messages codes (Cesar, Vigenere, RSA, XOR, Base64), analyser des algorithmes, trouver des failles mathematiques. Forensics (analyse forensique numerique) : analyser des fichiers suspects (images, PCAP, disques), retrouver des donnees cachees ou supprimees, analyser les metadonnees EXIF. Outils cles : Autopsy, ExifTool, Volatility (analyse memoire RAM)."},{"heading":"Web et Pwn (exploitation binaire)","detail":"Web : exploiter des vulnerabilites dans des applications web (SQLi, XSS, SSRF, deserialisation non securisee). Outils : Burp Suite (proxy d interception), SQLMap (automatisation SQLi), OWASP ZAP. Pwn ou Binary Exploitation : exploiter des vulnerabilites dans des programmes compiles (buffer overflow, format string). Outils : GDB (debogueur), pwntools (framework Python), Ghidra (decompilateur)."},{"heading":"Reverse Engineering et OSINT","detail":"Reverse Engineering : analyser un binaire souvent sans le code source pour comprendre son fonctionnement et trouver le flag cache. Outils : Ghidra (NSA open source), IDA Pro (professionnel), Binary Ninja. OSINT (Open Source Intelligence) : trouver des informations publiquement disponibles sur une cible. Competences : recherche Google avancee, WHOIS, Google Dorks comme site:exemple.fr filetype:pdf pour trouver des fichiers exposes."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('En CTF la categorie Forensics consiste a :', 'CTF', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer et deployer des applications web securisees', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analyser des fichiers et donnees pour trouver des indices et flags caches', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attaquer des sites web via XSS et SQLi', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Programmer en Python des scripts d exploitation', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Ghidra developpe par la NSA est un outil de :', 'CTF', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Gestion des mots de passe gouvernementaux', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Decompilation et reverse engineering de programmes binaires', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scan de ports reseau avance', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrement AES-256 des communications', false, 3, @qq);
-- Cours jeu : Jeu : Mini CTF Capte le Flag !
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Mini CTF Capte le Flag !', 'game', true, 80, 2, '10 min', 'Resous de vrais mini-challenges CTF : cryptographie, hashes, ports et stegano !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id)
VALUES ('game-ctf', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Decoder Q1RG en Base64 donne :', 'CTF', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('FLAG', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('CTF', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('HACK', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('CODE', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Shodan est un moteur de recherche qui reference :', 'CTF', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les sites web les plus populaires', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les appareils connectes a Internet cameras serveurs routeurs exposes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les mots de passe leakes', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les logiciels malveillants detectes', false, 3, @qq);
-- Quiz FINAL de la session
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Decoder Q1RG en Base64 donne :', 'CTF', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('FLAG', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('CTF', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('HACK', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('CODE', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un buffer overflow est une attaque qui exploite :', 'CTF', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus trop lent a reagir', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une erreur de code permettant d ecrire au-dela de la memoire allouee', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un mot de passe trop court', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une connexion Internet instable', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La certification OSCP est reconnue pour :', 'CTF', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La gestion des projets informatiques', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le pentest offensif c est la certification la plus respectee dans ce domaine', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La securite des reseaux sans fil uniquement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le developpement d antivirus professionnels', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un Google Dork site:exemple.fr filetype:pdf permet de :', 'CTF', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Telecharger tous les PDFs d un site sans autorisation', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Trouver tous les fichiers PDF indexes sur le domaine exemple.fr', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Bloquer l acces aux PDFs d un site', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Convertir des pages web en PDF automatiquement', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('SecNumacademie est :', 'CTF', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video educatif sur la cybersecurite', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le MOOC de cybersecurite gratuit propose par l ANSSI en France', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une certification professionnelle payante', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un outil de scan de vulnerabilites open source', false, 3, @qq);


-- ════════════════════════════════════════════════════════════════════════════
-- MISE A JOUR DES URLs VIDEO (appliquée automatiquement après insertion)
-- ════════════════════════════════════════════════════════════════════════════

-- DEBUTANT
UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/nm-pIBRHBRg'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='DEBUTANT' AND ordre=0) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/SuTTMKDE6DY'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='DEBUTANT' AND ordre=1) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/t-Du5KP9d90'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='DEBUTANT' AND ordre=2) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/sCrKxH4G27Q'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='DEBUTANT' AND ordre=3) AND type='video');

-- INTERMEDIAIRE
UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/nCedFjgWpMM'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='INTERMEDIAIRE' AND ordre=0) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/AQDCe585Lnc'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='INTERMEDIAIRE' AND ordre=1) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/u9dBGWVwMMA'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='INTERMEDIAIRE' AND ordre=2) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/aUSmh1MBYh0'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='INTERMEDIAIRE' AND ordre=3) AND type='video');

-- EXPERT
UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/fNzpcB7ODxQ'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='EXPERT' AND ordre=0) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/b4b8ktEV4Bg'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='EXPERT' AND ordre=1) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/rWHvp7rUka8'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='EXPERT' AND ordre=2) AND type='video');

UPDATE video_cours SET video_url = 'https://www.youtube.com/embed/8ev9ZX9J45A'
WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (
  SELECT id FROM sessions WHERE profil='ENFANT' AND niveau='EXPERT' AND ordre=3) AND type='video');

-- ════════════════════════════════════════════════════════════════════════════
SET FOREIGN_KEY_CHECKS = 1;

SELECT table_name, lignes FROM (
  SELECT 'sessions ENFANT' AS table_name, COUNT(*) AS lignes FROM sessions WHERE profil = 'ENFANT'
  UNION ALL SELECT 'cours', COUNT(*) FROM cours WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT')
  UNION ALL SELECT 'video_cours', COUNT(*) FROM video_cours WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT'))
  UNION ALL SELECT 'text_cours', COUNT(*) FROM text_cours WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT'))
  UNION ALL SELECT 'game_cours', COUNT(*) FROM game_cours WHERE cours_id IN (SELECT id FROM cours WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT'))
  UNION ALL SELECT 'quizzes', COUNT(*) FROM quizzes WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT')
  UNION ALL SELECT 'questions', COUNT(*) FROM questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT'))
  UNION ALL SELECT 'options', COUNT(*) FROM options WHERE question_id IN (SELECT id FROM questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT')))
) AS stats;
-- ════════════════════════════════════════════════════════════════════════════
-- RESULTAT ATTENDU :
-- sessions ENFANT  → 12
-- cours            → 36
-- video_cours      → 12  (1 par cours video)
-- text_cours       → 12  (1 par cours texte)
-- game_cours       → 12  (1 par cours jeu)
-- quizzes          → 60  (36 NORMAL + 12 FINAL)
-- questions        → 132 (72 de cours + 60 finales)
-- options          → 528 (4 par question)
-- ════════════════════════════════════════════════════════════════════════════