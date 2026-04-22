-- ════════════════════════════════════════════════════════════════════════════
-- SEED DATA ENFANT — ENRICHISSEMENT v2
-- 8 nouvelles sessions + cours supplementaires dans sessions existantes
-- DEBUTANT : 2 nouvelles sessions (ordre 4, 5)
-- INTERMEDIAIRE : 2 nouvelles sessions (ordre 4, 5)
-- EXPERT : 2 nouvelles sessions (ordre 4, 5)
-- ════════════════════════════════════════════════════════════════════════════

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ════════════════════════════════════════════════════════════════════════════
-- NOUVELLES SESSIONS DEBUTANT
-- ════════════════════════════════════════════════════════════════════════════

-- ═══ SESSION DEBUTANT 5 : Mon Telephone et moi ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Mon Telephone et moi', 'Apprends a utiliser ton smartphone de facon sure et intelligente : applications, donnees et vie privee sur mobile.', 'DEBUTANT', 'ENFANT', '🥈', '📱', '#06b6d4', 'ViePrivee', 120, 4);
SET @s = LAST_INSERT_ID();

-- Cours video
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les dangers des applications mobiles', 'video', true, 40, 0, '5 min', 'Decouvre pourquoi certaines applications peuvent etre dangereuses et comment choisir les bonnes.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/fjOHQMlKgpI', 'Les dangers des applications mobiles', 'Apprends a identifier les applications malveillantes et a proteger ton smartphone.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Avant d installer une application tu dois :', 'ViePrivee', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Installer immediatement si elle a une belle icone', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Verifier les avis les permissions demandees et l editeur', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La telecharger depuis n importe quel site', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donner ton mot de passe pour l activer', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Une application lampe de poche demande acces a tes contacts. C est :', 'ViePrivee', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Normal elle a besoin de tout pour fonctionner', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Suspect une lampe de poche n a pas besoin de tes contacts', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Obligatoire pour les applications gratuites', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une erreur technique sans importance', false, 3, @qq);

-- Cours texte
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Proteger son telephone comme un pro', 'text', true, 40, 1, '6 min', 'Les reglages essentiels pour securiser ton smartphone et proteger tes donnees personnelles.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Les 5 reglages de securite essentiels","detail":"Pour securiser ton telephone : active le code PIN ou la reconnaissance faciale (minimum 6 chiffres), active le chiffrement du telephone dans les parametres de securite, desactive le Bluetooth et le WiFi quand tu ne les utilises pas, active Trouver mon telephone pour le localiser si tu le perds, et fais les mises a jour du systeme regulierement."},{"heading":"Les permissions des applications","detail":"Chaque application demande des permissions pour acceder aux fonctions de ton telephone. Camera, micro, localisation, contacts : ces acces sont sensibles. Regle dor : donne uniquement les permissions necessaires au fonctionnement de l application. Une lampe de poche n a pas besoin de ta localisation. Un jeu n a pas besoin de ton micro. Verifie les permissions dans les parametres."},{"heading":"Le WiFi public et ton telephone","detail":"Sur un WiFi public cafe hotel aeroport tes donnees peuvent etre interceptees. Ne fais jamais de paiement sur un WiFi public. Desactive la connexion automatique aux reseaux connus. Utilise les donnees mobiles (4G/5G) pour les operations sensibles. Si tu dois utiliser un WiFi public active un VPN pour chiffrer ta connexion."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi activer Trouver mon telephone ?', 'ViePrivee', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour que tes parents sachent ou tu es tout le temps', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour localiser et effacer le telephone s il est vole', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour accelerer la batterie', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ce n est pas utile', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quand desactiver le Bluetooth ?', 'ViePrivee', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Jamais il faut le garder actif', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Quand tu ne l utilises pas pour eviter les connexions non autorisees', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement la nuit', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement en avion', false, 3, @qq);

-- Cours jeu
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Securise ton Smartphone !', 'game', true, 40, 2, '5 min', 'Configure les bons parametres pour proteger ton telephone contre les hackers !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id) VALUES ('game-pwd', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le meilleur code PIN pour un telephone est :', 'ViePrivee', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('1234 facile a retenir', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un code de 6 chiffres aleatoires que toi seul connais', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ta date de naissance', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('0000 pour ne pas l oublier', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Ou telecharger des applications en securite ?', 'ViePrivee', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Sur n importe quel site web gratuit', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement sur les stores officiels App Store ou Google Play', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Sur les sites de partage de fichiers', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Dans les emails recus', false, 3, @qq);

-- Quiz FINAL
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Qu est-ce que le smishing ?', 'ViePrivee', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu de smartphone populaire', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Du phishing par SMS pour voler tes informations', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une mise a jour de securite Android', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un type de virus pour PC uniquement', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Tu recois un SMS Colis bloque payez 2 euros. Tu dois :', 'ViePrivee', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Payer rapidement pour recuperer ton colis', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne pas cliquer supprimer le SMS et en parler a un adulte', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Repondre STOP', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Partager le lien avec tes amis', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Que faire si tu perds ton telephone ?', 'ViePrivee', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attendre que quelqu un le retrouve', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser Trouver mon telephone et changer tous tes mots de passe', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Acheter un nouveau telephone immediatement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne rien faire les donnees sont protegees', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le chiffrement du telephone protege :', 'ViePrivee', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement les photos', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Toutes les donnees stockees inaccessibles sans le code', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La batterie contre les surcharges', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connexion WiFi uniquement', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Partager sa localisation GPS en permanence c est :', 'ViePrivee', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pratique pour retrouver ses amis sans risque', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Risque car n importe qui peut savoir ou tu es', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Obligatoire pour utiliser certaines applications', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Sans danger si tu n as rien a cacher', false, 3, @qq);

-- ═══ SESSION DEBUTANT 6 : L Intelligence Artificielle et toi ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('L Intelligence Artificielle et toi', 'Comprends ce qu est l IA comment elle apprend et les bonnes pratiques pour l utiliser de facon responsable.', 'DEBUTANT', 'ENFANT', '🥈', '🤖', '#8b5cf6', 'ViePrivee', 120, 5);
SET @s = LAST_INSERT_ID();

-- Cours video
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('C est quoi l intelligence artificielle ?', 'video', true, 40, 0, '5 min', 'Decouvre comment fonctionne l IA comment elle apprend et dans quels outils tu la rencontres chaque jour.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/ad79nYk2keg', 'C est quoi l intelligence artificielle ?', 'Une introduction simple et ludique a l intelligence artificielle pour comprendre ses bases.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L IA apprend principalement en :', 'ViePrivee', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lisant des livres comme les humains', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analysant d enormes quantites de donnees et d exemples', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Regardant la television', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Observant les humains dans la rue', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Lequel de ces outils utilise l IA ?', 'ViePrivee', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une calculatrice simple', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les recommandations YouTube et Spotify', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un stylo bic', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une regle de geometrie', false, 3, @qq);

-- Cours texte
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('IA et vie privee : ce qu elle sait sur toi', 'text', true, 40, 1, '6 min', 'Comprends quelles donnees les IA collectent et comment proteger ta vie privee face a elles.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Les donnees que l IA collecte sur toi","detail":"Chaque fois que tu utilises des services avec IA tu fournis des donnees : ce que tu regardes sur YouTube nourrit son algorithme de recommandation, les photos que tu postes servent a entrainer la reconnaissance faciale, tes recherches Google alimentent les modeles publicitaires. Ces donnees permettent a l IA de mieux te connaitre que tu ne le penses. C est pour ca que les pubs semblent lire dans tes pensees !"},{"heading":"Les deepfakes et les fausses informations","detail":"L IA peut maintenant generer de fausses photos de personnes qui n existent pas, des videos truquees de vraies personnes disant des choses qu elles n ont jamais dites (deepfakes), et des textes convaincants qui sont faux. Regle importante : sur Internet ne crois pas tout ce que tu vois. Verifie les informations sur plusieurs sources officielles avant de les partager."},{"heading":"Utiliser l IA de facon responsable","detail":"L IA est un outil puissant mais il faut l utiliser avec prudence. Ne partage jamais d informations personnelles avec des chatbots IA (adresse, age, ecole). Verifie toujours les informations donnees par une IA car elle peut se tromper. N utilise pas l IA pour faire tes devoirs sans reflechir tu apprendras moins. Et rappelle-toi : une IA n est pas un ami, elle n a pas de sentiments."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un deepfake c est :', 'ViePrivee', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video populaire', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une video truquee generee par IA montrant quelqu un faire des choses fausses', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un type de virus informatique', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un reseau social secret', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Quand une IA te donne une information tu dois :', 'ViePrivee', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La croire immediatement car l IA ne se trompe jamais', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La verifier sur des sources officielles car l IA peut se tromper', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La partager sur les reseaux sociaux', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ignorer l IA et ne jamais l utiliser', false, 3, @qq);

-- Cours jeu
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Vrai ou Deepfake ?', 'game', true, 40, 2, '5 min', 'Entraine-toi a reperer les contenus generes par IA parmi les vrais !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id) VALUES ('game-vf', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Tu vois une video virale d une celebrite disant quelque chose de choquant. Tu dois :', 'ViePrivee', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La partager immediatement', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Verifier sur des sources officielles avant de la partager', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La croire c est une video donc c est vrai', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La commenter pour avoir des likes', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un chatbot IA te demande ton adresse pour mieux t aider. Tu dois :', 'ViePrivee', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donner ton adresse c est pour t aider', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Refuser de donner des infos personnelles a une IA', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donner l adresse de l ecole', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Donner un faux nom et ta vraie adresse', false, 3, @qq);

-- Quiz FINAL
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L IA peut etre utilisee par des pirates pour :', 'ViePrivee', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement faire de la musique et des images', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer de faux profils convaincants et automatiser les arnaques', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reparer les ordinateurs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rien l IA est toujours positive', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi les pubs semblent connaitre tes gouts ?', 'ViePrivee', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('C est de la magie', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L IA analyse ton historique de navigation et tes interactions', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les pubs sont aleatoires', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tes amis partagent tes donnees avec les annonceurs', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un contenu genere par IA peut etre reconnu par :', 'ViePrivee', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Son odeur particuliere', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des details bizarres mains deformees arriere-plan incoherent', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Sa couleur toujours bleue', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il est impossible de les distinguer', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Utiliser l IA pour faire ses devoirs a la place c est :', 'ViePrivee', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tres bien tu travailles intelligemment', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Problematique car tu n apprends pas et c est souvent considere comme de la triche', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Autorise si tu corriges ensuite', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Identique a utiliser une calculatrice', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La reconnaissance faciale dans les espaces publics peut :', 'ViePrivee', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement identifier les criminels dangereux', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Surveiller et pister des personnes sans leur consentement posant des questions de liberte', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Etre utilisee uniquement avec l accord de tout le monde', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('N avoir aucun impact sur la vie privee', false, 3, @qq);

-- ════════════════════════════════════════════════════════════════════════════
-- NOUVELLES SESSIONS INTERMEDIAIRE
-- ════════════════════════════════════════════════════════════════════════════

-- ═══ SESSION INTERMEDIAIRE 5 : Droit Numerique et RGPD ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Droit Numerique et RGPD', 'Decouvre tes droits numeriques le RGPD la protection des donnees et comment les faire respecter.', 'INTERMEDIAIRE', 'ENFANT', '🥈', '⚖️', '#dc2626', 'Confidentialite', 155, 4);
SET @s = LAST_INSERT_ID();

-- Cours video
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Le RGPD : tes droits sur tes donnees', 'video', true, 52, 0, '6 min', 'Decouvre ce qu est le RGPD et quels droits il te donne sur tes donnees personnelles.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/fjOHQMlKgpI', 'Le RGPD : tes droits sur tes donnees', 'Comprends le Reglement General sur la Protection des Donnees et comment il te protege.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le RGPD est un reglement qui protege :', 'Confidentialite', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les entreprises contre les hackers', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les donnees personnelles des citoyens europeens', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les droits d auteur sur Internet', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les achats en ligne uniquement', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Une donnee personnelle c est :', 'Confidentialite', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement ton numero de carte bancaire', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Toute information qui permet de t identifier nom email photo', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement ton adresse postale', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les donnees que tu partages volontairement uniquement', false, 3, @qq);

-- Cours texte
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Tes 6 droits numeriques fondamentaux', 'text', true, 52, 1, '7 min', 'Connais et comprends tes 6 droits fondamentaux sur tes donnees personnelles garantis par le RGPD.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Droits d acces rectification et effacement","detail":"Le droit d acces te permet de demander a une entreprise quelles donnees elle possede sur toi. Le droit de rectification te permet de corriger des donnees incorrectes. Le droit a l oubli (effacement) te permet de demander la suppression de tes donnees. Exemple concret : tu peux ecrire a Instagram pour savoir ce qu ils savent de toi et demander la suppression de ton compte et toutes tes donnees."},{"heading":"Droits a la portabilite de limitation et d opposition","detail":"La portabilite te permet de recuperer tes donnees dans un format standard pour les transferer ailleurs. La limitation permet de bloquer temporairement l utilisation de tes donnees. L opposition te permet de refuser que tes donnees soient utilisees pour la publicite ciblee. Ces droits s appliquent a toutes les entreprises qui collectent tes donnees en Europe meme si elles sont basees aux USA."},{"heading":"La CNIL : ton gardien en France","detail":"La CNIL (Commission Nationale de l Informatique et des Libertes) est l autorite francaise chargee de faire respecter le RGPD. Si une entreprise ne respecte pas tes droits tu peux faire une plainte sur cnil.fr. La CNIL a le pouvoir de sanctionner les entreprises : Google a ete condamne a 150 millions d euros d amende pour non-respect du RGPD. En cas de violation de donnees l entreprise doit te prevenir sous 72 heures."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le droit a l oubli te permet de :', 'Confidentialite', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Effacer ton historique de navigateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Demander a une entreprise de supprimer toutes tes donnees', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Oublier ton mot de passe legalement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Effacer tes messages prives automatiquement', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La CNIL est :', 'Confidentialite', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une application de cybersecurite gratuite', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L autorite francaise qui protege tes donnees personnelles', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un reseau social pour adultes', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus recommande par l Etat', false, 3, @qq);

-- Cours jeu
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Defend tes Droits Numeriques !', 'game', true, 51, 2, '6 min', 'Mets en pratique tes connaissances sur le RGPD et defends tes droits numeriques !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id) VALUES ('game-strength', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un site refuse de supprimer tes donnees apres ta demande. Tu peux :', 'Confidentialite', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ne rien faire c est normal', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Porter plainte aupres de la CNIL sur cnil.fr', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pirater le site pour supprimer tes donnees toi-meme', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attendre que la loi change', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un cookie de tracking sert a :', 'Confidentialite', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Ameliorer la securite de ton navigateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Suivre tes habitudes de navigation pour te cibler avec des pubs', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Stocker ton mot de passe en securite', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Accelerer le chargement des pages', false, 3, @qq);

-- Quiz FINAL
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le consentement RGPD doit etre :', 'Confidentialite', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Automatiquement accorde si tu utilises un service gratuit', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Libre specifique eclaire et univoque', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Obligatoire seulement pour les adultes', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Valable a vie une fois donne', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le Privacy by Design signifie :', 'Confidentialite', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des applications avec un beau design prive', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Integrer la protection des donnees des la conception du produit', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un mode prive du navigateur', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un label de qualite pour les applications', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('En cas de fuite de donnees une entreprise doit te prevenir en :', 'Confidentialite', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('1 an', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('72 heures maximum', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('1 mois', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Elle n est pas obligee de te prevenir', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le droit a la portabilite te permet de :', 'Confidentialite', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser Internet partout dans le monde', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Recuperer tes donnees pour les transferer vers un autre service', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Porter ton telephone partout sans restriction', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Acceder aux donnees des autres utilisateurs', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L amende maximale prevue par le RGPD est de :', 'Confidentialite', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('1000 euros', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('20 millions d euros ou 4 pourcent du chiffre d affaires mondial', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('100 000 euros', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('1 milliard d euros', false, 3, @qq);

-- ═══ SESSION INTERMEDIAIRE 6 : Securite des Objets Connectes IoT ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Securite des Objets Connectes IoT', 'Decouvre les risques des objets connectes a la maison et comment les securiser efficacement.', 'INTERMEDIAIRE', 'ENFANT', '🥇', '🏠', '#0891b2', 'Reseau', 155, 5);
SET @s = LAST_INSERT_ID();

-- Cours video
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les objets connectes et leurs risques', 'video', true, 52, 0, '6 min', 'Decouvre comment les objets connectes peuvent etre pirater et pourquoi ils sont souvent mal securises.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/1EEzmbR_9ZI', 'Les objets connectes et leurs risques', 'Comprends les vulnerabilites des appareils IoT et comment les pirater peut compromettre ton foyer.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('IoT signifie :', 'Reseau', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Internet of Technology', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Internet of Things (Internet des Objets)', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Intelligence of Technology', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Interconnected Online Tools', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Lequel de ces objets peut etre pirate si mal securise ?', 'Reseau', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une tasse de cafe ordinaire', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une camera de surveillance connectee a Internet', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un livre papier', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un verement classique', false, 3, @qq);

-- Cours texte
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Securiser sa maison connectee', 'text', true, 52, 1, '7 min', 'Les bonnes pratiques pour securiser tous les objets connectes de ta maison et proteger ta vie privee.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Les risques des objets connectes","detail":"Un objet connecte mal securise est une porte d entree pour les pirates. En 2016 le botnet Mirai a pirate 600 000 cameras et routeurs avec des mots de passe par defaut pour lancer une attaque massive. Des cameras de maison ont ete piratees et les images se retrouvaient sur des sites publics. Un aspirateur robot connecte peut cartographier ton appartement et envoyer ces donnees a l exterieur."},{"heading":"Les 5 regles pour securiser tes objets connectes","detail":"Regle 1 : Change immediatement le mot de passe par defaut admin/admin est utilise par des millions d appareils. Regle 2 : Mets a jour le firmware (logiciel interne) regulierement. Regle 3 : Cree un reseau WiFi separe pour les objets connectes (reseau invite). Regle 4 : Desactive les fonctions que tu n utilises pas (acces a distance par exemple). Regle 5 : Achete uniquement des marques serieuses qui publient des mises a jour de securite."},{"heading":"Les botnets et l attaque DDoS","detail":"Quand des milliers d objets connectes sont pirates ils forment un botnet (reseau de robots). Ce botnet peut etre utilise pour une attaque DDoS (Distributed Denial of Service) : envoyer des millions de requetes a un serveur pour le saturer et le rendre inaccessible. C est comme si 100 000 personnes appelaient en meme temps le meme numero de telephone : la ligne est saturee. Ces attaques peuvent mettre hors ligne des sites entiers comme Amazon ou Twitter."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi changer le mot de passe par defaut d un routeur ?', 'Reseau', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour aller plus vite sur Internet', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Car les hackers connaissent les mots de passe par defaut de tous les modeles', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('C est une obligation legale', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour que le WiFi soit plus stable', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un reseau WiFi separe pour les objets connectes protege :', 'Reseau', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement la vitesse de connexion', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Si un objet est pirate il n accede pas a tes autres appareils', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Contre les pannes de courant', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Rien c est inutile', false, 3, @qq);

-- Cours jeu
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Securise ta Maison Connectee', 'game', true, 51, 2, '6 min', 'Identifie les objets vulnerables et prends les bonnes decisions pour securiser chaque appareil !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id) VALUES ('game-network', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Une attaque DDoS consiste a :', 'Reseau', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Voler des donnees d une base de donnees', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Saturer un serveur de requetes pour le rendre inaccessible', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Dechiffrer des mots de passe', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Envoyer des spams par email', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un botnet est un reseau de :', 'Reseau', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Robots physiques pirates', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Appareils infectes controles a distance par un pirate', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Serveurs de jeux en ligne', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Antivirus coordonnes', false, 3, @qq);

-- Quiz FINAL
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le firmware d un objet connecte c est :', 'Reseau', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le materiau dont il est fait', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le logiciel interne qui fait fonctionner l appareil', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La garantie du fabricant', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le manuel d utilisation numerique', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Shodan est dangereux car il reference :', 'Reseau', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les sites web pirates', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Des milliers d objets connectes mal securises accessibles publiquement', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les mots de passe faibles', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les virus informatiques en circulation', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le protocole MQTT est utilise principalement pour :', 'Reseau', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les emails professionnels', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La communication entre objets connectes IoT', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le chiffrement des fichiers', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La navigation web securisee', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pour proteger ta camera connectee a la maison tu dois d abord :', 'Reseau', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('L allumer et verifier qu elle filme bien', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Changer le mot de passe par defaut et mettre a jour le firmware', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La connecter sur le meme reseau que ton telephone', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Desactiver le pare-feu pour qu elle fonctionne', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un aspirateur robot connecte peut representer un risque car :', 'Reseau', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il peut tomber dans les escaliers', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il cartographie ton appartement et peut envoyer ces donnees a l exterieur', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il consomme trop d electricite', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Il peut griller avec les mises a jour', false, 3, @qq);

-- ════════════════════════════════════════════════════════════════════════════
-- NOUVELLES SESSIONS EXPERT
-- ════════════════════════════════════════════════════════════════════════════

-- ═══ SESSION EXPERT 5 : Ingenierie Sociale Avancee ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Ingenierie Sociale Avancee', 'Maitrise les techniques avancees de manipulation psychologique utilisees par les pirates et comment s en defendre.', 'EXPERT', 'ENFANT', '🥈', '🎭', '#7c3aed', 'SocialEngineering', 210, 4);
SET @s = LAST_INSERT_ID();

-- Cours video
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Psychologie de la manipulation en ligne', 'video', true, 68, 0, '7 min', 'Comprends les biais cognitifs et les techniques psychologiques exploites par les pirates pour manipuler leurs victimes.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/lc7scxvKQOo', 'Psychologie de la manipulation en ligne', 'Decouvre comment les pirates exploitent la psychologie humaine pour contourner les defenses techniques.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le biais de l autorite en ingenierie sociale consiste a :', 'SocialEngineering', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Hacker les comptes d autorites officielles', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Se faire passer pour une figure d autorite pour forcer l obeissance', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attaquer les serveurs gouvernementaux', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Utiliser des logiciels autorises pour pirater', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La technique du pretexting consiste a :', 'SocialEngineering', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Envoyer des SMS de phishing', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Inventer un scenario credible pour obtenir des informations', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pirater un reseau WiFi par force brute', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Intercepter des communications chiffrees', false, 3, @qq);

-- Cours texte
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Les 7 principes de Cialdini dans le hacking social', 'text', true, 68, 1, '9 min', 'Analyse les 7 principes d influence de Cialdini et comment les pirates les utilisent contre leurs victimes.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"Reciprocite autorite et preuve sociale","detail":"Reciprocite : si quelqu un te rend service tu te sens oblige de lui rendre la pareille. Les pirates offrent de l aide gratuite avant de demander quelque chose. Autorite : nous obeissons aux figures d autorite. Un pirate se faisant passer pour l IT de l entreprise peut facilement obtenir un mot de passe. Preuve sociale : nous faisons ce que les autres font. Faux avis faux likes et faux temoignages exploitent ce biais pour nous faire cliquer."},{"heading":"Rarete urgence et sympathie","detail":"Rarete : les humains veulent ce qui est rare. Offre limitee derniere chance ! nous pousse a agir sans reflechir. Urgence : la pression temporelle court-circuite notre reflexion critique. Votre compte sera desactive dans 2 heures ! Sympathie : nous accedons plus facilement aux demandes de personnes que nous apprecions. Les pirates creent de faux profils attrayants pour gagner notre confiance avant d attaquer."},{"heading":"Se defendre contre l ingenierie sociale","detail":"La meilleure defense est la verification systematique. Si quelqu un te demande des informations sensibles meme en se pretendant collegue ou autorite verifie son identite par un autre canal. Appelle directement l entreprise sur le numero officiel. Prends le temps de reflechir : l urgence artificielle est un signal d alarme. Et rappelle-toi : les vraies organisations ne demandent jamais de mot de passe par email ou par telephone."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L urgence artificielle dans une arnaque sert a :', 'SocialEngineering', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('T aider a prendre de meilleures decisions', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Empecher ta reflexion critique et te forcer a agir sans verifier', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Indiquer que l offre est vraiment interessante', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Montrer que l entreprise est serieuse', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un collegue inconnu te demande ton badge pour rentrer. La bonne reaction est :', 'SocialEngineering', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Lui donner il a l air sympa', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Refuser et lui demander de s identifier aupres de la securite', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le laisser entrer il connait les locaux', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Appeler ton responsable pour lui demander permission', false, 3, @qq);

-- Cours jeu
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Simulateur d Ingenierie Sociale', 'game', true, 74, 2, '8 min', 'Identifie les techniques de manipulation dans des scenarios realistes et prends les bonnes decisions !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id) VALUES ('game-detective', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le tailgating en securite physique c est :', 'SocialEngineering', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Suivre quelqu un sur les reseaux sociaux', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Entrer dans un batiment securise en suivant quelqu un qui a acces', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Espionner les emails d un employe', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Installer un keylogger sur un ordinateur', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le shoulder surfing consiste a :', 'SocialEngineering', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Faire du surf sur ordinateur', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Regarder par-dessus l epaule de quelqu un pour voir ses informations', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pirater un compte depuis un surfeur de plage', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Surveiller le trafic reseau sans fil', false, 3, @qq);

-- Quiz FINAL
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le watering hole attack consiste a :', 'SocialEngineering', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Empoisonner les reseaux d eau potable', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Compromettre un site web frequente par la cible pour l infecter', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Attaquer les serveurs d une entreprise par DDoS', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Surveiller les communications sur un reseau WiFi public', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un test de phishing interne en entreprise sert a :', 'SocialEngineering', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pirater les comptes des employes pour tester leur securite', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Evaluer et former les employes a reconnaitre les vrais emails de phishing', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Envoyer des spams pour tester le filtre', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Bloquer tous les emails externes', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le dumpster diving en ingenierie sociale c est :', 'SocialEngineering', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un jeu video de simulation', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Fouiller les poubelles d une entreprise pour trouver des informations sensibles', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Plonger dans un datacenter pour voler des serveurs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Recuperer des anciennes versions de logiciels', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Le principe de reciprocite de Cialdini est exploite quand un pirate :', 'SocialEngineering', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Te menace si tu ne cooperes pas', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('T offre d abord de l aide gratuite pour te mettre dans l obligation de rendre service', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Se fait passer pour une autorite officielle', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Cree un faux sentiment d urgence', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La meilleure defense contre l ingenierie sociale est :', 'SocialEngineering', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un antivirus tres puissant', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La formation et la sensibilisation des utilisateurs aux techniques de manipulation', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Un pare-feu de nouvelle generation', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le chiffrement de toutes les communications', false, 3, @qq);

-- ═══ SESSION EXPERT 6 : Forensics Numerique ═══
INSERT INTO sessions (title, description, niveau, profil, badge, emoji, accent_color, tag, xp, ordre)
VALUES ('Forensics Numerique', 'Decouvre l analyse forensique : comment les enqueteurs numeriques analysent les preuves et retracent les attaques.', 'EXPERT', 'ENFANT', '🥇', '🔬', '#0369a1', 'CTF', 220, 5);
SET @s = LAST_INSERT_ID();

-- Cours video
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Introduction a la forensics numerique', 'video', true, 72, 0, '8 min', 'Decouvre comment les enqueteurs numeriques analysent les preuves digitales pour resoudre des crimes informatiques.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO video_cours (video_url, video_titre, video_desc, cours_id)
VALUES ('https://www.youtube.com/embed/BV3OBD1IPMU', 'Introduction a la forensics numerique', 'Explore le monde fascinant de la forensics numerique et les outils utilises par les enqueteurs.', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La forensics numerique consiste a :', 'CTF', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Reparer des ordinateurs en panne', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Collecter analyser et preserver des preuves numeriques pour des enquetes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des virus pour les etudier', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tester la securite des applications web', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La premiere etape d une analyse forensique est :', 'CTF', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analyser immediatement toutes les donnees', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Preserver les preuves en faisant une copie exacte sans modifier l original', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Contacter les medias pour signaler l incident', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Supprimer les fichiers suspects immediatement', false, 3, @qq);

-- Cours texte
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Methodes et outils de l analyse forensique', 'text', true, 72, 1, '10 min', 'Explore les methodes professionnelles et les outils utilises par les experts en forensics numerique.', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO text_cours (content, cours_id)
VALUES ('[{"heading":"La chaine de custody : preserver les preuves","detail":"En forensics la chaine de custody (chaine de possession) garantit que les preuves numeriques n ont pas ete alterees depuis leur collecte jusqu au tribunal. Chaque action sur les preuves doit etre documentee : qui a touche l appareil, quand, pourquoi. On travaille toujours sur une copie exacte bit par bit de l original (image forensique) jamais sur l original. L outil dd sous Linux ou FTK Imager sous Windows permet de creer ces copies parfaites."},{"heading":"Analyse de la memoire RAM et des logs","detail":"La memoire RAM est volatile : elle s efface a l extinction. L analyser rapidement peut reveler des processus malveillants en cours des connexions actives et des cles de chiffrement. Volatility est l outil de reference. Les logs systeme (journaux d evenements Windows ou /var/log sous Linux) enregistrent toutes les actions : connexions tentatives de connexion modifications de fichiers. Analyser les logs permet souvent de reconstituer precisement une attaque."},{"heading":"Stegonographie : messages caches dans les images","detail":"La steganographie consiste a cacher des informations dans des fichiers apparemment innocents. Une image JPEG peut contenir un message secret dans ses bits de poids faible sans que l image semble differente a l oeil nu. Les enqueteurs forensiques utilisent des outils comme Steghide ou Zsteg pour detecter et extraire les donnees cachees. En CTF les challenges de steganographie sont tres populaires. Les metadonnees EXIF d une image peuvent aussi reveler des informations cachees : localisation GPS heure modele d appareil."}]', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Pourquoi travailler sur une copie en forensics ?', 'CTF', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour aller plus vite dans l analyse', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Pour preserver les preuves originales sans les alterer', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Parce que l original est trop volumineux', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('C est une pratique optionnelle', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('La steganographie consiste a :', 'CTF', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer des messages avec AES', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Cacher des informations dans des fichiers apparemment innocents', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scanner des ports reseau', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Recuperer des donnees supprimees', false, 3, @qq);

-- Cours jeu
INSERT INTO cours (title, type, obligatoire, xp, ordre, duration, description, session_id)
VALUES ('Jeu : Enqueteur Forensique', 'game', true, 76, 2, '9 min', 'Mene une vraie enquete forensique : analyse les logs les images et retrouve les traces du pirate !', @s);
SET @c = LAST_INSERT_ID();
INSERT INTO game_cours (game_url, cours_id) VALUES ('game-ctf', @c);
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('NORMAL', @s, @c, 0);
SET @q = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Les metadonnees EXIF d une photo peuvent reveler :', 'CTF', 0, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement la taille du fichier', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('La localisation GPS la date et le modele d appareil photo', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le nom du photographe uniquement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les metadonnees ne contiennent pas d infos sensibles', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Volatility est un outil pour :', 'CTF', 1, @q);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer les disques durs', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analyser les dumps de memoire RAM', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scanner les vulnerabilites web', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Creer des mots de passe forts', false, 3, @qq);

-- Quiz FINAL
INSERT INTO quizzes (type, session_id, cours_id, ordre) VALUES ('FINAL', @s, NULL, 0);
SET @qf = LAST_INSERT_ID();
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L image forensique d un disque contient :', 'CTF', 0, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement les fichiers non supprimes', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une copie bit par bit incluant les fichiers supprimes et l espace libre', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Une sauvegarde compressee des donnees importantes', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Seulement les fichiers modifies recemment', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Les logs Windows Event Viewer enregistrent :', 'CTF', 1, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Uniquement les erreurs systeme', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Connexions tentatives echecs applications et evenements systeme', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Le trafic reseau uniquement', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Les emails envoyes et recus', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Un hash MD5 du fichier original permet de :', 'CTF', 2, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer le fichier pour le proteger', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Verifier que la copie forensique est identique a l original', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Compresser le fichier pour gagner de la place', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Recuperer les donnees supprimees', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('L outil Autopsy est utilise pour :', 'CTF', 3, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Tester la resistance des mots de passe', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analyser des disques durs et recuperer des fichiers supprimes', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Analyser le trafic reseau en temps reel', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Scanner les vulnerabilites d un site web', false, 3, @qq);
INSERT INTO questions (question_text, competence_tag, ordre, quiz_id) VALUES ('Strings est une commande forensique qui permet de :', 'CTF', 4, @qf);
SET @qq = LAST_INSERT_ID();
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Chiffrer des fichiers binaires', false, 0, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Extraire toutes les chaines de texte lisibles d un fichier binaire', true, 1, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Connecter des cordes entre des serveurs', false, 2, @qq);
INSERT INTO options (option_text, is_correct, ordre, question_id) VALUES ('Trier les fichiers par ordre alphabetique', false, 3, @qq);

SET FOREIGN_KEY_CHECKS = 1;

-- ════════════════════════════════════════════════════════════════════════════
-- VERIFICATION
-- ════════════════════════════════════════════════════════════════════════════
SELECT table_name, lignes FROM (
  SELECT 'sessions ENFANT' AS table_name, COUNT(*) AS lignes FROM sessions WHERE profil = 'ENFANT'
  UNION ALL SELECT 'cours', COUNT(*) FROM cours WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT')
  UNION ALL SELECT 'quizzes', COUNT(*) FROM quizzes WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT')
  UNION ALL SELECT 'questions', COUNT(*) FROM questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT'))
  UNION ALL SELECT 'options', COUNT(*) FROM options WHERE question_id IN (SELECT id FROM questions WHERE quiz_id IN (SELECT id FROM quizzes WHERE session_id IN (SELECT id FROM sessions WHERE profil = 'ENFANT')))
) AS stats;
-- RESULTAT ATTENDU APRES L ENRICHISSEMENT :
-- sessions ENFANT  → 18 (12 existantes + 6 nouvelles)
-- cours            → 54 (36 + 18 nouveaux)
-- quizzes          → 90 (60 + 30 nouveaux)
-- questions        → 198 (132 + 66 nouvelles)
-- options          → 792 (528 + 264 nouvelles)
-- ════════════════════════════════════════════════════════════════════════════