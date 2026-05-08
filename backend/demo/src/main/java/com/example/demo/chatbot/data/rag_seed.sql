-- ============================================================
-- Base de connaissances RAG initiale — Cybersécurité
-- À exécuter après la création de la table rag_entries
-- ============================================================

INSERT INTO rag_entries (question, answer, category) VALUES

-- ── PHISHING ──────────────────────────────────────────────
('C''est quoi le phishing ?',
 'Le phishing (hameçonnage) est une technique d''attaque où des cybercriminels se font passer pour des entités de confiance (banques, services en ligne, collègues) via des emails, SMS ou faux sites web, pour vous soutirer des identifiants, mots de passe ou numéros de carte bancaire. Pour vous protéger : vérifiez l''adresse de l''expéditeur, ne cliquez jamais sur des liens suspects, activez l''authentification à deux facteurs (2FA) et signalez les tentatives à votre DSI.',
 'phishing'),

('Comment détecter un email de phishing ?',
 'Indices clés d''un email de phishing : 1) Adresse expéditeur suspecte (ex: support@g00gle.com), 2) Urgence excessive ("Votre compte sera supprimé dans 24h"), 3) Pièces jointes inattendues (.exe, .zip, .docm), 4) Liens vers des domaines étranges (survolez avant de cliquer), 5) Fautes d''orthographe ou traduction maladroite, 6) Demande d''informations sensibles par email. En cas de doute : ne cliquez pas, contactez l''expéditeur par un autre canal.',
 'phishing'),

-- ── MOTS DE PASSE ─────────────────────────────────────────
('Comment créer un mot de passe fort ?',
 'Un mot de passe fort doit : avoir au minimum 16 caractères, combiner majuscules, minuscules, chiffres et symboles (!@#$%), être unique pour chaque compte, ne pas contenir d''informations personnelles (prénom, date de naissance). Méthode recommandée : utilisez une phrase de passe ("J4ime-Le-Caf3-À-Paris!"). Utilisez un gestionnaire de mots de passe (Bitwarden, KeePass, 1Password) pour les gérer en sécurité.',
 'password'),

('Qu''est-ce qu''un gestionnaire de mots de passe ?',
 'Un gestionnaire de mots de passe est un logiciel qui stocke et génère des mots de passe forts de manière sécurisée (chiffrés avec AES-256). Il vous permet d''utiliser un mot de passe unique et fort pour chaque service sans avoir à les mémoriser. Options recommandées : Bitwarden (open-source, gratuit), 1Password, KeePass (local), Dashlane. Vous n''avez besoin de mémoriser qu''un seul mot de passe maître.',
 'password'),

-- ── CHIFFREMENT ───────────────────────────────────────────
('Qu''est-ce que le chiffrement ?',
 'Le chiffrement est le processus de transformation de données lisibles (texte clair) en données illisibles (texte chiffré) grâce à un algorithme et une clé cryptographique. Seul le détenteur de la clé peut déchiffrer les données. Types principaux : symétrique (même clé pour chiffrer/déchiffrer, ex: AES-256) et asymétrique (paire clé publique/privée, ex: RSA). Le chiffrement protège vos données en transit (HTTPS/TLS) et au repos (disques, fichiers).',
 'cryptographie'),

('Quelle est la différence entre SSL et TLS ?',
 'SSL (Secure Sockets Layer) est l''ancien protocole de chiffrement des communications web, aujourd''hui obsolète et vulnérable (SSLv2, SSLv3 sont dépréciés). TLS (Transport Layer Security) est son successeur moderne, plus sécurisé. TLS 1.2 et TLS 1.3 sont les versions actuellement recommandées. En pratique, quand on dit "SSL" aujourd''hui, on désigne en réalité TLS. Vérifiez que vos serveurs utilisent TLS 1.2 minimum, idéalement TLS 1.3.',
 'cryptographie'),

-- ── AUTHENTIFICATION ──────────────────────────────────────
('Qu''est-ce que l''authentification à deux facteurs (2FA) ?',
 'L''authentification à deux facteurs (2FA ou MFA) ajoute une couche de sécurité en exigeant deux preuves d''identité distinctes : 1) Ce que vous savez (mot de passe), 2) Ce que vous possédez (téléphone, clé physique) ou Ce que vous êtes (empreinte digitale). Méthodes par ordre de sécurité : Clé physique (YubiKey) > Application TOTP (Google Authenticator, Authy) > SMS (moins sécurisé, vulnérable au SIM swapping). Activez le 2FA sur tous vos comptes critiques.',
 'authentification'),

-- ── VPN ───────────────────────────────────────────────────
('C''est quoi un VPN et à quoi ça sert ?',
 'Un VPN (Virtual Private Network) crée un tunnel chiffré entre votre appareil et un serveur distant, masquant votre adresse IP réelle et chiffrant votre trafic internet. Usages légitimes : accéder à des réseaux d''entreprise à distance, protéger vos communications sur les Wi-Fi publics (cafés, hôtels), contourner des restrictions géographiques. Attention : un VPN ne rend pas anonyme à 100% et ne protège pas contre les malwares. Choisissez un fournisseur sans logs (NordVPN, ProtonVPN, Mullvad).',
 'réseau'),

-- ── RANSOMWARE ────────────────────────────────────────────
('C''est quoi un ransomware ?',
 'Un ransomware (rançongiciel) est un malware qui chiffre vos fichiers et exige une rançon (souvent en cryptomonnaie) pour les récupérer. Exemples célèbres : WannaCry, NotPetya, Ryuk. Vecteurs d''infection : emails de phishing, sites compromis, vulnérabilités non patchées, RDP exposé. Protection : sauvegardes régulières hors ligne (règle 3-2-1), mises à jour système, antivirus EDR, segmentation réseau. En cas d''infection : isolez la machine, ne payez pas la rançon, contactez un expert forensique.',
 'malware'),

-- ── FIREWALL ──────────────────────────────────────────────
('C''est quoi un pare-feu (firewall) ?',
 'Un pare-feu (firewall) est un dispositif de sécurité réseau qui filtre le trafic entrant et sortant selon des règles prédéfinies. Il bloque les connexions non autorisées et protège votre réseau contre les accès malveillants. Types : pare-feu de paquets (couche réseau), pare-feu applicatif (WAF, couche 7), pare-feu de nouvelle génération (NGFW avec inspection approfondie). Sous Windows, le pare-feu intégré offre une protection basique ; en entreprise, des solutions comme pfSense, Fortinet ou Palo Alto sont utilisées.',
 'réseau'),

-- ── INGÉNIERIE SOCIALE ────────────────────────────────────
('C''est quoi l''ingénierie sociale (social engineering) ?',
 'L''ingénierie sociale désigne les techniques de manipulation psychologique pour tromper des individus et les pousser à divulguer des informations confidentielles ou effectuer des actions non souhaitées. Formes courantes : phishing (email), vishing (voix/téléphone), smishing (SMS), pretexting (faux scénario), baiting (clé USB infectée laissée dans un parking). Défense principale : sensibilisation et formation des utilisateurs, car c''est l''humain qui est la principale vulnérabilité.',
 'social_engineering'),

-- ── OWASP TOP 10 ──────────────────────────────────────────
('Qu''est-ce que l''OWASP Top 10 ?',
 'L''OWASP Top 10 est une liste des 10 risques de sécurité les plus critiques pour les applications web, publiée par l''Open Web Application Security Project. Version 2021 : 1) Contrôle d''accès défaillant, 2) Défaillances cryptographiques, 3) Injection (SQL, NoSQL, XSS), 4) Conception non sécurisée, 5) Mauvaise configuration, 6) Composants vulnérables, 7) Échecs d''identification, 8) Défaillances d''intégrité, 9) Journalisation insuffisante, 10) SSRF. C''est la référence pour les développeurs et pentesters.',
 'web_security'),

-- ── ZERO DAY ──────────────────────────────────────────────
('C''est quoi une vulnérabilité zero day ?',
 'Une vulnérabilité zero day (0-day) est une faille de sécurité inconnue du fabricant du logiciel, pour laquelle aucun patch n''existe encore. Le terme "zero day" signifie que les développeurs ont zéro jour pour corriger le problème avant qu''il puisse être exploité. Ces vulnérabilités sont très prisées : exploitées par des APT (groupes étatiques), vendues sur des marchés noirs. Protection limitée : defense-in-depth, détection comportementale (EDR), principe du moindre privilège.',
 'vulnérabilité');

-- Note : les embeddings seront calculés automatiquement au démarrage
-- via l'endpoint POST /api/chatbot/rag/reindex (accessible aux ADMIN)
