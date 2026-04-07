import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import api from "../api/axios";
import useDashboardBDD from "../hooks/useDashboardBDD";

/* ══════════════════════════════════════════════════════════════════════════════
   DATA — 6 Modules → 24 Sessions → Cours (Niveau Débutant Professionnel)
══════════════════════════════════════════════════════════════════════════════ */
const PARCOURS = [
  /* ─────────────────────────────────────────────────────────────────────────
     MODULE 1 — Introduction à la cybersécurité
  ───────────────────────────────────────────────────────────────────────── */
  {
    id: 0, emoji: "🛡️", title: "Introduction à la cybersécurité",
    sub: "Fondamentaux, menaces et enjeux pour l'entreprise",
    accent: "#22d3ee", accentDim: "rgba(34,211,238,0.08)", accentBorder: "rgba(34,211,238,0.20)",
    tag: "Fondamentaux", xp: 120, color: "#22d3ee",
    sessions: [
      {
        id: "s0-0", title: "Qu'est-ce que la cybersécurité ?", badge: "🥉",
        description: "Comprendre les définitions, périmètres et objectifs de la cybersécurité moderne.",
        cours: [
          {
            id: "c0-0-0", type: "video", title: "La cybersécurité en 5 minutes", duration: "5 min",
            videoUrl: "https://www.youtube.com/embed/inWWhr5tnEA",
            description: "Vue d'ensemble de la cybersécurité : définitions, domaines clés et acteurs.",
            quiz: [
              { q: "La cybersécurité vise à protéger :", opts: ["Uniquement les serveurs", "Les systèmes, réseaux et données contre les attaques", "Seulement les mots de passe", "Les locaux physiques"], a: 1 },
              { q: "Un actif numérique à protéger peut être :", opts: ["Un bureau", "Des données clients ou un système informatique", "Un véhicule de société", "Un téléphone fixe non connecté"], a: 1 },
            ],
          },
          {
            id: "c0-0-1", type: "text", title: "Définitions et périmètre", duration: "6 min",
            content: [
              { heading: "Cybersécurité vs Sécurité de l'information", detail: "La cybersécurité protège les systèmes connectés (réseaux, serveurs, endpoints) contre les cybermenaces. La sécurité de l'information est plus large : elle couvre aussi les données physiques, les processus et les personnes. La norme ISO/IEC 27001 adresse les deux dimensions." },
              { heading: "Les trois piliers fondamentaux", detail: "Toute stratégie de sécurité repose sur la prévention (réduire la surface d'attaque), la détection (identifier les incidents en cours) et la réponse (contenir, éradiquer et récupérer). Un programme mature traite ces trois dimensions simultanément." },
              { heading: "Acteurs et responsabilités", detail: "RSSI (Responsable Sécurité des SI) : pilote la stratégie. SOC (Security Operations Center) : surveillance et réponse aux incidents. CERT/CSIRT : gestion de crise cyber. Chaque collaborateur est un maillon de la chaîne de sécurité." },
            ],
            quiz: [
              { q: "Que signifie RSSI ?", opts: ["Réseau Sécurisé Système Informatique", "Responsable Sécurité des Systèmes d'Information", "Registre de Sécurité des Services Internes", "Règlement de Sécurité des Systèmes d'Internet"], a: 1 },
              { q: "La prévention en sécurité consiste à :", opts: ["Répondre à une attaque", "Détecter les anomalies", "Réduire la surface d'attaque", "Former les équipes après un incident"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s0-1", title: "Les types de cyberattaques", badge: "🥈",
        description: "Taxonomie des attaques les plus courantes et leurs mécanismes techniques.",
        cours: [
          {
            id: "c0-1-0", type: "video", title: "Panorama des cyberattaques", duration: "7 min",
            videoUrl: "https://www.youtube.com/embed/aEmXedw7FUo",
            description: "Classification des principales catégories d'attaques : techniques, sociales, applicatives.",
            quiz: [
              { q: "Un ransomware est un logiciel qui :", opts: ["Accélère l'ordinateur", "Chiffre les données et demande une rançon", "Protège les données", "Analyse les vulnérabilités"], a: 1 },
              { q: "Le DDoS vise à :", opts: ["Voler des données", "Rendre un service indisponible par saturation", "Installer un virus", "Espionner les communications"], a: 1 },
            ],
          },
          {
            id: "c0-1-1", type: "text", title: "Catégories d'attaques majeures", duration: "8 min",
            content: [
              { heading: "Malwares : virus, trojans, ransomwares", detail: "Les malwares (malicious software) regroupent : virus (se répliquent en infectant des fichiers), trojans (se déguisent en logiciels légitimes), ransomwares (chiffrent les données — LockBit, ALPHV/BlackCat), spywares (surveillance silencieuse). Vecteurs principaux : pièces jointes email, téléchargements, clés USB." },
              { heading: "Attaques réseau : MitM, DDoS, sniffing", detail: "Man-in-the-Middle : l'attaquant s'interpose entre deux parties pour intercepter/modifier les échanges. DDoS (Distributed Denial of Service) : saturation d'un service par millions de requêtes simultanées via un botnet. Sniffing : capture passive du trafic réseau non chiffré." },
              { heading: "Attaques applicatives : injections, XSS", detail: "SQL Injection : insertion de code SQL malveillant dans les inputs pour manipuler la base de données. XSS (Cross-Site Scripting) : injection de scripts JS exécutés dans le navigateur d'autres utilisateurs. Ces vulnérabilités figurent en tête du classement OWASP Top 10." },
            ],
            quiz: [
              { q: "Quel type d'attaque intercepte les communications entre deux parties ?", opts: ["DDoS", "Man-in-the-Middle", "SQL Injection", "Ransomware"], a: 1 },
              { q: "OWASP Top 10 référence :", opts: ["Les 10 meilleurs outils de sécurité", "Les 10 risques critiques des applications web", "Les 10 RSSI les plus influents", "Les 10 pays les plus attaqués"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-2", title: "Pourquoi la cybersécurité est importante pour l'entreprise", badge: "🥇",
        description: "Enjeux business, réglementaires et financiers de la cybersécurité organisationnelle.",
        cours: [
          {
            id: "c0-2-0", type: "text", title: "Impact financier et réputationnel", duration: "6 min",
            content: [
              { heading: "Coût moyen d'une violation de données", detail: "Selon IBM Cost of a Data Breach Report 2024, le coût moyen mondial d'une violation de données atteint 4,88 M$. En France, les entreprises paient en moyenne 3,9 M€. Ce coût inclut : investigation forensique, notification, perte de clients, pénalités réglementaires et interruption d'activité." },
              { heading: "Risques réglementaires et juridiques", detail: "Le RGPD impose une notification à la CNIL dans les 72h suivant la découverte d'une violation. Les amendes peuvent atteindre 4% du CA mondial ou 20 M€. La directive NIS2 (transposée en France) impose des obligations renforcées aux opérateurs d'importance vitale et aux entités essentielles." },
              { heading: "Continuité d'activité", detail: "Une cyberattaque peut paralyser une organisation pendant des jours ou semaines. Les PME sont particulièrement vulnérables : 60% des PME victimes d'une cyberattaque déposent le bilan dans les 18 mois. Le Plan de Continuité d'Activité (PCA) est un investissement de survie." },
            ],
            quiz: [
              { q: "En cas de violation de données, le RGPD impose une notification à la CNIL dans :", opts: ["24h", "48h", "72h", "7 jours"], a: 2 },
              { q: "Quelle est la principale cause de cyberattaque selon les statistiques ?", opts: ["Les vulnérabilités logicielles", "L'erreur humaine", "Les attaques DDoS", "Les ransomwares"], a: 1 },
            ],
          },
          {
            id: "c0-2-1", type: "text", title: "La cybersécurité comme avantage concurrentiel", duration: "5 min",
            content: [
              { heading: "Confiance clients et partenaires", detail: "Avoir des certifications de sécurité (ISO 27001, SOC 2, HDS pour la santé) est devenu un prérequis pour certains appels d'offres. Les clients B2B exigent de plus en plus des questionnaires de sécurité (CAIQ, VSA) avant tout partenariat." },
              { heading: "Cyber-résilience et avantage compétitif", detail: "Une organisation cyber-résiliente se remet plus vite d'un incident, maintient la confiance de ses parties prenantes et peut soumissionner sur des marchés sensibles (défense, santé, finance). La sécurité n'est plus un coût : c'est un différenciateur stratégique." },
            ],
            quiz: [
              { q: "ISO 27001 est une norme de :", opts: ["Gestion de la qualité", "Gestion de la sécurité de l'information", "Gestion environnementale", "Gestion des ressources humaines"], a: 1 },
              { q: "La cyber-résilience désigne :", opts: ["La résistance totale aux attaques", "La capacité à se remettre rapidement d'un incident", "L'installation d'un antivirus", "La formation des équipes IT"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-3", title: "Les principes CIA", badge: "🏆",
        description: "Maîtriser la triade Confidentialité — Intégrité — Disponibilité, socle de toute politique de sécurité.",
        cours: [
          {
            id: "c0-3-0", type: "text", title: "La triade CIA en détail", duration: "7 min",
            content: [
              { heading: "Confidentialité (Confidentiality)", detail: "Garantir que l'information n'est accessible qu'aux personnes autorisées. Mécanismes : chiffrement (AES-256, TLS), contrôle d'accès (RBAC, IAM), classification des données (Public / Interne / Confidentiel / Secret). Menaces : écoute réseau, vol de données, accès non autorisé." },
              { heading: "Intégrité (Integrity)", detail: "S'assurer que les données ne sont pas altérées sans autorisation. Mécanismes : hachage (SHA-256), signatures numériques, journaux d'audit immuables, contrôle de version. Menaces : modification non autorisée, corruption de fichiers, attaques MitM." },
              { heading: "Disponibilité (Availability)", detail: "Garantir l'accès aux ressources quand les utilisateurs légitimes en ont besoin. Mécanismes : redondance, sauvegardes 3-2-1, PCA/PRA, monitoring. Menaces : DDoS, panne matérielle, ransomware, erreurs de configuration. SLA de disponibilité : 99,9% = ~8,7h de downtime/an." },
            ],
            quiz: [
              { q: "Le chiffrement des données garantit principalement la :", opts: ["Disponibilité", "Intégrité", "Confidentialité", "Traçabilité"], a: 2 },
              { q: "Un DDoS attaque principalement quel pilier de la CIA ?", opts: ["Confidentialité", "Intégrité", "Disponibilité", "Authentification"], a: 2 },
            ],
          },
          {
            id: "c0-3-1", type: "text", title: "CIA appliquée en entreprise", duration: "5 min",
            content: [
              { heading: "Classification et gestion des données", detail: "Toute donnée doit être classifiée selon son niveau de sensibilité. Exemple de grille : Public (site web), Interne (procédures), Confidentiel (données RH), Secret (propriété intellectuelle, données financières). La classification détermine les mesures de protection applicables." },
              { heading: "Modèle de défense en profondeur", detail: "La défense en profondeur (Defense in Depth) applique plusieurs couches de sécurité. Si une couche est franchie, les autres limitent l'impact. Couches : périmètre réseau (firewall), segmentation (VLAN), endpoint (EDR), données (chiffrement), identités (MFA), applications (WAF)." },
            ],
            quiz: [
              { q: "La classification 'Confidentiel' s'applique généralement à :", opts: ["Le site web public", "Les données RH et salaires", "Les communiqués de presse", "Les horaires d'ouverture"], a: 1 },
              { q: "La défense en profondeur signifie :", opts: ["Un seul pare-feu très puissant", "Plusieurs couches de sécurité complémentaires", "Une équipe de sécurité nombreuse", "Un audit de sécurité annuel"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     MODULE 2 — Gestion des mots de passe
  ───────────────────────────────────────────────────────────────────────── */
  {
    id: 1, emoji: "🔐", title: "Gestion des mots de passe",
    sub: "Créer, protéger et gérer ses credentials professionnels",
    accent: "#f97316", accentDim: "rgba(249,115,22,0.08)", accentBorder: "rgba(249,115,22,0.20)",
    tag: "Auth", xp: 100, color: "#f97316",
    sessions: [
      {
        id: "s1-0", title: "Pourquoi les mots de passe faibles sont dangereux", badge: "🥉",
        description: "Comprendre les vecteurs d'attaque exploitant les mots de passe faibles.",
        cours: [
          {
            id: "c1-0-0", type: "video", title: "Attaques sur les mots de passe", duration: "6 min",
            videoUrl: "https://www.youtube.com/embed/yn6CPQ5RjOc",
            description: "Brute force, credential stuffing et dictionary attacks : comment les attaquants crackent vos mots de passe.",
            quiz: [
              { q: "Le credential stuffing utilise :", opts: ["Des mots du dictionnaire", "Des credentials leakés d'autres services", "Des mots de passe générés aléatoirement", "Des questions secrètes"], a: 1 },
              { q: "Un mot de passe '123456' peut être cracké en :", opts: ["Plusieurs années", "Quelques mois", "Moins d'une seconde", "Une semaine"], a: 2 },
            ],
          },
          {
            id: "c1-0-1", type: "text", title: "Types d'attaques sur les credentials", duration: "6 min",
            content: [
              { heading: "Brute Force & Dictionary Attack", detail: "Brute force : test exhaustif de toutes les combinaisons possibles. Pour un MDP de 6 chars alphanumériques : 2,2 milliards de combinaisons — cracké en secondes par un GPU moderne. Dictionary attack : utilise des listes de mots courants, prénoms, dates de naissance." },
              { heading: "Credential Stuffing", detail: "Technique exploitant les bases de données de credentials volés (Have I Been Pwned recense 13 milliards+ de comptes compromis). Les attaquants testent automatiquement ces couples email/MDP sur des dizaines de services. La réutilisation de MDP est l'unique vecteur de cette attaque." },
              { heading: "Phishing & keylogging", detail: "Le phishing récupère les credentials en trompant l'utilisateur (faux formulaire de connexion). Le keylogger capture les frappes clavier en temps réel, contournant même des MDP robustes. Ces attaques ne dépendent pas de la complexité du mot de passe." },
            ],
            quiz: [
              { q: "Une attaque par dictionnaire utilise principalement :", opts: ["Des caractères aléatoires", "Une liste de mots et phrases courants", "Des attaques réseau", "Du social engineering"], a: 1 },
              { q: "La réutilisation d'un mot de passe permet quelle attaque ?", opts: ["Brute force", "Credential stuffing", "Keylogging", "DDoS"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-1", title: "Comment créer un mot de passe sécurisé", badge: "🥈",
        description: "Méthodes et bonnes pratiques pour des credentials robustes selon les standards actuels.",
        cours: [
          {
            id: "c1-1-0", type: "text", title: "Standards NIST et critères de robustesse", duration: "7 min",
            content: [
              { heading: "Recommandations NIST SP 800-63B (2024)", detail: "Le NIST a revu ses recommandations : longueur minimum 8 chars (15 recommandés pour les comptes critiques), pas de rotation forcée périodique (sauf compromission prouvée), pas de règles de complexité arbitraires. La longueur prime sur la complexité." },
              { heading: "Entropie et résistance aux attaques", detail: "L'entropie (en bits) mesure l'imprévisibilité. MDP 8 chars complexe : ~50 bits. Passphrase 4 mots ('correct-horse-battery-staple') : ~44 bits mais mémorisable. MDP 15 chars aléatoire : ~87 bits — nécessite des millions d'années même avec un GPU dernier cri." },
              { heading: "Les 4 critères d'un MDP professionnel", detail: "1. Longueur ≥ 12 chars (15+ pour comptes critiques). 2. Caractères mixtes (maj, min, chiffres, symboles). 3. Aucune information personnelle (prénom, date de naissance, nom de l'entreprise). 4. Unique par service — jamais réutilisé." },
            ],
            quiz: [
              { q: "Selon NIST 800-63B, la longueur minimale recommandée est :", opts: ["6 caractères", "8 caractères", "10 caractères", "15 caractères pour les comptes critiques"], a: 3 },
              { q: "Quel facteur impacte le plus la robustesse d'un mot de passe ?", opts: ["Les caractères spéciaux uniquement", "La longueur du mot de passe", "L'utilisation de majuscules uniquement", "Les chiffres en suffixe"], a: 1 },
            ],
          },
          {
            id: "c1-1-1", type: "text", title: "Méthodes de création mémorisables", duration: "5 min",
            content: [
              { heading: "Méthode passphrase", detail: "Choisir 4+ mots aléatoires non liés et les combiner : 'Vélo-Nuage-Piano-47-Rouge!' — 28 chars, ~80 bits d'entropie, mémorisable. Éviter les phrases connues ('ILoveYou', paroles de chansons) qui figurent dans les dictionnaires avancés." },
              { heading: "Méthode acronyme", detail: "Transformer une phrase mémorisable en acronyme complexe : 'Le 1er jour de travail en 2019, j'ai appris la sécurité!' → 'L1jdt2019,JaLS!' — 16 chars, caractères mixtes, personnel et mémorisable. Méthode efficace pour les MDP qu'on doit retenir." },
            ],
            quiz: [
              { q: "Une passphrase de 4 mots aléatoires est :", opts: ["Moins sécurisée qu'un MDP court complexe", "Aussi sécurisée et plus mémorisable", "Interdite par le NIST", "Uniquement pour les emails personnels"], a: 1 },
              { q: "Quelle phrase est un bon point de départ pour la méthode acronyme ?", opts: ["'motdepasse'", "Une phrase personnelle et mémorable", "'qwerty123'", "Le nom de son animal de compagnie"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-2", title: "Utiliser un gestionnaire de mots de passe", badge: "🥇",
        description: "Déploiement et utilisation des solutions enterprise de gestion de credentials.",
        cours: [
          {
            id: "c1-2-0", type: "text", title: "Architecture Zero-Knowledge des gestionnaires", duration: "6 min",
            content: [
              { heading: "Modèle de sécurité Zero-Knowledge", detail: "Les gestionnaires modernes (Bitwarden, 1Password, Dashlane) utilisent un chiffrement E2E côté client. Votre MDP maître dérive une clé via PBKDF2/Argon2 — jamais transmise au serveur. Le provider ne peut pas lire vos données même en cas de breach de leur infrastructure." },
              { heading: "Solutions enterprise recommandées", detail: "Pour les entreprises : Bitwarden Business (open-source, auditée SOC 2), 1Password Business (SCIM provisioning, audit logs), Hashicorp Vault (pour les secrets applicatifs). Critères de choix : SSO/SAML, RBAC, rapports d'activité, intégration AD/LDAP." },
              { heading: "Bonnes pratiques de déploiement", detail: "MDP maître fort (20+ chars) + MFA activé sur le gestionnaire lui-même. Configurer le verrouillage automatique (10 min d'inactivité). Activer les alertes de breach (Have I Been Pwned integration). Exporter les credentials de façon chiffrée lors des sauvegardes." },
            ],
            quiz: [
              { q: "Zero-Knowledge signifie que le provider :", opts: ["Ne chiffre pas les données", "Peut voir vos mots de passe en cas de besoin", "Ne peut jamais déchiffrer vos données", "Ne stocke rien sur ses serveurs"], a: 2 },
              { q: "Quel format est recommandé pour les sauvegardes d'un gestionnaire ?", opts: ["Fichier texte en clair", "Export chiffré", "Email à soi-même", "Feuille papier"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-3", title: "Authentification à deux facteurs (2FA)", badge: "⭐",
        description: "Comprendre et déployer l'authentification multifacteur pour renforcer les accès.",
        cours: [
          {
            id: "c1-3-0", type: "text", title: "MFA : pourquoi et comment", duration: "7 min",
            content: [
              { heading: "Les 3 facteurs d'authentification", detail: "Facteur 1 (ce que vous savez) : MDP, PIN, question secrète. Facteur 2 (ce que vous possédez) : OTP via application (TOTP), clé physique (FIDO2/YubiKey), SMS (déconseillé : SIM swapping). Facteur 3 (ce que vous êtes) : biométrie (empreinte, FaceID). MFA = au moins 2 facteurs différents." },
              { heading: "TOTP vs SMS vs clés physiques", detail: "SMS 2FA : pratique mais vulnérable au SIM swapping (attaque sur l'opérateur). TOTP (Google Authenticator, Authy, Microsoft Authenticator) : code de 6 chiffres valable 30 secondes, basé sur HMAC-SHA1 — sécurité correcte. FIDO2/WebAuthn (YubiKey) : résistant au phishing, standard recommandé par le NIST pour les comptes critiques." },
              { heading: "Déploiement MFA en entreprise", detail: "Activer le MFA en priorité sur : comptes email pro (vecteur d'attaque principal), VPN, outils de collaboration (Teams, Slack), accès administrateurs, gestionnaire de mots de passe. Utiliser une application TOTP dédiée, jamais le SMS pour les accès critiques. Conserver des codes de secours en lieu sûr." },
            ],
            quiz: [
              { q: "Pourquoi le 2FA par SMS est-il déconseillé pour les comptes critiques ?", opts: ["C'est trop lent", "Vulnérable au SIM swapping", "Les SMS coûtent cher", "Il ne fonctionne pas sur tous les téléphones"], a: 1 },
              { q: "FIDO2/WebAuthn se distingue par sa résistance au :", opts: ["Brute force", "Phishing", "SQL Injection", "DDoS"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     MODULE 3 — Phishing et ingénierie sociale
  ───────────────────────────────────────────────────────────────────────── */
  {
    id: 2, emoji: "🎣", title: "Phishing & ingénierie sociale",
    sub: "Identifier, éviter et signaler les attaques de manipulation",
    accent: "#f87171", accentDim: "rgba(248,113,113,0.08)", accentBorder: "rgba(248,113,113,0.20)",
    tag: "Social Eng.", xp: 110, color: "#f87171",
    sessions: [
      {
        id: "s2-0", title: "Qu'est-ce que le phishing ?", badge: "🥉",
        description: "Mécanismes et variantes du phishing, premier vecteur de compromission en entreprise.",
        cours: [
          {
            id: "c2-0-0", type: "video", title: "Anatomie d'une attaque de phishing", duration: "6 min",
            videoUrl: "https://www.youtube.com/embed/XBkzBrXlle0",
            description: "Décryptage des étapes d'une campagne de phishing et des techniques de manipulation utilisées.",
            quiz: [
              { q: "Le phishing représente quel pourcentage des cyberattaques ?", opts: ["10%", "40%", "90%", "60%"], a: 2 },
              { q: "Le spear phishing est :", opts: ["Une attaque générique de masse", "Une attaque ciblée et personnalisée", "Une attaque sur les réseaux WiFi", "Un type de ransomware"], a: 1 },
            ],
          },
          {
            id: "c2-0-1", type: "text", title: "Variantes et techniques avancées", duration: "7 min",
            content: [
              { heading: "Phishing classique vs Spear phishing", detail: "Phishing classique : emails de masse usurpant des marques connues (banques, administrations, services cloud). Spear phishing : attaque ciblée avec informations personnalisées (nom, poste, contexte professionnel) — taux de réussite 3× supérieur. Whaling : spear phishing ciblant les dirigeants (CEO, CFO)." },
              { heading: "Vishing, Smishing et QRishing", detail: "Vishing (voice phishing) : appel téléphonique usurpant l'identité d'un support IT, d'une banque ou d'une administration. Smishing : phishing par SMS avec lien malveillant. QRishing : QR code redirigeant vers un site frauduleux — méfiance accrue avec l'omniprésence des QR codes." },
              { heading: "Business Email Compromise (BEC)", detail: "Fraude au président / BEC : l'attaquant usurpe l'identité d'un dirigeant pour demander un virement frauduleux urgent. Coût mondial : 50 Md$ selon l'IC3/FBI. Indicateurs : urgence, demande de confidentialité, compte bancaire inhabituel, pression temporelle." },
            ],
            quiz: [
              { q: "La 'fraude au président' est aussi appelée :", opts: ["Ransomware", "Business Email Compromise (BEC)", "DDoS ciblé", "SQL Injection"], a: 1 },
              { q: "Le vishing utilise comme vecteur principal :", opts: ["Un email", "Un SMS", "Un appel téléphonique", "Un QR Code"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s2-1", title: "Comment reconnaître un email frauduleux", badge: "🥈",
        description: "Analyse technique et visuelle des indicateurs d'un email de phishing.",
        cours: [
          {
            id: "c2-1-0", type: "text", title: "Indicateurs techniques de phishing", duration: "8 min",
            content: [
              { heading: "Analyse des en-têtes email", detail: "Vérifier le champ 'From' (l'adresse affichée peut différer de l'adresse réelle), le 'Return-Path', et les résultats SPF/DKIM/DMARC. Un email légitime de votre banque passera SPF et DKIM. Outil : Google Admin Toolbox Message Header Analyzer, MxToolbox." },
              { heading: "Spoofing de domaine et typosquatting", detail: "Les attaquants enregistrent des domaines visuellement similaires : 'paypa1.com', 'arnazone.com', 'microsoft-support.net'. Unicode homoglyph : remplacer des lettres latines par des caractères cyrilliques identiques visuellement. Toujours vérifier l'URL complète dans la barre d'adresse, pas dans le corps du mail." },
              { heading: "Indicateurs visuels et comportementaux", detail: "Red flags : urgence artificielle ('Votre compte sera suspendu dans 2h'), demande d'informations sensibles, pièce jointe inattendue (.exe, .zip, .docm), lien ne correspondant pas à l'expéditeur annoncé, salutation générique ('Cher client'), fautes d'orthographe, mise en page approximative." },
            ],
            quiz: [
              { q: "SPF, DKIM et DMARC permettent de vérifier :", opts: ["Le contenu du message", "L'authenticité de l'expéditeur email", "La taille de la pièce jointe", "La vitesse d'envoi"], a: 1 },
              { q: "Un lien 'microsoft-support.net' dans un email est :", opts: ["Un lien officiel Microsoft", "Potentiellement un domaine frauduleux à vérifier", "Toujours sûr si l'email semble légitime", "Un lien vers la documentation Microsoft"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s2-2", title: "Les attaques d'ingénierie sociale", badge: "🥇",
        description: "Comprendre les mécanismes psychologiques exploités par les attaquants.",
        cours: [
          {
            id: "c2-2-0", type: "text", title: "Psychologie de la manipulation", duration: "7 min",
            content: [
              { heading: "Les 6 principes de Cialdini exploités", detail: "Les attaquants s'appuient sur : Autorité (usurper une figure d'autorité : PDG, DSI, administration), Urgence (créer une pression temporelle qui empêche la réflexion), Peur (menace de conséquences négatives), Réciprocité (offrir quelque chose d'abord), Sympathie (établir une relation de confiance), Preuve sociale ('vos collègues ont déjà fait ceci')." },
              { heading: "Pretexting et OSINT", detail: "Le pretexting consiste à créer un scénario crédible en amont (recherche sur LinkedIn, réseaux sociaux, site web de l'entreprise) pour personnaliser l'attaque. L'OSINT (Open Source Intelligence) permet de collecter des informations publiques pour rendre l'attaque convaincante." },
              { heading: "Baiting et tailgating", detail: "Baiting physique : clés USB infectées abandonnées dans un parking — 45% des employés les connectent selon les études. Tailgating (piggybacking) : suivre physiquement une personne autorisée dans une zone sécurisée. Ces attaques hybrides combinent ingénierie sociale et exploitation physique." },
            ],
            quiz: [
              { q: "Quel principe psychologique est utilisé quand l'attaquant se présente comme le DSI ?", opts: ["Réciprocité", "Autorité", "Preuve sociale", "Sympathie"], a: 1 },
              { q: "Une clé USB abandonnée dans un parking est un exemple de :", opts: ["Phishing", "Tailgating", "Baiting", "Vishing"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s2-3", title: "Comment signaler un phishing", badge: "⭐",
        description: "Procédures de signalement interne et externe face à une tentative de phishing.",
        cours: [
          {
            id: "c2-3-0", type: "text", title: "Procédures de signalement et réponse", duration: "5 min",
            content: [
              { heading: "Réaction immédiate face à un email suspect", detail: "Ne pas cliquer sur les liens, ne pas ouvrir les pièces jointes, ne pas répondre. Signaler à l'équipe sécurité / SOC via le canal dédié (bouton 'Signaler le phishing' dans Outlook/Gmail, ou email à security@votreentreprise.fr). Conserver l'email pour analyse forensique — ne pas le supprimer immédiatement." },
              { heading: "Plateformes de signalement officiel", detail: "Signal Spam (signal-spam.fr) : signalement de spam et phishing. Phishing Initiative (phishing-initiative.fr) : signalement d'URL frauduleuses pour blocage rapide. ANSSI : pour les incidents touchant des OIV/OSE. Cybermalveillance.gouv.fr : assistance aux victimes et signalement." },
              { heading: "Si vous avez cliqué : procédure d'urgence", detail: "1. Ne pas paniquer — agir vite. 2. Déconnecter l'appareil du réseau (isolement). 3. Contacter immédiatement la DSI/RSSI. 4. Changer les mots de passe depuis un autre appareil sain. 5. Surveiller les accès inhabituels (emails, comptes bancaires pro). 6. Documenter : screenshot, heure, contexte." },
            ],
            quiz: [
              { q: "Face à un email suspect, la première action est :", opts: ["Le transférer à un collègue", "Cliquer pour vérifier si c'est vrai", "Signaler à l'équipe sécurité sans cliquer", "Le supprimer immédiatement"], a: 2 },
              { q: "Signal Spam est une plateforme de :", opts: ["Gestion des emails", "Signalement de spam et phishing", "Formation à la sécurité", "Blocage des publicités"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     MODULE 4 — Sécurité des appareils
  ───────────────────────────────────────────────────────────────────────── */
  {
    id: 3, emoji: "💻", title: "Sécurité des appareils",
    sub: "Durcissement des endpoints professionnels et mobiles",
    accent: "#a78bfa", accentDim: "rgba(167,139,250,0.08)", accentBorder: "rgba(167,139,250,0.20)",
    tag: "Endpoint", xp: 100, color: "#a78bfa",
    sessions: [
      {
        id: "s3-0", title: "Mise à jour des logiciels", badge: "🥉",
        description: "Comprendre l'importance critique des mises à jour pour la sécurité des systèmes.",
        cours: [
          {
            id: "c3-0-0", type: "text", title: "Patch management et CVE", duration: "6 min",
            content: [
              { heading: "Vulnérabilités CVE et cycle d'exploitation", detail: "Une CVE (Common Vulnerabilities and Exposures) est une vulnérabilité documentée publiquement avec un score CVSS (0-10). Le délai moyen d'exploitation après publication d'un patch est de 14 jours. Les systèmes non patchés sont victimes de 60% des violations de données selon Ponemon. Le score CVSS ≥ 9 impose un patch en urgence (<24h en entreprise)." },
              { heading: "Zero-Day vs N-Day vulnerabilities", detail: "Zero-day : vulnérabilité inconnue du fabricant, sans patch disponible. Exploitée activement avant toute correction. N-day : vulnérabilité connue et patchée, mais les systèmes non mis à jour restent vulnérables. 80% des attaques exploitent des N-day (vulnérabilités avec patch disponible depuis ≥30 jours)." },
              { heading: "Politique de patch management", detail: "Patch critique (CVSS 9-10) : déploiement sous 24-72h. Patch haut (CVSS 7-8,9) : déploiement sous 7 jours. Patch moyen (CVSS 4-6,9) : déploiement mensuel. Test en environnement de préproduction avant déploiement en production. Outils : WSUS (Windows), Jamf (macOS), Ansible (Linux)." },
            ],
            quiz: [
              { q: "Un zero-day est une vulnérabilité :", opts: ["Connue depuis 0 jour", "Inconnue du fabricant sans patch disponible", "Patchée depuis moins d'un jour", "Sans score CVSS"], a: 1 },
              { q: "Un patch avec CVSS ≥ 9 doit être déployé en :", opts: ["3 mois", "30 jours", "7 jours", "24-72 heures"], a: 3 },
            ],
          },
        ],
      },
      {
        id: "s3-1", title: "Antivirus et pare-feu", badge: "🥈",
        description: "Comprendre le rôle et les limites des solutions de protection endpoint.",
        cours: [
          {
            id: "c3-1-0", type: "text", title: "Antivirus, EDR et pare-feu : rôles et limites", duration: "7 min",
            content: [
              { heading: "Antivirus traditionnel vs EDR", detail: "AV traditionnel : détection par signatures de malwares connus. Inefficace contre les menaces zero-day et les attaques fileless. EDR (Endpoint Detection & Response) : analyse comportementale en temps réel, détection d'anomalies, forensics, réponse automatisée. Solutions EDR leaders : CrowdStrike Falcon, Microsoft Defender for Endpoint, SentinelOne." },
              { heading: "Pare-feu : types et configuration", detail: "Pare-feu réseau (hardware) : filtre le trafic au niveau du périmètre réseau (couches 3-4). Pare-feu applicatif (WAF) : inspecte le trafic HTTP/HTTPS au niveau applicatif. Pare-feu hôte (Windows Defender Firewall, iptables) : protection locale sur chaque machine. Principe : refus par défaut, ouverture explicite des flux nécessaires." },
              { heading: "Configuration minimale recommandée", detail: "Activer le pare-feu hôte sur tous les postes. Règle sortante : bloquer les connexions non nécessaires. EDR en mode préventif (pas seulement détectif). Mises à jour des signatures quotidiennes. Analyse des journaux d'alertes hebdomadaire. Exclusions antivirus limitées au strict nécessaire (les exclusions élargies sont une source de contournement)." },
            ],
            quiz: [
              { q: "La principale différence entre antivirus et EDR est :", opts: ["Le prix", "L'EDR analyse les comportements, pas seulement les signatures", "L'antivirus est plus rapide", "L'EDR est réservé aux grandes entreprises"], a: 1 },
              { q: "Un WAF protège contre les attaques :", opts: ["Réseau niveau 3", "Applicatives web (XSS, SQLi)", "Physiques", "DDoS volumétriques"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-2", title: "Sécuriser son ordinateur professionnel", badge: "🥇",
        description: "Checklist de durcissement pour les postes de travail professionnels.",
        cours: [
          {
            id: "c3-2-0", type: "text", title: "Durcissement du poste de travail", duration: "6 min",
            content: [
              { heading: "Chiffrement du disque dur", detail: "BitLocker (Windows) ou FileVault (macOS) chiffre l'intégralité du disque. En cas de vol ou perte du laptop, les données restent illisibles sans la clé de déchiffrement. Obligatoire pour tout ordinateur portable professionnel. Associer à un TPM 2.0 pour une protection renforcée au démarrage." },
              { heading: "Gestion des comptes et privilèges", detail: "Principe du moindre privilège : les utilisateurs travaillent avec un compte standard, pas administrateur. Les droits admin sont accordés au cas par cas, temporairement, via un processus de validation (PAM - Privileged Access Management). Désactiver les comptes inutilisés sous 30 jours." },
              { heading: "Verrouillage et sessions", detail: "Verrouillage automatique après 5-10 min d'inactivité (stratégie de groupe ou MDM). Désactiver les fonctions autorun/autoplay sur les périphériques USB. Chiffrer les emails sensibles (S/MIME ou PGP). Utiliser un écran de confidentialité (privacy screen) dans les espaces publics." },
            ],
            quiz: [
              { q: "BitLocker sert à :", opts: ["Gérer les mots de passe", "Chiffrer le disque dur", "Bloquer les sites web malveillants", "Scanner les virus"], a: 1 },
              { q: "Le principe du moindre privilège signifie :", opts: ["Donner tous les droits admin par défaut", "Accorder uniquement les droits nécessaires à chaque utilisateur", "Supprimer tous les droits des utilisateurs", "Partager les comptes administrateurs"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-3", title: "Sécuriser son smartphone professionnel", badge: "⭐",
        description: "Bonnes pratiques et solutions MDM pour la sécurité des appareils mobiles en entreprise.",
        cours: [
          {
            id: "c3-3-0", type: "text", title: "Sécurité mobile et MDM", duration: "6 min",
            content: [
              { heading: "Vecteurs d'attaque spécifiques au mobile", detail: "Applications malveillantes (sideloading, stores non officiels), réseaux WiFi malveillants, SMS/MMS malveillants (smishing), Bluetooth exploits, vol physique de l'appareil. Les smartphones professionnels accèdent à l'email, aux données cloud et parfois au réseau interne via VPN — leur compromission est critique." },
              { heading: "Configuration de sécurité minimale", detail: "PIN/biométrie fort (pas de schéma de déverrouillage). Chiffrement activé (par défaut iOS, à vérifier sur Android). Mises à jour automatiques activées. Applications uniquement depuis les stores officiels. VPN d'entreprise pour les accès aux ressources internes. Effacement à distance activé (Find My iPhone, Google Find My Device)." },
              { heading: "MDM (Mobile Device Management)", detail: "Une solution MDM (Microsoft Intune, Jamf, VMware Workspace ONE) permet à la DSI de : appliquer des politiques de sécurité à distance, déployer des applications, effacer le terminal à distance en cas de perte/vol, séparer les données pro et perso (conteneurisation). Incontournable en entreprise pour les appareils accédant aux données sensibles." },
            ],
            quiz: [
              { q: "Un MDM permet à la DSI de :", opts: ["Lire les messages personnels", "Appliquer des politiques et effacer le terminal à distance", "Bloquer l'utilisation personnelle", "Installer des logiciels espions"], a: 1 },
              { q: "Le sideloading consiste à :", opts: ["Charger son téléphone rapidement", "Installer des applications hors des stores officiels", "Synchroniser les données en arrière-plan", "Transférer des fichiers via Bluetooth"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     MODULE 5 — Navigation Internet sécurisée
  ───────────────────────────────────────────────────────────────────────── */
  {
    id: 4, emoji: "🌐", title: "Navigation Internet sécurisée",
    sub: "Protocoles, risques web et hygiène de navigation professionnelle",
    accent: "#34d399", accentDim: "rgba(52,211,153,0.08)", accentBorder: "rgba(52,211,153,0.20)",
    tag: "Web", xp: 90, color: "#34d399",
    sessions: [
      {
        id: "s4-0", title: "Reconnaître un site sécurisé (HTTPS)", badge: "🥉",
        description: "Comprendre TLS/HTTPS, les certificats et les indicateurs de sécurité dans le navigateur.",
        cours: [
          {
            id: "c4-0-0", type: "text", title: "HTTPS, TLS et certificats X.509", duration: "6 min",
            content: [
              { heading: "TLS 1.3 : chiffrement du transport", detail: "HTTPS = HTTP chiffré avec TLS (Transport Layer Security). TLS 1.3 supprime les algorithmes faibles (RC4, MD5, SHA-1, RSA key exchange) et réduit la latence avec un handshake en 1 RTT. Forward Secrecy via ECDHE : une session compromise ne compromet pas les sessions passées." },
              { heading: "Certificats X.509 et autorités de certification", detail: "Le certificat SSL/TLS lie une clé publique à un domaine, signé par une CA (Certificate Authority) de confiance. Types : DV (Domain Validation, rapide), OV (Organization Validation), EV (Extended Validation, barre verte — disparue dans Chrome). Vérifier : domaine exact, date d'expiration, CA de confiance." },
              { heading: "HTTPS ≠ site légitime", detail: "Erreur critique : HTTPS garantit le chiffrement de la communication, pas la légitimité du site. Un site de phishing peut avoir un certificat HTTPS valide (Let's Encrypt est gratuit et automatisé). Vérifier toujours l'URL complète, pas seulement la présence du cadenas." },
            ],
            quiz: [
              { q: "HTTPS garantit :", opts: ["Que le site est légitime", "Que la communication est chiffrée", "Que le site est sécurisé à 100%", "L'identité du propriétaire du site"], a: 1 },
              { q: "Un site de phishing peut-il avoir HTTPS ?", opts: ["Non, c'est impossible", "Oui, Let's Encrypt est gratuit", "Seulement s'il est très élaboré", "Non, les CA vérifient le contenu"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-1", title: "Les dangers des téléchargements", badge: "🥈",
        description: "Risques liés aux téléchargements et méthodes de vérification des fichiers.",
        cours: [
          {
            id: "c4-1-0", type: "text", title: "Vérification et sécurité des téléchargements", duration: "5 min",
            content: [
              { heading: "Vecteurs de distribution de malwares", detail: "Drive-by download : téléchargement automatique lors de la visite d'un site compromis (exploit kit ciblant les navigateurs non patchés). Logiciels crackés/piratés : 95% contiennent des malwares selon Cybereason. Fausses mises à jour : popup simulant une mise à jour Flash/Java/Chrome pour exécuter du code malveillant." },
              { heading: "Vérification des fichiers téléchargés", detail: "Hash cryptographique : vérifier le SHA-256 du fichier téléchargé avec celui publié par l'éditeur officiel. Signature numérique : vérifier que l'exécutable est signé par l'éditeur (propriétés → onglet Signatures numériques sous Windows). Analyse sandbox : soumettre les fichiers suspects à VirusTotal.com ou Any.run avant exécution." },
              { heading: "Bonnes pratiques de téléchargement", detail: "Télécharger uniquement depuis les sites officiels de l'éditeur. Éviter les sites de partage P2P, torrents, et sites de cracking. En entreprise : liste blanche des applications autorisées (AppLocker, WDAC). Sandboxer les pièces jointes avant ouverture (solutions : Proofpoint, Mimecast, Microsoft Defender for Office 365)." },
            ],
            quiz: [
              { q: "Un drive-by download se déclenche :", opts: ["Quand on clique sur 'Télécharger'", "Automatiquement lors de la visite d'un site compromis", "Uniquement sur Windows", "Quand on ouvre un email"], a: 1 },
              { q: "Pour vérifier l'intégrité d'un fichier téléchargé, on utilise :", opts: ["La taille du fichier", "Le hash SHA-256", "La date de modification", "Le nom du fichier"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-2", title: "Utilisation sécurisée du Wi-Fi public", badge: "🥇",
        description: "Risques des réseaux Wi-Fi non sécurisés et mesures de protection en déplacement.",
        cours: [
          {
            id: "c4-2-0", type: "text", title: "Risques Wi-Fi public et VPN", duration: "6 min",
            content: [
              { heading: "Attaques sur les réseaux Wi-Fi publics", detail: "Evil Twin / Rogue AP : l'attaquant crée un hotspot Wi-Fi avec le même nom (SSID) que le réseau légitime. Les appareils s'y connectent automatiquement. Man-in-the-Middle : l'attaquant intercepte tout le trafic non chiffré. ARP Spoofing : empoisonnement des tables ARP pour rediriger le trafic. Packet Sniffing : capture du trafic en clair (Wireshark, Aircrack-ng)." },
              { heading: "VPN d'entreprise : protection indispensable", detail: "Un VPN (Virtual Private Network) chiffre tout le trafic entre l'appareil et le serveur VPN de l'entreprise, rendant l'interception illisible sur les réseaux publics. Protocoles recommandés : WireGuard (performant, code minimal), IKEv2/IPSec (stable sur mobiles), OpenVPN. Activer le split tunneling avec prudence — préférer le tunnel intégral pour les connexions hors bureau." },
              { heading: "Bonnes pratiques en déplacement", detail: "Règle d'or : activer le VPN avant toute connexion sur un réseau non maîtrisé. Désactiver le Wi-Fi et Bluetooth quand non utilisés (évite les associations automatiques). Préférer 4G/5G au Wi-Fi public pour les données sensibles. Ne jamais accéder à des ressources professionnelles sans VPN actif depuis un réseau public." },
            ],
            quiz: [
              { q: "L'attaque 'Evil Twin' consiste à :", opts: ["Envoyer un email malveillant", "Créer un faux point d'accès Wi-Fi avec le même nom que le légitime", "Infecter un routeur légitime", "Bloquer l'accès internet"], a: 1 },
              { q: "L'usage du VPN sur Wi-Fi public permet de :", opts: ["Accélérer la connexion", "Chiffrer le trafic et se protéger du sniffing", "Obtenir une adresse IP locale", "Bypasser les firewalls"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-3", title: "Bonnes pratiques sur Internet", badge: "⭐",
        description: "Hygiène numérique quotidienne pour une navigation professionnelle sécurisée.",
        cours: [
          {
            id: "c4-3-0", type: "text", title: "Hygiène numérique au quotidien", duration: "5 min",
            content: [
              { heading: "Extensions de navigateur et vie privée", detail: "Utiliser des extensions de sécurité : uBlock Origin (bloqueur de publicités et trackers malveillants), HTTPS Everywhere (force HTTPS), Password Manager natif. Limiter les extensions installées : chaque extension a accès à tout ce que vous faites dans le navigateur. Vérifier les permissions demandées." },
              { heading: "Gestion des cookies et trackers", detail: "Cookies de session (légitimes, nécessaires à l'authentification) vs cookies tiers (suivi publicitaire cross-sites). Nettoyer régulièrement les cookies et l'historique (Ctrl+Shift+Delete). Navigateur dédié pour la navigation professionnelle, séparé du personnel. Mode incognito : cache la navigation locale mais pas du réseau." },
              { heading: "Réseaux sociaux et OSINT professionnel", detail: "Les informations publiées sur LinkedIn (organigramme, projets, outils utilisés) alimentent les attaques de spear phishing. Configurer les profils en 'connexions uniquement'. Ne pas publier d'informations sur des projets sensibles, des voyages professionnels ou des absences. Principe de minimisation : partager le minimum nécessaire." },
            ],
            quiz: [
              { q: "Le mode navigation privée/incognito :", opts: ["Rend anonyme sur internet", "Cache uniquement la navigation localement sur l'appareil", "Empêche tous les trackers", "Chiffre les communications"], a: 1 },
              { q: "Les informations publiées sur LinkedIn peuvent être utilisées pour :", opts: ["Des attaques DDoS", "Du spear phishing personnalisé", "Des attaques brute force", "Des injections SQL"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ─────────────────────────────────────────────────────────────────────────
     MODULE 6 — Protection des données
  ───────────────────────────────────────────────────────────────────────── */
  {
    id: 5, emoji: "🗄️", title: "Protection des données",
    sub: "RGPD, sauvegardes, partage sécurisé et politique d'entreprise",
    accent: "#fbbf24", accentDim: "rgba(251,191,36,0.08)", accentBorder: "rgba(251,191,36,0.20)",
    tag: "Data", xp: 110, color: "#fbbf24",
    sessions: [
      {
        id: "s5-0", title: "Données personnelles vs données professionnelles", badge: "🥉",
        description: "Comprendre les catégories de données, leur valeur et les obligations légales associées.",
        cours: [
          {
            id: "c5-0-0", type: "text", title: "Classification des données et RGPD", duration: "7 min",
            content: [
              { heading: "Catégories de données selon le RGPD", detail: "Données personnelles ordinaires : nom, email, IP, cookies. Données sensibles (article 9 RGPD) : santé, origine ethnique, convictions religieuses/politiques, données biométriques — traitement interdit sauf exceptions. Données professionnelles : secrets commerciaux, données clients B2B, propriété intellectuelle, données financières. Chaque catégorie nécessite des mesures de protection adaptées." },
              { heading: "Données professionnelles et secret des affaires", detail: "La loi française du 30 juillet 2018 protège le secret des affaires (correspondant à la directive européenne). Les données protégées incluent : processus de fabrication, stratégies commerciales, données R&D, listes de clients. Toute divulgation non autorisée peut entraîner des sanctions pénales (3 ans d'emprisonnement, 375 000€ d'amende)." },
              { heading: "Obligations RGPD pour les collaborateurs", detail: "Chaque collaborateur traitant des données personnelles est responsable de leur protection. Obligations : traiter les données uniquement dans le cadre de ses missions, ne pas les exporter sur des supports non autorisés, signaler toute violation à son responsable sous 72h (chaîne interne avant notification CNIL), respecter les durées de conservation définies." },
            ],
            quiz: [
              { q: "Les données de santé sont classifiées par le RGPD comme :", opts: ["Données ordinaires", "Données professionnelles", "Données sensibles (article 9)", "Données publiques"], a: 2 },
              { q: "Le secret des affaires protège notamment :", opts: ["Les données publiques", "Les stratégies commerciales et données R&D", "Les informations de presse", "Les données des salariés uniquement"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s5-1", title: "Sauvegardes de données", badge: "🥈",
        description: "Stratégies et architectures de sauvegarde pour garantir la continuité d'activité.",
        cours: [
          {
            id: "c5-1-0", type: "text", title: "Stratégie de sauvegarde 3-2-1 et au-delà", duration: "7 min",
            content: [
              { heading: "La règle 3-2-1", detail: "Règle fondamentale : 3 copies des données, sur 2 types de supports différents, avec 1 copie hors site. Exemple : données sur le poste + sauvegarde sur NAS local + sauvegarde cloud (AWS S3, Azure Blob, Backblaze B2). Évolution : règle 3-2-1-1-0 — 3 copies, 2 supports, 1 hors site, 1 copie offline (air-gapped), 0 erreur vérifié." },
              { heading: "Protection contre les ransomwares", detail: "Les ransomwares modernes ciblent activement les sauvegardes connectées au réseau. Sauvegarde offline (air-gapped) : déconnectée du réseau, inaccessible au ransomware. Sauvegarde immuable (immutable backup) : fichiers en lecture seule, impossibles à modifier ou supprimer. Solutions cloud : AWS S3 Object Lock, Azure Immutable Blob Storage." },
              { heading: "Tests de restauration", detail: "Une sauvegarde non testée n'est pas une sauvegarde. Tester la restauration complète mensuellement et la restauration partielle hebdomadairement. Documenter le RTO (Recovery Time Objective : temps de restauration) et RPO (Recovery Point Objective : perte de données maximale acceptable). Ces métriques définissent le niveau de service attendu après incident." },
            ],
            quiz: [
              { q: "La règle 3-2-1 signifie :", opts: ["3 disques durs, 2 NAS, 1 cloud", "3 copies, 2 supports différents, 1 hors site", "3 sauvegardes/jour, 2 semaines de rétention, 1 hors site", "3 serveurs, 2 datacenters, 1 cloud"], a: 1 },
              { q: "RTO (Recovery Time Objective) désigne :", opts: ["La fréquence des sauvegardes", "Le temps maximum de restauration acceptable", "La taille des données sauvegardées", "Le coût de la solution de sauvegarde"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s5-2", title: "Partage sécurisé des fichiers", badge: "🥇",
        description: "Solutions et bonnes pratiques pour le partage de fichiers sensibles en entreprise.",
        cours: [
          {
            id: "c5-2-0", type: "text", title: "Solutions de partage sécurisé", duration: "6 min",
            content: [
              { heading: "Risques du partage non sécurisé", detail: "Email non chiffré : les pièces jointes transitent en clair sur de nombreux serveurs. WeTransfer/Dropbox personnel : données stockées hors du périmètre de l'entreprise, sans contrôle sur les accès ni les durées de rétention. Clés USB : risque de perte, vol, infection. Chaque canal non maîtrisé est un vecteur de fuite de données." },
              { heading: "Solutions enterprise recommandées", detail: "SharePoint / OneDrive for Business : partage avec contrôle des droits, audit, MFA. Tresorit / Egnyte : chiffrement E2E avec contrôle total par l'entreprise. SFTP / SCP : transferts chiffrés pour les fichiers volumineux ou automatisés. Pour les documents très sensibles : IRM (Information Rights Management) permet de contrôler les droits même après envoi (Microsoft Purview, Adobe AIP)." },
              { heading: "Bonnes pratiques de partage", detail: "Principe du besoin d'en connaître : partager uniquement avec les personnes ayant un besoin légitime. Liens temporaires : configurer une date d'expiration sur tous les liens de partage. Chiffrement à la source pour les données confidentielles avant envoi (7-Zip AES-256, VeraCrypt). Traçabilité : auditer régulièrement qui a accès à quoi." },
            ],
            quiz: [
              { q: "L'IRM (Information Rights Management) permet de :", opts: ["Sauvegarder les fichiers", "Contrôler les droits d'accès sur un document même après son envoi", "Chiffrer le disque dur", "Scanner les emails entrants"], a: 1 },
              { q: "Pourquoi éviter les services de partage personnels (Dropbox perso) en entreprise ?", opts: ["Ils sont trop lents", "Les données sortent du périmètre de contrôle de l'entreprise", "Ils coûtent trop cher", "Ils ne supportent pas les gros fichiers"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s5-3", title: "Politique de sécurité de l'entreprise", badge: "⭐",
        description: "Comprendre et appliquer la PSSI : le cadre de référence de la sécurité organisationnelle.",
        cours: [
          {
            id: "c5-3-0", type: "text", title: "PSSI : Politique de Sécurité des Systèmes d'Information", duration: "7 min",
            content: [
              { heading: "Qu'est-ce que la PSSI ?", detail: "La PSSI est le document de référence qui définit les objectifs, les règles et les mesures de sécurité de l'organisation. Elle s'applique à l'ensemble des collaborateurs, prestataires et systèmes. Elle est approuvée par la direction et révisée annuellement. En cas d'incident, le non-respect de la PSSI engage la responsabilité personnelle du collaborateur." },
              { heading: "Composantes clés d'une PSSI", detail: "Charte informatique : règles d'utilisation des SI pour les utilisateurs (BYOD, usage personnel, réseaux sociaux). Politique de mots de passe : longueur, complexité, MFA obligatoire. Classification des données et mesures de protection associées. Plan de réponse aux incidents (IRP). Politique de télétravail et d'accès distant. Procédures d'habilitation et de révocation des accès." },
              { heading: "Responsabilités individuelles et sanctions", detail: "Chaque collaborateur est responsable de la sécurité des données auxquelles il accède. Obligations : respecter la charte informatique, signaler tout incident ou anomalie, ne pas contourner les mesures de sécurité (proxy, DLP). Sanctions possibles : avertissement, mise à pied, licenciement pour faute grave, voire poursuites pénales (article 323-1 du Code pénal pour l'accès frauduleux à un SI)." },
            ],
            quiz: [
              { q: "La PSSI s'applique à :", opts: ["Uniquement aux équipes IT", "L'ensemble des collaborateurs et prestataires", "Seulement aux dirigeants", "Aux nouveaux employés pendant 1 an"], a: 1 },
              { q: "L'article 323-1 du Code pénal sanctionne :", opts: ["Les retards de paiement", "L'accès frauduleux à un système informatique", "La divulgation de secrets industriels", "Le vol de matériel informatique"], a: 1 },
            ],
          },
        ],
      },
    ],
  },
];

const TOTAL_SESSIONS = PARCOURS.reduce((s, p) => s + p.sessions.length, 0);
const TOTAL_COURS = PARCOURS.reduce((s, p) => p.sessions.reduce((ss, sess) => ss + sess.cours.length, 0) + s, 0);
const TOTAL_XP = PARCOURS.reduce((s, p) => s + p.xp, 0);

/* ══════════════════════════════════════════════════════════════════════════════
   QUIZ FINAL — 20 questions couvrant tous les modules du niveau Débutant
   NOTE: accepte toutes les réponses (bonnes ou fausses) sans blocage
══════════════════════════════════════════════════════════════════════════════ */
const FINAL_QUIZ_QUESTIONS = [
  // Module 1 — Intro cybersécurité
  { q: "La triade CIA en cybersécurité signifie :", opts: ["Confidentialité, Intégrité, Disponibilité", "Contrôle, Identification, Autorisation", "Chiffrement, Intégrité, Authentification", "Confidentialité, Infrastructure, Accès"], a: 0, module: "Introduction à la cybersécurité" },
  { q: "RSSI signifie :", opts: ["Responsable Sécurité des Systèmes d'Information", "Réseau Sécurisé Système Informatique", "Registre de Sécurité des Services Internes", "Règlement de Sécurité des Systèmes d'Internet"], a: 0, module: "Introduction à la cybersécurité" },
  { q: "Un ransomware est un logiciel qui :", opts: ["Accélère l'ordinateur", "Chiffre les données et demande une rançon", "Protège les données sensibles", "Analyse les vulnérabilités réseau"], a: 1, module: "Introduction à la cybersécurité" },
  { q: "En cas de violation de données, le RGPD impose une notification à la CNIL dans :", opts: ["24h", "48h", "72h", "7 jours"], a: 2, module: "Introduction à la cybersécurité" },
  // Module 2 — Mots de passe
  { q: "Le credential stuffing exploite :", opts: ["Des mots du dictionnaire", "Des credentials leakés d'autres services", "Des mots de passe générés aléatoirement", "Des vulnérabilités système"], a: 1, module: "Gestion des mots de passe" },
  { q: "Selon le NIST SP 800-63B, quel est le principal critère de robustesse d'un mot de passe ?", opts: ["Les caractères spéciaux", "La longueur du mot de passe", "L'utilisation de majuscules", "Les chiffres en suffixe"], a: 1, module: "Gestion des mots de passe" },
  { q: "Le modèle de sécurité Zero-Knowledge dans un gestionnaire de mots de passe signifie :", opts: ["Le provider peut voir vos mots de passe en cas de besoin", "Le provider ne peut jamais déchiffrer vos données", "Aucun chiffrement n'est utilisé", "Les données sont stockées localement uniquement"], a: 1, module: "Gestion des mots de passe" },
  { q: "FIDO2/WebAuthn se distingue notamment par sa résistance au :", opts: ["Brute force", "Phishing", "SQL Injection", "DDoS"], a: 1, module: "Gestion des mots de passe" },
  // Module 3 — Phishing
  { q: "Le spear phishing se différencie du phishing classique car :", opts: ["Il cible les réseaux WiFi", "Il est ciblé et personnalisé", "Il utilise des SMS", "Il exploite des failles réseau"], a: 1, module: "Phishing & ingénierie sociale" },
  { q: "La 'fraude au président' est aussi connue sous le nom de :", opts: ["Ransomware Attack", "Business Email Compromise (BEC)", "DDoS ciblé", "SQL Injection"], a: 1, module: "Phishing & ingénierie sociale" },
  { q: "SPF, DKIM et DMARC permettent de vérifier :", opts: ["Le contenu du message", "L'authenticité de l'expéditeur email", "La taille de la pièce jointe", "La vitesse d'envoi"], a: 1, module: "Phishing & ingénierie sociale" },
  { q: "Face à un email suspect, la première action correcte est :", opts: ["Transférer à un collègue", "Cliquer pour vérifier si c'est vrai", "Signaler à l'équipe sécurité sans cliquer", "Le supprimer immédiatement"], a: 2, module: "Phishing & ingénierie sociale" },
  // Module 4 — Appareils
  { q: "Un zero-day est une vulnérabilité :", opts: ["Connue depuis 0 jour", "Inconnue du fabricant, sans patch disponible", "Patchée depuis moins d'un jour", "Sans score CVSS"], a: 1, module: "Sécurité des appareils" },
  { q: "La principale différence entre un antivirus traditionnel et un EDR est :", opts: ["Le prix", "L'EDR analyse les comportements, pas seulement les signatures", "L'antivirus est plus rapide", "L'EDR est réservé aux grandes entreprises"], a: 1, module: "Sécurité des appareils" },
  { q: "BitLocker est utilisé pour :", opts: ["Gérer les mots de passe", "Chiffrer le disque dur", "Bloquer les sites malveillants", "Scanner les virus"], a: 1, module: "Sécurité des appareils" },
  // Module 5 — Navigation
  { q: "HTTPS garantit uniquement :", opts: ["Que le site est légitime", "Que la communication est chiffrée", "Que le site est sécurisé à 100%", "L'identité du propriétaire du site"], a: 1, module: "Navigation Internet sécurisée" },
  { q: "L'attaque 'Evil Twin' consiste à :", opts: ["Envoyer un email malveillant", "Créer un faux point d'accès Wi-Fi avec le même nom que le légitime", "Infecter un routeur légitime", "Bloquer l'accès internet"], a: 1, module: "Navigation Internet sécurisée" },
  { q: "Le mode navigation privée/incognito :", opts: ["Rend anonyme sur internet", "Cache uniquement la navigation localement sur l'appareil", "Empêche tous les trackers", "Chiffre les communications"], a: 1, module: "Navigation Internet sécurisée" },
  // Module 6 — Protection données
  { q: "La règle de sauvegarde 3-2-1 signifie :", opts: ["3 disques durs, 2 NAS, 1 cloud", "3 copies, 2 supports différents, 1 hors site", "3 sauvegardes par jour, 2 semaines, 1 hors site", "3 serveurs, 2 datacenters, 1 cloud"], a: 1, module: "Protection des données" },
  { q: "La PSSI (Politique de Sécurité des SI) s'applique à :", opts: ["Uniquement aux équipes IT", "L'ensemble des collaborateurs et prestataires", "Seulement aux dirigeants", "Aux nouveaux employés pendant 1 an"], a: 1, module: "Protection des données" },
];

/* ══════════════════════════════════════════════════════════════════════════════
   STYLES — Thème dark professionnel
══════════════════════════════════════════════════════════════════════════════ */
const S = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');

:root {
  --bg: #060810;
  --surface: #0c0f1a;
  --surface2: #111520;
  --surface3: #161b28;
  --border: rgba(255,255,255,0.055);
  --border2: rgba(255,255,255,0.10);
  --border3: rgba(255,255,255,0.16);
  --text: #e8edf5;
  --text2: #9ba3b4;
  --text3: #5a6377;
  --accent: #22d3ee;
  --accent2: #a78bfa;
  --green: #34d399;
  --amber: #fbbf24;
  --red: #f87171;
  --r: 12px; --r-sm: 8px; --r-lg: 18px;
}

*,*::before,*::after { box-sizing: border-box; margin: 0; padding: 0; }
html { font-size: 16px; -webkit-font-smoothing: antialiased; }
body { font-family: 'Plus Jakarta Sans', sans-serif; background: var(--bg); color: var(--text); line-height: 1.5; }
button { cursor: pointer; border: none; outline: none; font-family: inherit; }
input, select { font-family: inherit; }
::-webkit-scrollbar { width: 3px; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
.serif { font-family: 'Instrument Serif', serif; }
.mono { font-family: 'JetBrains Mono', monospace; }

.app { display: flex; height: 100vh; overflow: hidden; }
.sidebar { width: 248px; min-width: 248px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; }
.content-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.topbar { height: 56px; min-height: 56px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); background: var(--bg); }
.page { flex: 1; overflow-y: auto; padding: 28px 32px; }

.logo-mark { width: 32px; height: 32px; border-radius: 9px; background: linear-gradient(135deg,#22d3ee,#a78bfa); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.nav-section-label { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--text3); padding: 0 14px; margin: 18px 0 5px; }
.nav-link { display: flex; align-items: center; gap: 9px; padding: 8px 14px; border-radius: var(--r-sm); font-size: 13px; font-weight: 500; color: var(--text2); cursor: pointer; transition: all .14s; margin: 1px 8px; white-space: nowrap; overflow: hidden; }
.nav-link:hover { background: var(--surface3); color: var(--text); }
.nav-link.active { background: rgba(34,211,238,0.09); color: var(--accent); font-weight: 600; }
.nav-sub { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 28px; border-radius: var(--r-sm); font-size: 12px; font-weight: 400; color: var(--text3); cursor: pointer; transition: all .13s; margin: 1px 8px; }
.nav-sub:hover { color: var(--text2); background: var(--surface2); }
.nav-sub.active { color: var(--text); font-weight: 600; }

.btn { display: inline-flex; align-items: center; justify-content: center; gap: 7px; padding: 9px 18px; border-radius: var(--r-sm); font-size: 13px; font-weight: 600; transition: all .15s; white-space: nowrap; }
.btn-xs { padding: 5px 12px; font-size: 12px; border-radius: 6px; gap: 5px; }
.btn-sm { padding: 7px 14px; font-size: 12px; gap: 6px; }
.btn-lg { padding: 12px 24px; font-size: 14px; gap: 8px; }
.btn-primary { background: var(--accent); color: #060810; font-weight: 700; }
.btn-primary:hover { background: #38e0f8; box-shadow: 0 4px 16px rgba(34,211,238,.25); }
.btn-primary:disabled { opacity: .3; cursor: not-allowed; }
.btn-ghost { background: transparent; color: var(--text2); border: 1px solid var(--border2); }
.btn-ghost:hover { background: var(--surface3); color: var(--text); border-color: var(--border3); }
.btn-subtle { background: rgba(255,255,255,.05); color: var(--text2); }
.btn-subtle:hover { background: rgba(255,255,255,.09); color: var(--text); }

.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); }
.card-inset { background: rgba(255,255,255,0.018); border: 1px solid var(--border); border-radius: var(--r-sm); }
.hoverable { transition: border-color .18s, box-shadow .18s, transform .18s; }
.hoverable:hover { border-color: var(--border2); box-shadow: 0 8px 32px rgba(0,0,0,.4); transform: translateY(-1px); }

.badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 600; letter-spacing: .03em; }
.badge-outline { border: 1px solid; background: transparent; }

.prog { height: 3px; background: rgba(255,255,255,.06); border-radius: 99px; overflow: hidden; }
.prog-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg,var(--accent),var(--accent2)); transition: width .9s cubic-bezier(.4,0,.2,1); }
.prog-sm { height: 2px; }

.kpi-label { font-size: 11px; font-weight: 500; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 10px; }
.kpi-value { font-size: 28px; font-weight: 300; color: var(--text); line-height: 1; margin-bottom: 4px; }
.kpi-sub { font-size: 12px; color: var(--text3); }

.ctab { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: var(--r-sm); font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all .15s; border: 1px solid transparent; text-align: left; width: 100%; background: transparent; color: var(--text2); }
.ctab:hover { background: var(--surface3); color: var(--text); }
.ctab.ct-on { background: rgba(34,211,238,0.07); border-color: rgba(34,211,238,0.18); color: var(--accent); }
.ctab.ct-done { color: var(--green); }

.qopt { width: 100%; padding: 13px 16px; background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: var(--r-sm); color: var(--text2); font-family: inherit; font-size: 14px; font-weight: 400; text-align: left; display: flex; align-items: center; gap: 12px; transition: all .16s; line-height: 1.45; }
.qopt:hover:not(:disabled) { background: rgba(34,211,238,.06); border-color: rgba(34,211,238,.2); color: var(--text); transform: translateX(2px); }
.qopt:disabled { cursor: not-allowed; }
.qopt.q-correct { background: rgba(52,211,153,.08)!important; border-color: rgba(52,211,153,.35)!important; color: #34d399!important; }
.qopt.q-wrong { background: rgba(248,113,113,.07)!important; border-color: rgba(248,113,113,.3)!important; color: #f87171!important; }
.qopt.q-selected-final { background: rgba(34,211,238,.08)!important; border-color: rgba(34,211,238,.3)!important; color: var(--accent)!important; }

.vid-wrap { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: var(--r); background: #0a0d17; }
.vid-wrap iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }

.inp { width: 100%; padding: 10px 14px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text); font-size: 13.5px; font-family: inherit; font-weight: 400; transition: border-color .15s; outline: none; }
.inp:focus { border-color: var(--accent); background: var(--surface3); box-shadow: 0 0 0 3px rgba(34,211,238,0.08); }
.inp::placeholder { color: var(--text3); }
.inp-label { font-size: 10.5px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 5px; display: block; }

.modal-bg { position: fixed; inset: 0; background: rgba(6,8,16,0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 9999; }
.drop-panel { position: absolute; top: calc(100% + 8px); background: var(--surface); border: 1px solid var(--border2); border-radius: var(--r); box-shadow: 0 16px 48px rgba(0,0,0,.5); z-index: 9999; overflow: hidden; animation: slideDown .18s ease; }
.sep { height: 1px; background: var(--border); }
.cp { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; background: rgba(255,255,255,.018); border: 1px solid var(--border); border-radius: var(--r-sm); transition: border-color .2s; }
.cp:hover { border-color: var(--border2); }
.cp-num { width: 22px; height: 22px; border-radius: 5px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-family: 'JetBrains Mono',monospace; font-size: 10px; font-weight: 500; }

.sess-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; transition: all .2s; cursor: pointer; }
.sess-card:hover:not(.locked) { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
.sess-card.locked { opacity: .35; cursor: not-allowed; pointer-events: none; }

.module-card { padding: 20px; border-radius: var(--r); background: var(--surface); border: 1px solid var(--border); cursor: pointer; transition: all .2s; position: relative; overflow: hidden; }
.module-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
.module-card .card-glow { position: absolute; top: -60px; right: -60px; width: 180px; height: 180px; border-radius: 50%; pointer-events: none; opacity: .35; filter: blur(50px); }

@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
@keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes timerW { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
@keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
@keyframes pop { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); } 100% { transform: scale(1); opacity: 1; } }
@keyframes finalPulse { 0%,100% { box-shadow: 0 0 0 0 rgba(251,191,36,0.3); } 50% { box-shadow: 0 0 0 8px rgba(251,191,36,0); } }

.au { animation: fadeUp .35s cubic-bezier(.4,0,.2,1) both; }
.as { animation: scaleIn .3s cubic-bezier(.4,0,.2,1) both; }
.d1 { animation-delay: .04s; } .d2 { animation-delay: .08s; } .d3 { animation-delay: .12s; } .d4 { animation-delay: .16s; } .d5 { animation-delay: .2s; }
.timer-w { animation: timerW .7s ease-in-out infinite; }
.do-shake { animation: shake .4s ease; }
.final-pulse { animation: finalPulse 2s ease-in-out infinite; }

.level-bar { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; border-radius: 99px; background: rgba(251,191,36,.08); border: 1px solid rgba(251,191,36,.2); font-size: 11px; font-weight: 600; color: #fbbf24; }

@media(max-width:900px) { .sidebar { display: none; } .page { padding: 18px; } }
`;

/* ══════════════════════════════════════════════════════════════════════════════
   ICONS
══════════════════════════════════════════════════════════════════════════════ */
const Ic = {
  shield:  (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  home:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  book:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  bar:     (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  layers:  (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>,
  trophy:  (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 21 16 21"/><line x1="12" y1="17" x2="12" y2="21"/><path d="M7 4H17l-1 7a5 5 0 0 1-5 5 5 5 0 0 1-5-5L7 4z"/><path d="M5 9H3a2 2 0 0 1-2-2V5h4"/><path d="M19 9h2a2 2 0 0 0 2-2V5h-4"/></svg>,
  lock:    (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  check:   (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  arrow:   (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  back:    (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  clock:   (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  star:    (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill={c} stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  user:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  bell:    (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  edit:    (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  zap:     (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
  logout:  (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  xmark:   (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  chevron: (d="down",c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points={d==="down"?"6 9 12 15 18 9":"6 15 12 9 18 15"}/></svg>,
  medal:   (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="15" r="6"/><path d="M8.56 2.75c4.37 6.03 6.02 9.42 8.03 17.72m2.54-15.38c-3.72 4.35-8.94 5.66-16.88 5.85m19.5 1.9c-3.5-.93-6.63-.82-8.94 0-2.58.92-5.01 2.86-7.44 6.32"/></svg>,
};

/* ══════════════════════════════════════════════════════════════════════════════
   FINAL QUIZ VIEW — 20 questions, accepte toutes réponses sans blocage
══════════════════════════════════════════════════════════════════════════════ */
function FinalQuizView({ onBack, onComplete, userName }) {
  const [qi, setQi] = useState(0);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("intro"); // intro | quiz | result
  const total = FINAL_QUIZ_QUESTIONS.length; // 20

  const score = FINAL_QUIZ_QUESTIONS.reduce((acc, q, i) => acc + (answers[i] === q.a ? 1 : 0), 0);
  const pct = Math.round(score / total * 100);

  const handlePick = (optIdx) => {
    // Enregistre la réponse (bonne ou fausse, on accepte tout)
    setAnswers(prev => ({ ...prev, [qi]: optIdx }));
    // Passe à la question suivante après 600ms (feedback visuel rapide)
    setTimeout(() => {
      if (qi < total - 1) {
        setQi(q => q + 1);
      } else {
        setPhase("result");
      }
    }, 600);
  };

  const restart = () => { setQi(0); setAnswers({}); setPhase("intro"); };

  // ─── INTRO ───
  if (phase === "intro") return (
    <div className="as" style={{ maxWidth: 600, margin: "0 auto" }}>
      <div className="card" style={{ padding: "36px 32px", borderColor: "rgba(251,191,36,0.25)", background: "linear-gradient(135deg,rgba(251,191,36,0.04),transparent)", textAlign: "center" }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🏆</div>
        <div className="serif" style={{ fontSize: 28, color: "var(--text)", marginBottom: 8, fontStyle: "italic" }}>Quiz Final — Niveau Débutant</div>
        <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 24, lineHeight: 1.65 }}>
          Ce quiz final couvre l'ensemble des 6 modules du niveau Débutant.<br/>
          <strong style={{ color: "var(--text2)" }}>20 questions</strong> · Pas de chronomètre · Toutes les réponses sont acceptées
        </p>

        {/* Modules couverts */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 28, textAlign: "left" }}>
          {PARCOURS.map(p => (
            <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 8, background: p.accentDim, border: `1px solid ${p.accentBorder}` }}>
              <span style={{ fontSize: 18 }}>{p.emoji}</span>
              <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text2)" }}>{p.title}</span>
              <span className="mono" style={{ marginLeft: "auto", fontSize: 11, color: p.accent }}>~3–4 q</span>
            </div>
          ))}
        </div>

        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button className="btn btn-primary btn-lg" onClick={() => setPhase("quiz")} style={{ minWidth: 200 }}>
            {Ic.arrow()} Commencer le quiz final
          </button>
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
        </div>
      </div>
    </div>
  );

  // ─── RESULT ───
  if (phase === "result") {
    const grade = pct >= 90 ? { l: "Excellent", c: "#34d399", e: "🌟" }
                : pct >= 70 ? { l: "Bien", c: "#22d3ee", e: "✅" }
                : pct >= 50 ? { l: "Passable", c: "#fbbf24", e: "📘" }
                : { l: "À retravailler", c: "#f87171", e: "💪" };

    // Grouper les résultats par module
    const byModule = {};
    FINAL_QUIZ_QUESTIONS.forEach((q, i) => {
      if (!byModule[q.module]) byModule[q.module] = { total: 0, correct: 0 };
      byModule[q.module].total++;
      if (answers[i] === q.a) byModule[q.module].correct++;
    });

    return (
      <div className="as" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="card" style={{ padding: "32px 28px" }}>
          {/* Header résultat */}
          <div style={{ textAlign: "center", paddingBottom: 24, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
            <div style={{ fontSize: 48, marginBottom: 10 }}>{grade.e}</div>
            <div className="serif" style={{ fontSize: 26, color: grade.c, marginBottom: 6, fontStyle: "italic" }}>{grade.l}</div>
            <div style={{ fontSize: 13, color: "var(--text3)" }}>
              Quiz Final Niveau Débutant{userName ? ` — ${userName}` : ""}
            </div>
          </div>

          {/* Score global */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 22 }}>
            {[
              { l: "Score", v: `${score}/${total}`, c: grade.c },
              { l: "Réussite", v: `${pct}%`, c: grade.c },
              { l: "Questions", v: total, c: "var(--text3)" },
            ].map(({ l, v, c }) => (
              <div key={l} style={{ padding: "14px 10px", borderRadius: 8, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", textAlign: "center" }}>
                <div className="mono" style={{ fontSize: 22, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Résultats par module */}
          <div style={{ marginBottom: 22 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Résultats par module</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {PARCOURS.map(p => {
                const m = byModule[p.title] || { total: 0, correct: 0 };
                const mpct = m.total > 0 ? Math.round(m.correct / m.total * 100) : 0;
                return (
                  <div key={p.id} style={{ padding: "10px 14px", borderRadius: 8, background: p.accentDim, border: `1px solid ${p.accentBorder}`, display: "flex", alignItems: "center", gap: 10 }}>
                    <span style={{ fontSize: 16, flexShrink: 0 }}>{p.emoji}</span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 12, fontWeight: 500, color: "var(--text2)", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.title}</div>
                      <div className="prog prog-sm"><div className="prog-fill" style={{ width: `${mpct}%`, background: `linear-gradient(90deg,${p.accent},${p.accent}88)` }} /></div>
                    </div>
                    <div className="mono" style={{ fontSize: 12, color: p.accent, flexShrink: 0, fontWeight: 500 }}>{m.correct}/{m.total}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Détail Q/R */}
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Détail des réponses</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5, maxHeight: 320, overflowY: "auto" }}>
              {FINAL_QUIZ_QUESTIONS.map((q, i) => {
                const ok = answers[i] === q.a;
                return (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10, padding: "9px 12px", borderRadius: 8, background: "rgba(255,255,255,.02)", border: `1px solid ${ok ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.12)"}` }}>
                    <div style={{ width: 20, height: 20, borderRadius: "50%", background: ok ? "rgba(52,211,153,.12)" : "rgba(248,113,113,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 1 }}>
                      {ok ? Ic.check("#34d399", 9) : <span style={{ color: "#f87171", fontSize: 9, fontWeight: 700 }}>✕</span>}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 11.5, color: "var(--text2)", lineHeight: 1.4, marginBottom: 2 }}>{i + 1}. {q.q}</div>
                      <div style={{ fontSize: 11, color: ok ? "#34d399" : "#f87171" }}>
                        {ok ? "✓ " : "✗ Votre rép. : "}{q.opts[answers[i] ?? 0]}
                      </div>
                      {!ok && <div style={{ fontSize: 11, color: "#34d399" }}>✓ Bonne rép. : {q.opts[q.a]}</div>}
                    </div>
                    <span style={{ fontSize: 9, color: "var(--text3)", flexShrink: 0, marginTop: 2 }}>{q.module.split(" ").slice(0,2).join(" ")}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => onComplete(score, pct, answers)}>
              {Ic.trophy("#060810")} Terminer le niveau
            </button>
            <button className="btn btn-ghost btn-lg" onClick={restart}>Recommencer</button>
            <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── QUIZ ───
  const q = FINAL_QUIZ_QUESTIONS[qi];
  const answered = answers[qi] !== undefined;
  const selectedAns = answers[qi];
  const p = PARCOURS.find(p => p.title === q.module);

  return (
    <div className="au" style={{ maxWidth: 600, margin: "0 auto" }}>
      <div className="card" style={{ padding: "24px", borderColor: p ? p.accentBorder : "var(--border)" }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 14 }}>{p?.emoji}</span>
              <span className="badge badge-outline" style={{ color: p?.accent || "var(--accent)", borderColor: p?.accentBorder || "var(--border2)", fontSize: 9 }}>{q.module}</span>
              <span style={{ fontSize: 10, color: "var(--text3)" }}>Quiz Final · Débutant</span>
            </div>
            {/* Progress bar questions */}
            <div style={{ display: "flex", gap: 3, flexWrap: "wrap" }}>
              {FINAL_QUIZ_QUESTIONS.map((_, i) => (
                <div key={i} style={{
                  height: 3, width: 22, borderRadius: 99,
                  background: answers[i] !== undefined
                    ? (answers[i] === FINAL_QUIZ_QUESTIONS[i].a ? "#34d399" : "#f87171")
                    : i === qi ? "rgba(255,255,255,.5)" : "rgba(255,255,255,.07)",
                  transition: "all .3s"
                }} />
              ))}
            </div>
          </div>
          <div className="mono" style={{ fontSize: 20, fontWeight: 300, color: p?.accent || "var(--accent)", marginLeft: 16, flexShrink: 0 }}>
            {qi + 1}<span style={{ fontSize: 13, color: "var(--text3)" }}>/{total}</span>
          </div>
        </div>

        <div className="sep" style={{ marginBottom: 18 }} />

        <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--text)", lineHeight: 1.6, marginBottom: 18 }}>{q.q}</h3>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = "qopt";
            // Affiche le feedback UNIQUEMENT après sélection
            if (answered) {
              if (i === q.a) cls += " q-correct";
              else if (i === selectedAns && i !== q.a) cls += " q-wrong";
            }
            return (
              <button key={i} className={cls}
                onClick={() => !answered && handlePick(i)}
                disabled={answered}
                style={{ borderRadius: 8, fontSize: 13 }}>
                <span className="mono" style={{
                  width: 24, height: 24, borderRadius: 5, flexShrink: 0,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 500,
                  background: "rgba(255,255,255,.06)", border: "1px solid var(--border2)", color: "var(--text3)"
                }}>
                  {["A","B","C","D"][i]}
                </span>
                {opt}
              </button>
            );
          })}
        </div>

        {/* Info bas */}
        <div style={{ marginTop: 16, paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>
            {Ic.check("#34d399")} {Object.keys(answers).length} réponses enregistrées
          </div>
          {answered && qi < total - 1 && (
            <button className="btn btn-subtle btn-xs" onClick={() => { setQi(q => q + 1); }}>
              Question suivante {Ic.arrow()}
            </button>
          )}
          {answered && qi === total - 1 && (
            <button className="btn btn-primary btn-xs" onClick={() => setPhase("result")}>
              Voir les résultats {Ic.arrow()}
            </button>
          )}
        </div>
      </div>

      <div style={{ marginTop: 10, textAlign: "center" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack}>Abandonner le quiz</button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   PROFILE MODAL
══════════════════════════════════════════════════════════════════════════════ */
function ProfileModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({ prenom: user.prenom||"", nom: user.nom||"", email: user.email||"", age: user.age||"", classe: user.classe||"" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="as" style={{ width: "100%", maxWidth: 460, margin: "0 16px", background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 16, padding: "28px 30px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(34,211,238,0.12)", border: "1px solid rgba(34,211,238,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {Ic.user("var(--accent)", 14)}
            </div>
            <span style={{ fontSize: 15, fontWeight: 600, color: "var(--text)" }}>Mon Profil</span>
          </div>
          <button className="btn btn-subtle btn-xs" style={{ borderRadius: "50%", padding: "6px" }} onClick={onClose}>
            {Ic.xmark("var(--text2)")}
          </button>
        </div>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 76, height: 76, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", boxShadow: "0 0 24px rgba(34,211,238,0.2)" }}>
            {Ic.user("var(--bg)", 32)}
          </div>
          <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>Avatar auto-généré</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div><label className="inp-label">Prénom</label><input className="inp" placeholder="Votre prénom" value={form.prenom} onChange={e => set("prenom", e.target.value)} /></div>
          <div><label className="inp-label">Nom</label><input className="inp" placeholder="Votre nom" value={form.nom} onChange={e => set("nom", e.target.value)} /></div>
          <div><label className="inp-label">Email</label><input className="inp" type="email" placeholder="Votre email" value={form.email} onChange={e => set("email", e.target.value)} /></div>
          <div><label className="inp-label">Âge</label><input className="inp" placeholder="Votre âge" value={form.age} onChange={e => set("age", e.target.value)} /></div>
          <div><label className="inp-label">Profession / Classe</label><input className="inp" placeholder="Ex: Développeur, Analyste SOC..." value={form.classe} onChange={e => set("classe", e.target.value)} /></div>
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
          <button className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: "center" }} onClick={() => onSave(form)}>
            {Ic.shield("var(--bg)", 14)} Sauvegarder
          </button>
          <button className="btn btn-ghost btn-lg" onClick={onClose}>Annuler</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   USER DROPDOWN
══════════════════════════════════════════════════════════════════════════════ */
function UserDropdown({ user, onEditProfile, onLogout }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  const displayName = user.prenom ? `${user.prenom} ${user.nom || ""}`.trim() : "Professionnel";
  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button onClick={() => setOpen(o => !o)} style={{ display: "flex", alignItems: "center", gap: 8, padding: "5px 12px 5px 5px", borderRadius: 8, background: "var(--surface2)", border: "1px solid var(--border2)", cursor: "pointer", transition: "all .15s" }}
        onMouseEnter={e => e.currentTarget.style.background = "var(--surface3)"}
        onMouseLeave={e => e.currentTarget.style.background = "var(--surface2)"}>
        <div style={{ width: 28, height: 28, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 10, fontWeight: 700, color: "var(--bg)", letterSpacing: ".02em" }}>
          {user.prenom && user.nom ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : user.prenom ? user.prenom.slice(0,2).toUpperCase() : user.email ? user.email.slice(0,2).toUpperCase() : "SC"}
        </div>
        <div style={{ textAlign: "left" }}>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", lineHeight: 1.1 }}>{displayName}</div>
          <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 500 }}>Niveau Débutant</div>
        </div>
        {Ic.chevron("down", "var(--text3)", 11)}
      </button>
      {open && (
        <div className="drop-panel" style={{ right: 0, width: 210, padding: "6px 0" }}>
          <div style={{ padding: "12px 16px 10px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ width: 44, height: 44, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", fontSize: 15, fontWeight: 700, color: "var(--bg)", letterSpacing: ".02em" }}>
              {user.prenom && user.nom ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : user.prenom ? user.prenom.slice(0,2).toUpperCase() : user.email ? user.email.slice(0,2).toUpperCase() : "SC"}
            </div>
            <div style={{ textAlign: "center", fontSize: 12.5, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>{user.prenom ? `${user.prenom} ${user.nom||""}`.trim() : "Professionnel"}</div>
            <div style={{ textAlign: "center", fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>{user.email || ""}</div>
          </div>
          <div style={{ padding: "6px 4px" }}>
            {[
              { icon: Ic.edit, label: "Modifier profil", action: () => { onEditProfile(); setOpen(false); }, color: "var(--text2)" },
              { icon: Ic.logout, label: "Déconnecter", action: () => { onLogout(); setOpen(false); }, color: "#f87171" },
            ].map(({ icon, label, action, color }) => (
              <button key={label} onClick={action} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 7, background: "transparent", color, fontSize: 13, fontWeight: 500, transition: "background .13s", textAlign: "left" }}
                onMouseEnter={e => e.currentTarget.style.background = "var(--surface2)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                {icon(color, 13)} {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   NOTIFICATION BELL
══════════════════════════════════════════════════════════════════════════════ */
function NotifBell({ notifications, readIds, onMarkRead, onMarkAllRead }) {
  const [open, setOpen] = useState(false);
  const ref = useRef();
  const unread = notifications.filter(n => !readIds.has(n.id)).length;
  useEffect(() => {
    const fn = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);
  const iconBg = { "🛡️": "rgba(34,211,238,0.15)", "⭐": "rgba(251,191,36,0.15)", "🏅": "rgba(167,139,250,0.15)", "🔓": "rgba(52,211,153,0.15)", "🏆": "rgba(249,115,22,0.15)" };
  return (
    <div style={{ position: "relative" }} ref={ref}>
      <button onClick={() => setOpen(o => !o)} style={{ width: 36, height: 36, borderRadius: 8, cursor: "pointer", background: unread ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)", border: `1px solid ${unread ? "rgba(251,191,36,0.28)" : "rgba(255,255,255,0.10)"}`, backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", position: "relative", transition: "all .15s" }}>
        {Ic.bell(unread ? "#fbbf24" : "var(--text2)")}
        {unread > 0 && <span style={{ position: "absolute", top: -5, right: -5, minWidth: 17, height: 17, borderRadius: 99, background: "linear-gradient(135deg,#ef4444,#f87171)", fontSize: 9, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", border: "1.5px solid var(--bg)", padding: "0 3px", boxShadow: "0 2px 8px rgba(239,68,68,0.4)" }}>{unread}</span>}
      </button>
      {open && (
        <div style={{ position: "absolute", top: "calc(100% + 10px)", right: 0, width: 340, background: "rgba(12,15,26,0.95)", backdropFilter: "blur(20px)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: 16, overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.6)", animation: "slideDown .18s ease", zIndex: 9999 }}>
          <div style={{ padding: "14px 18px 12px", borderBottom: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "linear-gradient(135deg,rgba(34,211,238,0.04),transparent)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>{Ic.bell("#fbbf24", 13)}</div>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text)" }}>Notifications</span>
              {unread > 0 && <span style={{ padding: "1px 7px", borderRadius: 99, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", fontSize: 10, fontWeight: 700, color: "#f87171" }}>{unread} nouveau{unread > 1 ? "x" : ""}</span>}
            </div>
            {unread > 0 && <button onClick={onMarkAllRead} style={{ background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.18)", borderRadius: 7, padding: "4px 10px", fontSize: 11, fontWeight: 600, color: "var(--accent)", cursor: "pointer" }}>Tout lire</button>}
          </div>
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {notifications.length === 0
              ? <div style={{ padding: "32px 20px", textAlign: "center" }}><div style={{ fontSize: 32, marginBottom: 10, opacity: .5 }}>🔔</div><div style={{ fontSize: 13, color: "var(--text3)" }}>Aucune notification</div></div>
              : notifications.map((n, idx) => {
                const isR = readIds.has(n.id);
                return (
                  <div key={n.id} onClick={() => onMarkRead(n.id)} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 18px", borderBottom: idx < notifications.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none", cursor: "pointer", background: isR ? "transparent" : "rgba(34,211,238,0.025)", transition: "background .14s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                    onMouseLeave={e => e.currentTarget.style.background = isR ? "transparent" : "rgba(34,211,238,0.025)"}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0, background: iconBg[n.icon] || "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.08)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>{n.icon}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: isR ? 400 : 600, color: isR ? "var(--text2)" : "var(--text)", marginBottom: 3, lineHeight: 1.35 }}>{n.title}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}><div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--text3)", opacity: .5 }} /><span style={{ fontSize: 11, color: "var(--text3)" }}>{n.time}</span></div>
                    </div>
                    {!isR && <div style={{ width: 8, height: 8, borderRadius: "50%", flexShrink: 0, marginTop: 5, background: "var(--accent)", boxShadow: "0 0 6px rgba(34,211,238,0.5)" }} />}
                  </div>
                );
              })}
          </div>
          <div style={{ padding: "10px 18px", borderTop: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.015)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>{notifications.length} notification{notifications.length > 1 ? "s" : ""} · SafeCyber</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MINI QUIZ (par cours)
══════════════════════════════════════════════════════════════════════════════ */
function MiniQuiz({ quiz, accent, onComplete }) {
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("quiz");
  const total = quiz.length;
  const score = quiz.reduce((a, q, i) => a + (answers[i] === q.a ? 1 : 0), 0);
  const pct = Math.round(score / total * 100);
  const passed = pct >= 50;
  const next = () => { if (qi < total - 1) { setQi(q => q + 1); setSel(null); } else setPhase("result"); };
  const pick = i => { if (sel !== null) return; setSel(i); setAnswers(p => ({ ...p, [qi]: i })); setTimeout(next, 900); };
  const q = quiz[qi];
  if (phase === "result") return (
    <div style={{ padding: "16px", background: passed ? "rgba(52,211,153,.05)" : "rgba(248,113,113,.05)", border: `1px solid ${passed ? "rgba(52,211,153,.2)" : "rgba(248,113,113,.18)"}`, borderRadius: 10, textAlign: "center" }}>
      <div style={{ fontSize: 24, marginBottom: 6 }}>{passed ? "✅" : "📘"}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: passed ? "#34d399" : "#f87171", marginBottom: 4 }}>{passed ? "Quiz validé" : "Score insuffisant"}</div>
      <div style={{ fontSize: 12, color: "var(--text3)", marginBottom: 12 }}>{score}/{total} ({pct}%)</div>
      {passed
        ? <button className="btn btn-xs" style={{ background: "rgba(52,211,153,.1)", color: "#34d399", border: "1px solid rgba(52,211,153,.2)" }} onClick={() => onComplete({ quiz, answers })}>Continuer {Ic.arrow("#34d399")}</button>
        : <button className="btn btn-xs btn-subtle" onClick={() => { setQi(0); setSel(null); setAnswers({}); setPhase("quiz"); }}>Réessayer</button>
      }
    </div>
  );
  return (
    <div style={{ padding: "16px", background: "rgba(255,255,255,.02)", border: "1px solid var(--border)", borderRadius: 10 }}>
      <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 10 }}>Mini Quiz — Q{qi + 1}/{total}</div>
      <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
        {quiz.map((_, i) => <div key={i} style={{ height: 2, flex: 1, borderRadius: 99, background: i < qi ? accent : i === qi ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.06)", transition: "all .3s" }} />)}
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 500, color: "var(--text)", marginBottom: 12, lineHeight: 1.55 }}>{q.q}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
        {q.opts.map((opt, i) => {
          let cls = "qopt";
          if (sel !== null) { if (i === q.a) cls += " q-correct"; else if (i === sel) cls += " q-wrong"; }
          return (
            <button key={i} className={cls} onClick={() => pick(i)} disabled={sel !== null} style={{ borderRadius: 8, fontSize: 13 }}>
              <span className="mono" style={{ width: 22, height: 22, borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, background: "rgba(255,255,255,.06)", border: "1px solid var(--border2)", color: "var(--text3)" }}>
                {["A","B","C","D"][i]}
              </span>
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   SESSION QUIZ (évaluation finale de session)
══════════════════════════════════════════════════════════════════════════════ */
function SessionQuizView({ session, parcours, onComplete, onBack }) {
  const allQ = session.cours.flatMap(c => c.quiz);
  const QT = 90;
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("quiz");
  const [t, setT] = useState(QT);
  const ref = useRef();
  const total = allQ.length;
  const score = allQ.reduce((a, q, i) => a + (answers[i] === q.a ? 1 : 0), 0);
  const pct = Math.round(score / total * 100);
  const passed = pct >= 60;
  const end = useCallback(() => { clearInterval(ref.current); setPhase("result"); }, []);
  const next = useCallback(() => { if (qi < total - 1) { setQi(q => q + 1); setSel(null); setT(QT); } else end(); }, [qi, total, end]);
  useEffect(() => {
    if (phase !== "quiz") return;
    ref.current = setInterval(() => setT(v => { if (v <= 1) { clearInterval(ref.current); next(); return QT; } return v - 1; }), 1000);
    return () => clearInterval(ref.current);
  }, [phase, next, qi]);
  const pick = i => { if (sel !== null) return; setSel(i); setAnswers(p => ({ ...p, [qi]: i })); setTimeout(next, 900); };
  const q = allQ[qi];
  const danger = t <= 15, warn = t <= 30 && !danger;
  const R = 20, C = 2 * Math.PI * R;
  if (phase === "result") return (
    <div className="as" style={{ maxWidth: 540, margin: "0 auto" }}>
      <div className="card" style={{ padding: "32px 28px" }}>
        <div style={{ textAlign: "center", paddingBottom: 24, borderBottom: "1px solid var(--border)", marginBottom: 24 }}>
          <div style={{ fontSize: 44, marginBottom: 12 }}>{passed ? "🏆" : "📘"}</div>
          <div className="serif" style={{ fontSize: 24, color: "var(--text)", marginBottom: 5, fontStyle: passed ? "italic" : "normal" }}>{passed ? "Session validée" : "Continuez vos efforts"}</div>
          <div style={{ fontSize: 12, color: "var(--text3)" }}>{passed ? "Vous pouvez accéder à la session suivante" : "Seuil requis : 60% minimum"}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
          {[{ l: "Score", v: `${score}/${total}`, c: parcours.accent }, { l: "Réussite", v: `${pct}%`, c: passed ? "#34d399" : "#fbbf24" }, { l: "Seuil", v: "60%", c: "var(--text3)" }].map(({ l, v, c }) => (
            <div key={l} style={{ padding: "14px 10px", borderRadius: 8, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", textAlign: "center" }}>
              <div className="mono" style={{ fontSize: 20, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
              <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 20 }}>
          {allQ.map((qq, i) => { const ok = answers[i] === qq.a; return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: "rgba(255,255,255,.02)", border: `1px solid ${ok ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.12)"}` }}>
              <div style={{ width: 18, height: 18, borderRadius: "50%", background: ok ? "rgba(52,211,153,.12)" : "rgba(248,113,113,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {ok ? Ic.check("#34d399", 9) : <span style={{ color: "#f87171", fontSize: 9, fontWeight: 700 }}>✕</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11.5, color: "var(--text2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{qq.q}</div>
                {!ok && <div style={{ fontSize: 11, color: parcours.accent, marginTop: 2 }}>{qq.opts[qq.a]}</div>}
              </div>
            </div>
          ); })}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {passed
            ? <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => onComplete({ score, total, allQ, answers, passed, sessionTitle: session.title, moduleTitle: parcours.title })}>{Ic.arrow()} Continuer</button>
            : <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => { setQi(0); setSel(null); setAnswers({}); setT(QT); setPhase("quiz"); }}>Réessayer</button>
          }
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
        </div>
      </div>
    </div>
  );
  return (
    <div className="au" style={{ maxWidth: 540, margin: "0 auto" }}>
      <div className="card" style={{ padding: "24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 9 }}>Évaluation finale — Q{qi + 1}/{total}</div>
            <div style={{ display: "flex", gap: 4 }}>
              {allQ.map((_, i) => <div key={i} style={{ height: 3, width: i === qi ? 24 : 14, borderRadius: 99, background: i < qi ? parcours.accent : i === qi ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.06)", transition: "all .3s" }} />)}
            </div>
          </div>
          <div className={danger ? "do-shake" : ""} style={{ position: "relative", width: 50, height: 50, marginLeft: 16 }}>
            <svg width="50" height="50" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="25" cy="25" r={R} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="3" />
              <circle cx="25" cy="25" r={R} fill="none" stroke={danger ? "#f87171" : warn ? "#fbbf24" : parcours.accent} strokeWidth="3" strokeDasharray={C} strokeDashoffset={C * (1 - t / QT)} strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear,stroke .3s" }} />
            </svg>
            <div className={`mono ${danger ? "timer-w" : ""}`} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, color: danger ? "#f87171" : warn ? "#fbbf24" : parcours.accent }}>{t}</div>
          </div>
        </div>
        <div className="sep" style={{ marginBottom: 18 }} />
        <h3 style={{ fontSize: 15, fontWeight: 500, color: "var(--text)", lineHeight: 1.6, marginBottom: 18 }}>{q.q}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = "qopt";
            if (sel !== null) { if (i === q.a) cls += " q-correct"; else if (i === sel) cls += " q-wrong"; }
            return (
              <button key={i} className={cls} onClick={() => pick(i)} disabled={sel !== null}>
                <span className="mono" style={{ width: 24, height: 24, borderRadius: 5, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 500, background: "rgba(255,255,255,.06)", border: "1px solid var(--border2)", color: "var(--text3)" }}>
                  {["A","B","C","D"][i]}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
        {danger && <div className="au" style={{ marginTop: 12, padding: "9px 12px", borderRadius: 7, background: "rgba(248,113,113,.06)", border: "1px solid rgba(248,113,113,.18)", color: "#f87171", fontSize: 12, textAlign: "center" }}>Passage automatique dans {t}s</div>}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   SESSION VIEW
══════════════════════════════════════════════════════════════════════════════ */
function SessionView({ parcours, session, completedCours, coursQuizDone, onMarkCours, onMarkCoursQuiz, onSessionQuiz, onBack, onCoursConsulted, onMiniQuizPersist }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [showMiniQuiz, setShowMiniQuiz] = useState(false);
  const cours = session.cours[activeIdx];
  const allRead = session.cours.every(c => completedCours.has(c.id));
  const readCount = session.cours.filter(c => completedCours.has(c.id)).length;
  const selectCours = (idx) => { setActiveIdx(idx); setShowMiniQuiz(false); onMarkCours(session.cours[idx].id); onCoursConsulted?.({ courseTitle: session.cours[idx].title, sessionTitle: session.title }); };
  const handleMiniQuizComplete = (payload) => {
    onMarkCoursQuiz(cours.id);
    setShowMiniQuiz(false);
    if (payload?.quiz && payload?.answers) {
      const questions = payload.quiz.map(q => ({ q: q.q, opts: q.opts, a: q.a }));
      const total = questions.length;
      const score = questions.reduce((a, q, i) => a + (payload.answers[i] === q.a ? 1 : 0), 0);
      onMiniQuizPersist?.({ sessionTitle: session.title, courseTitle: cours.title, questions, answersObj: payload.answers, score, total });
    }
  };
  return (
    <div className="au" style={{ maxWidth: 980, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22, fontSize: 12, color: "var(--text3)" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack} style={{ gap: 5 }}>{Ic.back()} Dashboard</button>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: parcours.color }}>{parcours.emoji} {parcours.title}</span>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: "var(--text2)", fontWeight: 500 }}>{session.title}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "256px 1fr", gap: 12, alignItems: "start" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card" style={{ padding: "16px", borderColor: parcours.accentBorder, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: 100, height: 100, borderRadius: "50%", background: `radial-gradient(circle,${parcours.accentDim},transparent 70%)`, transform: "translate(30px,-30px)", pointerEvents: "none" }} />
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 10, background: parcours.accentDim, border: `1px solid ${parcours.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{parcours.emoji}</div>
                <div>
                  <span className="badge badge-outline" style={{ color: parcours.accent, borderColor: parcours.accentBorder, fontSize: 9, marginBottom: 4, display: "block" }}>{parcours.tag}</span>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", lineHeight: 1.3 }}>{session.title}</div>
                </div>
              </div>
              <p style={{ fontSize: 11.5, color: "var(--text3)", lineHeight: 1.55, marginBottom: 10 }}>{session.description}</p>
              <div className="prog prog-sm"><div className="prog-fill" style={{ width: `${Math.round(readCount / session.cours.length * 100)}%`, background: `linear-gradient(90deg,${parcours.accent},${parcours.accent}88)` }} /></div>
              <div style={{ fontSize: 10.5, color: "var(--text3)", marginTop: 5 }}>{readCount}/{session.cours.length} cours consultés</div>
            </div>
          </div>
          <div className="card" style={{ padding: "10px 8px" }}>
            <div style={{ fontSize: 9.5, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".08em", padding: "0 6px", marginBottom: 7 }}>Contenus</div>
            {session.cours.map((c, idx) => {
              const done = completedCours.has(c.id);
              const quizDone = coursQuizDone.has(c.id);
              const isAct = activeIdx === idx;
              return (
                <button key={c.id} className={`ctab ${isAct ? "ct-on" : ""} ${done && !isAct ? "ct-done" : ""}`} onClick={() => selectCours(idx)}>
                  <div style={{ width: 26, height: 26, borderRadius: 7, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: quizDone ? "rgba(52,211,153,.1)" : done ? `${parcours.accentDim}` : "rgba(255,255,255,.04)", border: `1px solid ${quizDone ? "rgba(52,211,153,.25)" : done ? parcours.accentBorder : "var(--border)"}`, fontSize: 11 }}>
                    {quizDone ? Ic.check("#34d399", 10) : c.type === "video" ? "▶" : "▤"}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
                      <span style={{ padding: "1px 5px", borderRadius: 4, fontSize: 9, fontWeight: 600, background: c.type === "video" ? "rgba(248,113,113,.1)" : "rgba(167,139,250,.1)", color: c.type === "video" ? "#f87171" : "var(--accent2)" }}>{c.type === "video" ? "Vidéo" : "Lecture"}</span>
                      <span style={{ fontSize: 10, color: "var(--text3)" }}>{c.duration}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
          {allRead
            ? <button className="btn btn-primary" style={{ justifyContent: "center", borderRadius: 10, fontSize: 13 }} onClick={onSessionQuiz}>Évaluation finale {Ic.arrow()}</button>
            : <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", fontSize: 11.5, color: "var(--text3)", textAlign: "center" }}>{Ic.lock("var(--text3)", 11)} Consultez tous les cours pour débloquer</div>
          }
        </div>
        <div>
          <div className="card" style={{ overflow: "hidden" }}>
            <div style={{ padding: "18px 22px 14px", borderBottom: "1px solid var(--border)", background: `linear-gradient(135deg,${parcours.accentDim},transparent)`, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", top: 0, right: 0, width: 160, height: 160, borderRadius: "50%", background: `radial-gradient(circle,${parcours.accentDim},transparent 70%)`, transform: "translate(60px,-60px)", pointerEvents: "none" }} />
              <div style={{ position: "relative" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span className="badge badge-outline" style={{ color: parcours.accent, borderColor: parcours.accentBorder, fontSize: 9 }}>{parcours.tag}</span>
                      <span style={{ display: "flex", alignItems: "center", gap: 3, fontSize: 11, color: "var(--text3)" }}>{Ic.clock()} {cours.duration}</span>
                      {completedCours.has(cours.id) && <span style={{ fontSize: 11, color: "#34d399", display: "flex", alignItems: "center", gap: 3 }}>{Ic.check("#34d399")} Consulté</span>}
                      {coursQuizDone.has(cours.id) && <span style={{ fontSize: 11, color: "#34d399" }}>· Quiz ✓</span>}
                    </div>
                    <h2 style={{ fontSize: 17, fontWeight: 600, color: "var(--text)", lineHeight: 1.35 }}>{cours.title}</h2>
                  </div>
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button className="btn btn-subtle btn-xs" onClick={() => setActiveIdx(i => Math.max(0, i - 1))} disabled={activeIdx === 0}>{Ic.back()} Préc.</button>
                    <button className="btn btn-subtle btn-xs" onClick={() => selectCours(Math.min(session.cours.length - 1, activeIdx + 1))} disabled={activeIdx === session.cours.length - 1}>Suiv. {Ic.arrow()}</button>
                  </div>
                </div>
              </div>
            </div>
            <div style={{ padding: "22px" }}>
              {cours.type === "video" ? (
                <div style={{ marginBottom: 16 }}>
                  <div className="vid-wrap" style={{ marginBottom: 14 }}>
                    <iframe src={cours.videoUrl} title={cours.title} allowFullScreen allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" />
                  </div>
                  <div style={{ padding: "12px 14px", borderRadius: 9, background: "rgba(248,113,113,.04)", border: "1px solid rgba(248,113,113,.1)" }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: "#f87171", textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 4 }}>À propos</div>
                    <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.65 }}>{cours.description}</p>
                  </div>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 9, marginBottom: 16 }}>
                  {cours.content.map((block, i) => (
                    <div key={i} className={`cp au d${i + 1}`}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div className="cp-num" style={{ background: parcours.accentDim, border: `1px solid ${parcours.accentBorder}`, color: parcours.accent }}>{String(i + 1).padStart(2, "0")}</div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{block.heading}</span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, paddingLeft: 32 }}>{block.detail || block.body}</p>
                    </div>
                  ))}
                </div>
              )}
              {!completedCours.has(cours.id) && (
                <div style={{ marginBottom: 14 }}>
                  <button className="btn btn-xs" style={{ background: parcours.accentDim, color: parcours.accent, border: `1px solid ${parcours.accentBorder}` }} onClick={() => onMarkCours(cours.id)}>
                    {Ic.check(parcours.accent)} Marquer comme consulté
                  </button>
                </div>
              )}
              {completedCours.has(cours.id) && !coursQuizDone.has(cours.id) && !showMiniQuiz && (
                <div style={{ padding: "12px 14px", borderRadius: 9, background: "rgba(255,255,255,.02)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 2 }}>Quiz de vérification</div>
                    <div style={{ fontSize: 11.5, color: "var(--text3)" }}>{cours.quiz.length} questions — validez votre compréhension</div>
                  </div>
                  <button className="btn btn-xs btn-primary" onClick={() => setShowMiniQuiz(true)}>Démarrer {Ic.arrow()}</button>
                </div>
              )}
              {showMiniQuiz && !coursQuizDone.has(cours.id) && <MiniQuiz quiz={cours.quiz} accent={parcours.accent} onComplete={handleMiniQuizComplete} />}
              {coursQuizDone.has(cours.id) && (
                <div style={{ padding: "10px 14px", borderRadius: 9, background: "rgba(52,211,153,.05)", border: "1px solid rgba(52,211,153,.18)", display: "flex", alignItems: "center", gap: 9 }}>
                  {Ic.check("#34d399")} <div style={{ fontSize: 13, fontWeight: 500, color: "#34d399" }}>Quiz de cours validé</div>
                </div>
              )}
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 11.5, color: "var(--text3)" }}>Contenu {activeIdx + 1} / {session.cours.length}</span>
                {activeIdx < session.cours.length - 1 && <button className="btn btn-subtle btn-xs" onClick={() => selectCours(activeIdx + 1)}>Suivant {Ic.arrow()}</button>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════════════════════════ */
export default function DashboardProDebutant({ onNavigateToPro, onNavigate, initialUser }) {
  const [user, setUser] = useState(
    initialUser || (() => {
      try { const s = localStorage.getItem("safecyber_user"); return s ? JSON.parse(s) : { prenom: "", nom: "", email: "", age: "", classe: "" }; } catch { return { prenom: "", nom: "", email: "", age: "", classe: "" }; }
    })()
  );
  const [completedSessions, setCompletedSessions] = useState(new Set());
  const [completedCours, setCompletedCours] = useState(new Set());
  const [coursQuizDone, setCoursQuizDone] = useState(new Set());
  const [finalQuizDone, setFinalQuizDone] = useState(false);
  const [finalQuizScore, setFinalQuizScore] = useState(null);
  const [view, setView] = useState({ s: "dash", pIdx: null, sessionId: null });
  const [readNotifIds, setReadNotifIds] = useState(new Set());
  const [expandedParcours, setExpandedParcours] = useState(new Set([0]));
  const [showProfile, setShowProfile] = useState(false);
  const [activeNav, setActiveNav] = useState("dash");
  const { enrollInSession, onCoursConsulted, onSessionComplete, onFinalQuizComplete } = useDashboardBDD({ profil: "PROFESSIONNEL", niveau: "DEBUTANT" });
  const [backendSessionIdByOrdre, setBackendSessionIdByOrdre] = useState({});

  useEffect(() => {
    api.get("/api/sessions?niveau=DEBUTANT&profil=PROFESSIONNEL")
      .then(res => {
        const list = Array.isArray(res.data) ? res.data : [];
        const map = {};
        for (const s of list) {
          if (s?.ordre != null && s?.id != null) map[s.ordre] = s.id;
        }
        setBackendSessionIdByOrdre(map);
      })
      .catch(() => {});
  }, []);

  const completedCoursCount = [...completedCours].length;
  const xp = completedSessions.size * 30 + [...coursQuizDone].length * 5 + (finalQuizDone ? 150 : 0);
  const pct = Math.round(completedSessions.size / TOTAL_SESSIONS * 100);

  const isSessionUnlocked = useCallback((pIdx, sIdx) => {
    if (pIdx === 0 && sIdx === 0) return true;
    if (sIdx === 0) return PARCOURS[pIdx - 1].sessions.some(s => completedSessions.has(s.id));
    return completedSessions.has(PARCOURS[pIdx].sessions[sIdx - 1].id);
  }, [completedSessions]);

  const allSessionsDone = completedSessions.size === TOTAL_SESSIONS;

  const notifications = useMemo(() => {
    const all = [
      { id: "n0", icon: "🛡️", title: `Bienvenue${user.prenom ? ", " + user.prenom : ""} sur SafeCyber !`, time: "Maintenant", cond: true },
      { id: "n1", icon: "⭐", title: "Commencez votre première session", time: "Il y a 1 min", cond: completedSessions.size === 0 },
      { id: "n2", icon: "🏅", title: "Badge débloqué — Félicitations !", time: "Il y a 2 min", cond: completedSessions.size >= 1 },
      { id: "n3", icon: "🔓", title: "Nouvelle session disponible", time: "Il y a 5 min", cond: completedSessions.size >= 1 },
      { id: "n4", icon: "🏆", title: "Mi-parcours atteint — Continuez !", time: "Il y a 10 min", cond: completedSessions.size >= Math.ceil(TOTAL_SESSIONS / 2) },
      { id: "n5", icon: "🎯", title: "Quiz Final débloqué — Testez vos connaissances !", time: "Il y a 1 min", cond: allSessionsDone && !finalQuizDone },
    ];
    return all.filter(n => n.cond);
  }, [completedSessions.size, allSessionsDone, finalQuizDone]);

  const go = (s, pIdx = null, sessionId = null) => setView({ s, pIdx, sessionId });
  const currentP = view.pIdx !== null ? PARCOURS[view.pIdx] : null;
  const currentS = currentP ? currentP.sessions.find(s => s.id === view.sessionId) : null;

  const flatSessionIndex = useMemo(() => {
    if (!view.sessionId) return -1;
    let idx = 0;
    for (const p of PARCOURS) {
      for (const s of p.sessions) {
        if (s.id === view.sessionId) return idx;
        idx++;
      }
    }
    return -1;
  }, [view.sessionId]);

  useEffect(() => {
    if (view.s !== "session" || flatSessionIndex < 0) return;
    const backendId = backendSessionIdByOrdre?.[flatSessionIndex + 1];
    if (backendId != null) enrollInSession(backendId);
  }, [view.s, view.sessionId, flatSessionIndex, backendSessionIdByOrdre, enrollInSession]);

  const completeSession = () => { setCompletedSessions(p => { const n = new Set(p); n.add(view.sessionId); return n; }); go("dash"); };
  const completeSessionQuiz = (payload) => {
    setCompletedSessions(p => { const n = new Set(p); n.add(view.sessionId); return n; });
    go("dash");
    if (payload?.passed && payload?.answers && payload?.allQ) {
      const questions = payload.allQ.map(qq => ({ q: qq.q, opts: qq.opts, a: qq.a }));
      onSessionComplete({
        sessionTitle: `${payload.moduleTitle} — ${payload.sessionTitle}`,
        questions,
        answersObj: payload.answers,
        score: payload.score,
        total: payload.total,
      });
    }
  };
  const markCours = id => setCompletedCours(p => { const n = new Set(p); n.add(id); return n; });
  const markCoursQuiz = id => setCoursQuizDone(p => { const n = new Set(p); n.add(id); return n; });
  const toggleExpand = id => setExpandedParcours(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  const handleFinalQuizComplete = (score, pct, answersObj) => {
    setFinalQuizDone(true);
    setFinalQuizScore({ score, pct });
    go("dash");
    if (answersObj) {
      const questions = FINAL_QUIZ_QUESTIONS.map(q => ({ q: q.q, opts: q.opts, a: q.a }));
      onFinalQuizComplete({
        sessionTitle: "Quiz Final — Pro Débutant",
        questions,
        answersObj,
        score,
        total: questions.length,
      });
    }
  };

  const nextSession = useMemo(() => {
    for (let pIdx = 0; pIdx < PARCOURS.length; pIdx++)
      for (let sIdx = 0; sIdx < PARCOURS[pIdx].sessions.length; sIdx++)
        if (!completedSessions.has(PARCOURS[pIdx].sessions[sIdx].id) && isSessionUnlocked(pIdx, sIdx))
          return { pIdx, sessionId: PARCOURS[pIdx].sessions[sIdx].id, isFirst: completedSessions.size === 0 };
    return null;
  }, [completedSessions, isSessionUnlocked]);

  const displayName = user.prenom ? `${user.prenom} ${user.nom || ""}`.trim() : (user.email ? user.email.split("@")[0] : "Professionnel");
  const userInitials = user.prenom && user.nom ? `${user.prenom[0]}${user.nom[0]}`.toUpperCase() : user.prenom ? user.prenom.slice(0,2).toUpperCase() : user.email ? user.email.slice(0,2).toUpperCase() : "SC";
  const saveUser = (u) => { setUser(u); try { localStorage.setItem("safecyber_user", JSON.stringify(u)); } catch {} };

  const NAV_ITEMS = [
    { id: "dash", label: "Tableau de bord", icon: Ic.home },
    { id: "sessions", label: "Sessions", icon: Ic.book },
    { id: "modules", label: "Modules", icon: Ic.layers },
    { id: "achievements", label: "Achievements", icon: Ic.trophy },
    { id: "analytiques", label: "Analytiques", icon: Ic.bar },
  ];

  return (
    <>
      <style>{S}</style>
      {showProfile && <ProfileModal user={user} onSave={u => { saveUser(u); setShowProfile(false); }} onClose={() => setShowProfile(false)} />}

      <div className="app">
        {/* ═══ SIDEBAR ═══ */}
        <nav className="sidebar">
          <div style={{ padding: "18px 16px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="logo-mark">{Ic.shield()}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", letterSpacing: "-.01em" }}>SafeCyber</div>
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 1 }}>Academy · Débutant</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
            <div className="nav-section-label">Général</div>
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <div key={id} className={`nav-link ${activeNav === id ? "active" : ""}`} onClick={() => { setActiveNav(id); go("dash"); }}>
                {Icon(activeNav === id ? "var(--accent)" : "currentColor")} {label}
              </div>
            ))}

            {/* ─── Quiz Final entrée sidebar ─── */}
            {allSessionsDone && (
              <div className={`nav-link ${view.s === "finalquiz" ? "active" : ""}`}
                style={{ background: finalQuizDone ? "rgba(52,211,153,0.08)" : "rgba(251,191,36,0.08)", borderLeft: `3px solid ${finalQuizDone ? "#34d399" : "#fbbf24"}`, marginLeft: 8, paddingLeft: 11 }}
                onClick={() => go("finalquiz")}>
                <span style={{ fontSize: 14 }}>🏆</span>
                <span style={{ fontSize: 12.5, color: finalQuizDone ? "#34d399" : "#fbbf24", fontWeight: 600 }}>Quiz Final</span>
                {finalQuizDone
                  ? <span className="mono" style={{ marginLeft: "auto", fontSize: 10, color: "#34d399" }}>{finalQuizScore?.pct}%</span>
                  : <span style={{ marginLeft: "auto", width: 7, height: 7, borderRadius: "50%", background: "#fbbf24", boxShadow: "0 0 6px rgba(251,191,36,0.6)" }} />
                }
              </div>
            )}

            <div className="sep" style={{ margin: "10px 14px" }} />

            <div className="nav-section-label">Parcours</div>
            {PARCOURS.map((p, pIdx) => {
              const pUnlocked = pIdx === 0 || PARCOURS[pIdx - 1].sessions.some(s => completedSessions.has(s.id));
              const exp = expandedParcours.has(p.id);
              const pDone = p.sessions.every(s => completedSessions.has(s.id));
              return (
                <div key={p.id}>
                  <div className="nav-link" style={{ opacity: pUnlocked ? 1 : .35, cursor: pUnlocked ? "pointer" : "not-allowed" }} onClick={() => pUnlocked && toggleExpand(p.id)}>
                    <span style={{ fontSize: 14, color: pUnlocked ? p.accent : "var(--text3)", flexShrink: 0 }}>{pUnlocked ? p.emoji : "🔒"}</span>
                    <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", fontSize: 12.5 }}>{p.title}</span>
                    <span className="mono" style={{ fontSize: 10, color: "var(--text3)" }}>{p.sessions.filter(s => completedSessions.has(s.id)).length}/{p.sessions.length}</span>
                    {pDone ? Ic.check("#34d399", 11) : pUnlocked ? Ic.chevron(exp ? "up" : "down", "var(--text3)", 11) : null}
                  </div>
                  {exp && pUnlocked && p.sessions.map((sess, sIdx) => {
                    const sDone = completedSessions.has(sess.id);
                    const sUnlocked = isSessionUnlocked(pIdx, sIdx);
                    const isAct = view.sessionId === sess.id;
                    return (
                      <div key={sess.id} className={`nav-sub ${isAct ? "active" : ""}`}
                        style={{ opacity: sUnlocked ? 1 : .4, cursor: sUnlocked ? "pointer" : "not-allowed" }}
                        onClick={() => sUnlocked && go("session", pIdx, sess.id)}>
                        <span style={{ fontSize: 11, flexShrink: 0 }}>{sDone ? Ic.check("#34d399", 10) : sUnlocked ? "▸" : Ic.lock("var(--text3)", 10)}</span>
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }}>{sess.title}</span>
                        <span className="mono" style={{ fontSize: 9, color: "var(--text3)", flexShrink: 0 }}>{sess.cours.length}c</span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>

          {/* Niveaux */}
          <div style={{ padding: "8px 8px 0" }}>
            <div className="nav-section-label" style={{ padding: "0 6px", marginBottom: 6 }}>Mes niveaux</div>
            {[
              { label: "Débutant", emoji: "🌱", route: null, color: "#22d3ee" },
              { label: "Intermédiaire", emoji: "⚡", route: "/DashboardProIntermediare", color: "#a78bfa" },
              { label: "Expert", emoji: "🔥", route: "/DashboardProExpert", color: "#f87171" },
            ].map(({ label, emoji, route, color }) => {
              const isCur = !route;
              const isLocked = label !== "Débutant" && !(allSessionsDone && finalQuizDone);
              return (
                <div key={label}
                  onClick={() => { if (!isCur && !isLocked && onNavigate) onNavigate(route); }}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 7, marginBottom: 2, cursor: isCur || isLocked ? "default" : "pointer", background: isCur ? "rgba(34,211,238,0.08)" : "transparent", border: isCur ? "1px solid rgba(34,211,238,0.18)" : "1px solid transparent", opacity: isLocked ? 0.4 : 1, transition: "all .14s" }}
                  onMouseEnter={e => { if (!isCur && !isLocked) e.currentTarget.style.background = "var(--surface3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = isCur ? "rgba(34,211,238,0.08)" : "transparent"; }}>
                  <span style={{ fontSize: 13 }}>{isLocked ? "🔒" : emoji}</span>
                  <span style={{ flex: 1, fontSize: 12.5, fontWeight: isCur ? 600 : 400, color: isCur ? color : "var(--text2)" }}>{label}</span>
                  {isCur && <span style={{ fontSize: 9, fontWeight: 700, color, padding: "1px 6px", borderRadius: 99, background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.2)" }}>Actuel</span>}
                  {!isCur && !isLocked && Ic.arrow(color, 11)}
                  {isLocked && <span style={{ fontSize: 9, color: "var(--text3)" }}>Verrouillé</span>}
                </div>
              );
            })}
          </div>
          <div className="sep" style={{ margin: "8px 14px" }} />

          <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 9, background: "rgba(255,255,255,.04)", cursor: "pointer", transition: "background .15s" }}
              onClick={() => setShowProfile(true)}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.07)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.04)"}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 700, color: "var(--bg)", letterSpacing: ".03em" }}>{userInitials}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>{Ic.star("#fbbf24")} <span style={{ color: "#fbbf24", fontWeight: 500 }}>{xp}</span> XP</div>
              </div>
              {Ic.edit("var(--text3)", 12)}
            </div>
          </div>
        </nav>

        {/* ═══ CONTENT ═══ */}
        <div className="content-area">
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {view.s !== "dash" && <button className="btn btn-subtle btn-xs" style={{ marginRight: 4 }} onClick={() => go("dash")}>{Ic.back()}</button>}
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  {view.s === "dash" && "Tableau de bord — Niveau Débutant"}
                  {view.s === "session" && currentS?.title}
                  {view.s === "sessquiz" && `Évaluation — ${currentS?.title}`}
                  {view.s === "finalquiz" && "🏆 Quiz Final — Niveau Débutant"}
                </span>
                {view.s === "dash" && <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: 10 }}>{completedSessions.size}/{TOTAL_SESSIONS} sessions complétées</span>}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(34,211,238,.07)", border: "1px solid rgba(34,211,238,.14)", fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>{pct}%</div>
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(251,191,36,.06)", border: "1px solid rgba(251,191,36,.14)", fontSize: 12, fontWeight: 600, color: "#fbbf24", display: "flex", alignItems: "center", gap: 5 }}>{Ic.star("#fbbf24")} {xp} XP</div>
              <NotifBell notifications={notifications} readIds={readNotifIds} onMarkRead={id => setReadNotifIds(s => new Set([...s, id]))} onMarkAllRead={() => setReadNotifIds(new Set(notifications.map(n => n.id)))} />
              <UserDropdown user={user} onEditProfile={() => setShowProfile(true)} onLogout={() => { try { localStorage.removeItem("safecyber_user"); } catch {} if (onNavigate) onNavigate("/login"); else setUser({ prenom: "", nom: "", email: "", age: "", classe: "" }); }} />
            </div>
          </header>

          <main className="page">

            {/* ─── DASHBOARD ─── */}
            {view.s === "dash" && (
              <>
                {/* KPI */}
                <div className="au" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
                  {[
                    { l: "Sessions complétées", v: completedSessions.size, sub: `/ ${TOTAL_SESSIONS}`, c: "var(--accent)", d: "d1" },
                    { l: "Progression", v: `${pct}%`, sub: "du parcours", c: "var(--accent2)", d: "d2" },
                    { l: "XP accumulés", v: xp, sub: `total`, c: "#fbbf24", d: "d3" },
                    { l: "Cours consultés", v: completedCoursCount, sub: `/ ${TOTAL_COURS} cours`, c: "#34d399", d: "d4" },
                  ].map(({ l, v, sub, c, d }) => (
                    <div key={l} className={`card hoverable ${d}`} style={{ padding: "18px 20px" }}>
                      <div className="kpi-label">{l}</div>
                      <div className="mono kpi-value" style={{ color: c }}>{v}</div>
                      <div className="kpi-sub">{sub}</div>
                    </div>
                  ))}
                </div>

                {/* Progress track */}
                <div className="card au d2" style={{ padding: "20px 22px", marginBottom: 18 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>Progression du parcours</div>
                      <div style={{ fontSize: 12, color: "var(--text3)" }}>Chaque session se déverrouille après validation de la précédente</div>
                    </div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 300, color: "var(--accent)" }}>{pct}%</div>
                  </div>
                  <div className="prog" style={{ marginBottom: 16 }}><div className="prog-fill" style={{ width: `${pct}%` }} /></div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    {PARCOURS.map((p, pIdx) => {
                      const pUnlocked = pIdx === 0 || PARCOURS[pIdx - 1].sessions.some(s => completedSessions.has(s.id));
                      const pDone = p.sessions.every(s => completedSessions.has(s.id));
                      const pCur = pUnlocked && !pDone;
                      return (
                        <div key={p.id} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: pUnlocked ? "pointer" : "default" }} onClick={() => pUnlocked && go("session", pIdx, p.sessions[0].id)}>
                          <div style={{ width: 32, height: 32, borderRadius: "50%", background: pDone ? "rgba(52,211,153,.1)" : pCur ? p.accentDim : "rgba(255,255,255,.04)", border: `1.5px solid ${pDone ? "rgba(52,211,153,.4)" : pCur ? p.accentBorder : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, transition: "all .35s" }}>
                            {pDone ? Ic.check("#34d399", 11) : <span style={{ color: pUnlocked ? p.accent : "var(--text3)" }}>{pUnlocked ? p.emoji : "🔒"}</span>}
                          </div>
                          <div style={{ fontSize: 9.5, color: pDone ? "#34d399" : pCur ? p.accent : "var(--text3)", fontWeight: pDone || pCur ? 600 : 400, textAlign: "center", maxWidth: 60, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {p.title.split(" ").slice(0, 2).join(" ")}
                          </div>
                        </div>
                      );
                    })}
                    {/* Quiz final dans la track */}
                    <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: allSessionsDone ? "pointer" : "default", opacity: allSessionsDone ? 1 : .3 }} onClick={() => allSessionsDone && go("finalquiz")}>
                      <div className={allSessionsDone && !finalQuizDone ? "final-pulse" : ""} style={{ width: 32, height: 32, borderRadius: "50%", background: finalQuizDone ? "rgba(52,211,153,.1)" : allSessionsDone ? "rgba(251,191,36,.1)" : "rgba(255,255,255,.04)", border: `1.5px solid ${finalQuizDone ? "rgba(52,211,153,.4)" : allSessionsDone ? "rgba(251,191,36,.4)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, transition: "all .35s" }}>
                        {finalQuizDone ? Ic.check("#34d399", 11) : <span>🏆</span>}
                      </div>
                      <div style={{ fontSize: 9.5, color: finalQuizDone ? "#34d399" : allSessionsDone ? "#fbbf24" : "var(--text3)", fontWeight: allSessionsDone ? 600 : 400, textAlign: "center", maxWidth: 60 }}>Quiz Final</div>
                    </div>
                  </div>
                </div>

                {/* Hero banner */}
                {nextSession && !allSessionsDone && (
                  <div className="card au d3" style={{ padding: "18px 22px", marginBottom: 18, borderColor: "rgba(34,211,238,.12)", background: "rgba(34,211,238,.03)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>
                        {completedSessions.size === 0 ? "Commencez votre formation" : "Reprenez votre progression"}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--text3)" }}>
                        {PARCOURS[nextSession.pIdx].title} — {PARCOURS[nextSession.pIdx].sessions.find(s => s.id === nextSession.sessionId)?.title}
                      </div>
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => go("session", nextSession.pIdx, nextSession.sessionId)}>
                      {completedSessions.size === 0 ? "Démarrer" : "Continuer"} {Ic.arrow()}
                    </button>
                  </div>
                )}

                {/* ─── QUIZ FINAL BANNER — affiché quand toutes sessions complétées ─── */}
                {allSessionsDone && (
                  <div className="card au d3" style={{ padding: "20px 24px", marginBottom: 18, borderColor: finalQuizDone ? "rgba(52,211,153,.25)" : "rgba(251,191,36,.28)", background: finalQuizDone ? "rgba(52,211,153,.03)" : "rgba(251,191,36,.04)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                      <div style={{ width: 48, height: 48, borderRadius: 12, background: finalQuizDone ? "rgba(52,211,153,.12)" : "rgba(251,191,36,.12)", border: `1px solid ${finalQuizDone ? "rgba(52,211,153,.3)" : "rgba(251,191,36,.3)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                        {finalQuizDone ? "✅" : "🏆"}
                      </div>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 700, color: finalQuizDone ? "#34d399" : "#fbbf24", marginBottom: 3 }}>
                          {finalQuizDone ? `Quiz Final complété — ${finalQuizScore?.score}/20 (${finalQuizScore?.pct}%)` : "Quiz Final disponible !"}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text3)" }}>
                          {finalQuizDone
                            ? "Niveau Débutant entièrement validé — Passez au niveau Intermédiaire"
                            : "Toutes les sessions sont complétées — Testez l'ensemble de vos connaissances en 20 questions"}
                        </div>
                      </div>
                    </div>
                    {!finalQuizDone
                      ? <button className="btn btn-lg" style={{ background: "#fbbf24", color: "#060810", fontWeight: 700 }} onClick={() => go("finalquiz")}>
                          {Ic.trophy("#060810")} Commencer le Quiz Final
                        </button>
                      : <div>
                          {onNavigateToPro && (
                            <button className="btn btn-primary btn-sm" onClick={onNavigateToPro}>
                              Niveau Intermédiaire {Ic.arrow()}
                            </button>
                          )}
                        </div>
                    }
                  </div>
                )}

                {/* Sessions grid */}
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text3)", marginBottom: 12 }}>
                  Sessions de formation
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
                  {PARCOURS.map((p, pIdx) =>
                    p.sessions.map((sess, sIdx) => {
                      const sUnlocked = isSessionUnlocked(pIdx, sIdx);
                      const sDone = completedSessions.has(sess.id);
                      const coursRead = sess.cours.filter(c => completedCours.has(c.id)).length;
                      const quizzed = sess.cours.filter(c => coursQuizDone.has(c.id)).length;
                      const cpct = Math.round(coursRead / sess.cours.length * 100);
                      const isCur = sUnlocked && !sDone;
                      return (
                        <div key={sess.id}
                          className={`module-card ${!sUnlocked ? "locked" : ""} au d${(sIdx % 4) + 1}`}
                          style={{ borderColor: sDone ? "rgba(52,211,153,.18)" : isCur ? p.accentBorder : "var(--border)" }}
                          onClick={() => sUnlocked && go("session", pIdx, sess.id)}>
                          <div className="card-glow" style={{ background: p.accent }} />
                          <div style={{ position: "relative" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ width: 40, height: 40, borderRadius: 10, background: p.accentDim, border: `1px solid ${p.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                                  {!sUnlocked ? "🔒" : sDone ? Ic.check("#34d399", 16) : p.emoji}
                                </div>
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                                    <span className="badge badge-outline" style={{ color: p.accent, borderColor: p.accentBorder, fontSize: 9 }}>{p.tag}</span>
                                    {isCur && <span className="badge" style={{ background: "rgba(34,211,238,.08)", color: "var(--accent)", fontSize: 9 }}>Actif</span>}
                                    <span style={{ fontSize: 10.5, color: "var(--text3)" }}>{sess.cours.length} contenus</span>
                                  </div>
                                  <div className="level-bar" style={{ fontSize: 10 }}>Débutant 🌱</div>
                                </div>
                              </div>
                              {sDone && <div style={{ width: 22, height: 22, borderRadius: "50%", background: "rgba(52,211,153,.1)", border: "1px solid rgba(52,211,153,.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{Ic.check("#34d399", 10)}</div>}
                            </div>
                            <h3 style={{ fontSize: 13.5, fontWeight: 600, color: sUnlocked ? "var(--text)" : "var(--text3)", marginBottom: 4, lineHeight: 1.35 }}>{sess.title}</h3>
                            <p style={{ fontSize: 11.5, color: "var(--text3)", lineHeight: 1.55, marginBottom: 12 }}>{!sUnlocked ? "Complétez la session précédente pour débloquer." : sess.description}</p>
                            {sUnlocked && (
                              <>
                                <div style={{ display: "flex", gap: 5, marginBottom: 10, flexWrap: "wrap" }}>
                                  {sess.cours.filter(c => c.type === "video").length > 0 && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(248,113,113,.08)", color: "#f87171" }}>▶ {sess.cours.filter(c => c.type === "video").length} vidéo</span>}
                                  {sess.cours.filter(c => c.type === "text").length > 0 && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(167,139,250,.08)", color: "var(--accent2)" }}>▤ {sess.cours.filter(c => c.type === "text").length} lecture</span>}
                                  {quizzed > 0 && <span style={{ padding: "1.5px 7px", borderRadius: 5, fontSize: 9.5, fontWeight: 600, background: "rgba(52,211,153,.08)", color: "#34d399" }}>✓ {quizzed}/{sess.cours.length} quiz</span>}
                                </div>
                                <div className="prog prog-sm" style={{ marginBottom: 4 }}><div className="prog-fill" style={{ width: `${cpct}%`, background: `linear-gradient(90deg,${p.accent},${p.accent}88)` }} /></div>
                                <div style={{ fontSize: 10, color: "var(--text3)", marginBottom: 6 }}>{coursRead}/{sess.cours.length} contenus</div>
                              </>
                            )}
                            <div className="sep" style={{ marginBottom: 10 }} />
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                              <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>{Ic.book()} {sess.cours.length} contenus</div>
                              {sDone
                                ? <div style={{ fontSize: 11.5, color: "#34d399", fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}>{Ic.check("#34d399")} Complétée</div>
                                : sUnlocked
                                ? <button className="btn btn-xs" style={{ background: p.accentDim, color: p.accent, border: `1px solid ${p.accentBorder}` }} onClick={e => { e.stopPropagation(); go("session", pIdx, sess.id); }}>
                                    {coursRead === 0 ? "Démarrer" : "Continuer"} {Ic.arrow(p.accent)}
                                  </button>
                                : <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>{Ic.lock()} Verrouillée</div>
                              }
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Completion banner */}
                {allSessionsDone && finalQuizDone && (
                  <div className="card as" style={{ padding: "28px 32px", marginTop: 18, borderColor: "rgba(52,211,153,.2)", background: "rgba(52,211,153,.03)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                          <div style={{ fontSize: 28 }}>✅</div>
                          <div className="serif" style={{ fontSize: 24, color: "var(--text)", fontStyle: "italic" }}>Parcours Débutant accompli</div>
                        </div>
                        <p style={{ fontSize: 13, color: "var(--text3)" }}>Toutes sessions + Quiz Final validés · {xp} XP accumulés · Score final {finalQuizScore?.pct}%</p>
                      </div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: 8, background: "rgba(52,211,153,.08)", border: "1px solid rgba(52,211,153,.2)", fontSize: 13, fontWeight: 600, color: "#34d399" }}>
                          {Ic.trophy("#34d399")} Niveau Intermédiaire débloqué
                        </div>
                        {onNavigateToPro && (
                          <button className="btn btn-primary btn-sm" onClick={onNavigateToPro}>
                            Passer au niveau Intermédiaire {Ic.arrow()}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ─── SESSION ─── */}
            {view.s === "session" && currentP && currentS && (
              <SessionView
                parcours={currentP} session={currentS}
                completedCours={completedCours} coursQuizDone={coursQuizDone}
                onMarkCours={markCours} onMarkCoursQuiz={markCoursQuiz}
                onSessionQuiz={() => go("sessquiz", view.pIdx, view.sessionId)}
                onBack={() => go("dash")}
                onCoursConsulted={onCoursConsulted}
                onMiniQuizPersist={onSessionComplete}
              />
            )}

            {/* ─── SESSION QUIZ ─── */}
            {view.s === "sessquiz" && currentP && currentS && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                  <button className="btn btn-subtle btn-xs" onClick={() => go("session", view.pIdx, view.sessionId)}>{Ic.back()} Retour au cours</button>
                  <span style={{ fontSize: 12, color: "var(--text3)" }}>
                    {currentS.cours.reduce((a, c) => a + c.quiz.length, 0)} questions · 90s · Seuil 60%
                  </span>
                </div>
                <SessionQuizView session={currentS} parcours={currentP} onComplete={completeSessionQuiz} onBack={() => go("session", view.pIdx, view.sessionId)} />
              </>
            )}

            {/* ─── QUIZ FINAL ─── */}
            {view.s === "finalquiz" && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 22 }}>
                  <button className="btn btn-subtle btn-xs" onClick={() => go("dash")}>{Ic.back()} Retour au dashboard</button>
                  <span style={{ fontSize: 12, color: "#fbbf24", fontWeight: 600 }}>🏆 Quiz Final · 20 questions · Niveau Débutant</span>
                  {finalQuizDone && finalQuizScore && (
                    <span className="mono" style={{ fontSize: 12, color: "#34d399", marginLeft: "auto" }}>
                      Meilleur score : {finalQuizScore.score}/20 ({finalQuizScore.pct}%)
                    </span>
                  )}
                </div>
                <FinalQuizView
                  onBack={() => go("dash")}
                  onComplete={handleFinalQuizComplete}
                  userName={user.prenom ? `${user.prenom} ${user.nom || ""}`.trim() : null}
                />
              </>
            )}

          </main>
        </div>
      </div>
    </>
  );
}
