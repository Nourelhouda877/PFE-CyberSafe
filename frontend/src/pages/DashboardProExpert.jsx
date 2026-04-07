import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import api from "../api/axios";
import useDashboardBDD from "../hooks/useDashboardBDD";

/* ══════════════════════════════════════════════════════════════════════════════
   DATA — 6 Modules → 24 Cours (Niveau Expert Professionnel)
══════════════════════════════════════════════════════════════════════════════ */
const PARCOURS = [
  /* ────────────────────────────────────────────────────────────────────────
     MODULE 1 — Pentesting et éthique
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 0, emoji: "🎯", title: "Pentesting et éthique",
    sub: "Tests d'intrusion, exploitation éthique et cadre légal du hacking offensif",
    accent: "#f87171", accentDim: "rgba(248,113,113,0.08)", accentBorder: "rgba(248,113,113,0.22)",
    tag: "OffSec", xp: 130, color: "#f87171",
    sessions: [
      {
        id: "s0-0", title: "Introduction au pentesting", badge: "🥉",
        description: "Méthodologies, phases et cadres de référence du test d'intrusion professionnel.",
        cours: [
          {
            id: "c0-0-0", type: "video", title: "Qu'est-ce qu'un pentest professionnel ?", duration: "8 min",
            videoUrl: "https://www.youtube.com/embed/2_lswM1S264",
            description: "Présentation complète du test d'intrusion : phases PTES, types de tests (black/grey/white box) et livrables attendus.",
            quiz: [
              { q: "Un test black-box simule :", opts: ["Un administrateur interne", "Un attaquant externe sans connaissance du SI", "Un auditeur avec accès root", "Un développeur de l'application"], a: 1 },
              { q: "La phase de reconnaissance dans un pentest est appelée :", opts: ["Exploitation", "OSINT / Footprinting", "Reporting", "Persistence"], a: 1 },
            ],
          },
          {
            id: "c0-0-1", type: "text", title: "Méthodologies PTES, OSSTMM et OWASP Testing Guide", duration: "7 min",
            content: [
              { heading: "PTES — Penetration Testing Execution Standard", detail: "PTES définit 7 phases : Pre-engagement (scope, règles d'engagement, NDA), Intelligence Gathering (OSINT), Threat Modeling, Vulnerability Analysis, Exploitation, Post-Exploitation, Reporting. C'est le standard de facto pour structurer un engagement de pentest. Chaque phase produit des livrables documentés et une trace d'audit." },
              { heading: "OSSTMM — Open Source Security Testing Methodology Manual", detail: "OSSTMM mesure la sécurité opérationnelle réelle via des métriques quantitatives (RAV — Risk Assessment Values). Couvre 5 canaux : Humain, Physique, Wireless, Télécommunications, Réseaux. Approche scientifique qui différencie les contrôles actifs (protection réelle) des contrôles passifs (conformité papier). Certifications associées : CPTE, CPTC." },
              { heading: "Rapport de pentest : structure et livrables", detail: "Un rapport professionnel comporte : résumé exécutif (risque business pour la direction, sans jargon technique), résumé technique (vulnérabilités par criticité CVSS, remediation roadmap), détail des findings (titre, CVSS score, preuve technique/PoC, impact, recommandation, référence CVE/CWE). Niveaux CVSS : Critical (9.0-10.0), High (7.0-8.9), Medium (4.0-6.9), Low (0.1-3.9)." },
            ],
            quiz: [
              { q: "Le score CVSS 'Critical' correspond à :", opts: ["4.0 - 6.9", "7.0 - 8.9", "9.0 - 10.0", "Tout score > 5.0"], a: 2 },
              { q: "La phase Post-Exploitation dans PTES vise à :", opts: ["Écrire le rapport final", "Mesurer l'impact réel d'une compromission (pivot, persistance, exfiltration)", "Scanner les ports", "Collecter des informations OSINT"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-1", title: "Types d'attaques avancées", badge: "🥈",
        description: "Techniques d'exploitation avancées : privilege escalation, lateral movement, persistence.",
        cours: [
          {
            id: "c0-1-0", type: "video", title: "Exploitation avancée — techniques offensives", duration: "9 min",
            videoUrl: "https://www.youtube.com/embed/3Kq1MIfTWCE",
            description: "Demonstration des techniques d'attaque avancées : buffer overflow, ROP chains, exploits kernel et techniques d'évasion AV.",
            quiz: [
              { q: "Un buffer overflow exploite :", opts: ["Une mauvaise configuration DNS", "L'absence de validation des limites d'un buffer mémoire", "Une faille dans le protocole TLS", "Une injection SQL"], a: 1 },
              { q: "Le mouvement latéral (lateral movement) désigne :", opts: ["L'attaque d'un serveur extérieur", "La propagation de l'accès initial vers d'autres systèmes du réseau interne", "L'escalade vers root", "L'exfiltration de données"], a: 1 },
            ],
          },
          {
            id: "c0-1-1", type: "text", title: "Privilege Escalation, Lateral Movement et Persistence", duration: "8 min",
            content: [
              { heading: "Privilege Escalation — Linux et Windows", detail: "Linux PrivEsc : SUID/SGID binaries (find / -perm -4000), sudo misconfigurations (sudo -l), kernel exploits (uname -r → recherche CVE), cron jobs writables, path hijacking. Windows PrivEsc : token impersonation (SeImpersonatePrivilege → Potato attacks), unquoted service paths, DLL hijacking, AlwaysInstallElevated, Pass-the-Hash. Outil : WinPEAS / LinPEAS — automatisent la reconnaissance des vecteurs de PrivEsc." },
              { heading: "Lateral Movement — techniques MITRE ATT&CK", detail: "Pass-the-Hash (T1550.002) : réutilisation du hash NTLM sans connaître le mot de passe en clair. Pass-the-Ticket (T1550.003) : utilisation de tickets Kerberos volés (Golden/Silver Ticket). PSExec / WMI / WinRM : exécution distante via protocoles légitimes. BloodHound / SharpHound : cartographie des chemins d'attaque dans Active Directory — identifie les comptes permettant d'atteindre Domain Admin." },
              { heading: "Persistence — maintien de l'accès", detail: "Persistence techniques : backdoors Web (WebShell PHP/ASPX), scheduled tasks (Windows), cron jobs (Linux), registry Run keys (HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run), service installation, SSH authorized_keys injection, DLL sideloading. C2 (Command & Control) frameworks : Cobalt Strike (commercial), Sliver, Havoc (open-source). Frameworks offensifs détectés par les EDR modernes — nécessite du custom C2." },
            ],
            quiz: [
              { q: "BloodHound est utilisé pour :", opts: ["Scanner les ports ouverts", "Cartographier les chemins d'attaque vers Domain Admin dans Active Directory", "Analyser le trafic réseau", "Détecter les malwares"], a: 1 },
              { q: "Pass-the-Hash permet de s'authentifier :", opts: ["Avec un mot de passe en clair volé", "Avec le hash NTLM sans connaître le mot de passe", "Via une faille Kerberos uniquement", "Uniquement sur Linux"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-2", title: "Kali Linux et Metasploit", badge: "🥇",
        description: "Maîtrise des outils offensifs professionnels : Kali, Metasploit Framework et arsenal offensif.",
        cours: [
          {
            id: "c0-2-0", type: "video", title: "Metasploit Framework — guide pratique", duration: "10 min",
            videoUrl: "https://www.youtube.com/embed/TCPyoWHy4eA",
            description: "Utilisation professionnelle de Metasploit : msfconsole, modules exploit/payload, meterpreter et post-exploitation.",
            quiz: [
              { q: "Dans Metasploit, 'meterpreter' est :", opts: ["Un scanner de ports", "Un payload avancé permettant la post-exploitation en mémoire", "Un module d'escalade de privilèges", "Un outil de sniffing"], a: 1 },
              { q: "La commande 'use auxiliary/scanner/portscan/tcp' dans msfconsole permet de :", opts: ["Lancer un exploit", "Scanner les ports TCP d'une cible", "Générer un rapport", "Chiffrer la connexion"], a: 1 },
            ],
          },
          {
            id: "c0-2-1", type: "text", title: "Arsenal offensif Kali Linux", duration: "7 min",
            content: [
              { heading: "Reconnaissance : Nmap, Shodan, theHarvester", detail: "Nmap — scan avancé : nmap -sV -sC -O -p- --script vuln <target> (détection services + scripts vulnérabilité). Shodan : moteur de recherche d'appareils connectés — recherche de services exposés, banners, certificats. Syntax Shodan : 'org:\"Company Name\" port:22 country:FR'. theHarvester : collecte d'adresses email, sous-domaines, IP via sources publiques (LinkedIn, Google, Shodan, HaveIBeenPwned)." },
              { heading: "Exploitation web : Burp Suite Pro et sqlmap", detail: "Burp Suite Professional : proxy d'interception HTTP/HTTPS, scanner actif de vulnérabilités web, Intruder (fuzzing), Repeater (modification manuelle de requêtes), Collaborator (SSRF/blind injection detection). sqlmap : automatisation de l'exploitation SQLi — sqlmap -u 'http://target.com/page?id=1' --dbs --dump --technique=BEUST --level=5 --risk=3. Nikto : scanner de vulnérabilités web (vhost misconfig, outdated software, default credentials)." },
              { heading: "Password Attacks : Hashcat et John the Ripper", detail: "Hashcat : mode d'attaque par GPU — wordlist attack (-a 0), combinator (-a 1), brute-force (-a 3), rule-based (-a 0 -r). Exemple : hashcat -m 1000 -a 0 ntlm_hashes.txt rockyou.txt -r rules/best64.rule. John the Ripper : polyvalent, CPU-based, excellent pour les hashes non-standards. Wordlists : rockyou.txt (14M passwords), SecLists (GitHub). Rainbow tables : précalcul de hashs — contré par les salts." },
            ],
            quiz: [
              { q: "Shodan permet de :", opts: ["Analyser les logs systèmes", "Rechercher des appareils et services exposés sur internet", "Scanner les ports internes uniquement", "Générer des exploits automatiquement"], a: 1 },
              { q: "Le flag '-sV' dans Nmap sert à :", opts: ["Scanner uniquement les ports UDP", "Détecter les versions des services en écoute", "Désactiver la détection d'OS", "Lancer les scripts NSE"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s0-3", title: "Éthique et légalité", badge: "⭐",
        description: "Cadre juridique, contrats d'engagement et responsabilités du pentesteur professionnel.",
        cours: [
          {
            id: "c0-3-0", type: "text", title: "Cadre légal et éthique du hacking offensif", duration: "6 min",
            content: [
              { heading: "Loi et autorisation préalable — article 323 CP", detail: "En France, l'article 323-1 du Code Pénal punit de 2 à 5 ans d'emprisonnement (et 60 000 à 150 000€ d'amende) tout accès non autorisé à un système informatique. Sans autorisation écrite explicite, tout pentest est illégal — même sur des systèmes 'vulnérables'. L'autorisation doit préciser : périmètre exact (IP, domaines, applications), dates, techniques autorisées et exclues, procédure en cas de découverte critique." },
              { heading: "Contrat d'engagement — Rules of Engagement", detail: "Un contrat professionnel de pentest inclut : NDA (Non-Disclosure Agreement) bilatéral, scope précis (in-scope / out-of-scope), RoE (Rules of Engagement) — techniques autorisées (social engineering ?, DoS ?, exploitation), procedures d'escalade (contact d'urgence si vulnérabilité critique découverte en production), clause de responsabilité et d'assurance. Sans RoE signées : ne jamais commencer un test." },
              { heading: "Bug Bounty vs pentest contractuel", detail: "Bug Bounty (HackerOne, Bugcrowd, YesWeHack) : programme public ou privé invitant des chercheurs à tester les actifs dans les conditions définies. Avantages : large surface de test, paiement au résultat, pas de coût fixe. Limites : périmètre souvent restreint, pas de tests d'ingénierie sociale ni de tests internes. Pentest contractuel : engagement complet, méthodique, avec un rapport formel et une remediation plan — adapté aux exigences de conformité (PCI-DSS, ISO 27001)." },
            ],
            quiz: [
              { q: "En France, un pentest sans autorisation écrite est :", opts: ["Toléré si non destructif", "Légal si les données ne sont pas volées", "Illégal — passible de poursuites pénales", "Autorisé sur les réseaux publics"], a: 2 },
              { q: "Les RoE (Rules of Engagement) définissent :", opts: ["La durée du rapport final", "Les techniques autorisées, le périmètre et les procédures d'urgence", "Le budget de la mission", "Les outils interdits par la loi"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 2 — Analyse des vulnérabilités
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 1, emoji: "🔍", title: "Analyse des vulnérabilités",
    sub: "Scanning, priorisation des risques CVSS et communication des findings",
    accent: "#fb923c", accentDim: "rgba(251,146,60,0.08)", accentBorder: "rgba(251,146,60,0.22)",
    tag: "VulnMgmt", xp: 120, color: "#fb923c",
    sessions: [
      {
        id: "s1-0", title: "Scanner et identifier les vulnérabilités", badge: "🥉",
        description: "Outils de vulnerability scanning, interprétation des résultats et faux positifs.",
        cours: [
          {
            id: "c1-0-0", type: "video", title: "Nessus et OpenVAS — Vulnerability Scanning", duration: "8 min",
            videoUrl: "https://www.youtube.com/embed/lT6Px9zJM3s",
            description: "Démonstration de Nessus Essentials et OpenVAS : configuration des scans, templates, analyse des résultats et export de rapports.",
            quiz: [
              { q: "Un scanner de vulnérabilités comme Nessus utilise principalement :", opts: ["Des exploits réels pour tester les systèmes", "Des signatures et fingerprinting pour identifier des vulnérabilités connues", "L'intelligence artificielle pour prédire les attaques", "Des attaques de force brute"], a: 1 },
              { q: "Un faux positif dans un scan de vulnérabilités est :", opts: ["Une vulnérabilité critique non détectée", "Une alerte signalant une vulnérabilité inexistante", "Un scan qui échoue", "Une vulnérabilité exploitable non rapportée"], a: 1 },
            ],
          },
          {
            id: "c1-0-1", type: "text", title: "Méthodologie de scan et interprétation", duration: "7 min",
            content: [
              { heading: "Types de scans : unauthenticated vs authenticated", detail: "Scan non authentifié : simule un attaquant externe sans credentials — résultats limités aux services exposés, mais représentatif de la surface externe. Scan authentifié (credentialed scan) : avec un compte de service (domaine ou local), détecte les patches manquants, la configuration des logiciels installés, les vulnérabilités au niveau OS — 3 à 5x plus de findings qu'un scan non authentifié. Recommandation : toujours effectuer des scans authentifiés pour un audit interne complet." },
              { heading: "Nessus, Qualys, Rapid7 InsightVM", detail: "Nessus Professional / Essentials (limité à 16 IPs) : plugins régulièrement mis à jour, excellent pour les tests ponctuels. Qualys VMDR : solution SaaS cloud-native, agents légers pour la visibilité continue, intégration CMDB, patch management intégré. Rapid7 InsightVM : visualisation en temps réel, risk scoring contextuel (criticité de l'actif × exploitabilité CVSS × exposition). Pour les environnements cloud : Prisma Cloud (Palo Alto), AWS Inspector, Azure Defender for Cloud." },
              { heading: "Gestion des faux positifs et validation manuelle", detail: "Les scanners génèrent des faux positifs (vulnérabilité signalée mais inexistante) et faux négatifs (vulnérabilité existante non détectée). Validation manuelle : confirmer chaque finding critique avec Metasploit, curl, Burp Suite avant de le reporter. Triage : vulnérabilités critiques → validation immédiate, High → 48h, Medium/Low → cycle de patch management standard. Exceptions documentées : vulnérabilités volontairement non corrigées (mitigations compensatoires documentées)." },
            ],
            quiz: [
              { q: "Un scan authentifié est préférable car il :", opts: ["Est plus rapide", "Détecte les patches manquants et vulnérabilités applicatives inaccessibles sans credentials", "Ne génère pas de faux positifs", "Ne nécessite pas d'autorisation préalable"], a: 1 },
              { q: "La validation manuelle des findings critiques sert à :", opts: ["Accélérer le reporting", "Confirmer l'existence réelle de la vulnérabilité avant de la reporter", "Calculer le CVSS", "Automatiser la remédiation"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-1", title: "Analyse réseau et applicative", badge: "🥈",
        description: "Techniques d'analyse manuelle des failles réseau, web et applicatives.",
        cours: [
          {
            id: "c1-1-0", type: "text", title: "Analyse manuelle des failles réseau et web", duration: "8 min",
            content: [
              { heading: "Failles réseau critiques : protocoles legacy et misconfiguration", detail: "Services dangereux encore présents en entreprise : SMBv1 (EternalBlue / MS17-010 — WannaCry), Telnet/FTP en clair, NFS/SMB avec null sessions, SNMP v1/v2 avec community string 'public'. Scan avancé : nmap -sV -p 21,23,25,80,443,445,3389 --script smb-vuln* <target>. Misconfiguration : RDP exposé sur internet (force brute), RPC MS-RPC anonymous access, LDAP null bind, comptes de service avec MDP par défaut." },
              { heading: "Analyse des failles applicatives — beyond OWASP", detail: "Business Logic Flaws : vulnérabilités spécifiques à la logique métier (ex : modification du prix en négatif dans un panier e-commerce, bypass de workflow d'approbation). Insecure Deserialization : objets sérialisés non validés — Java (ysoserial), PHP object injection, Python pickle. XXE (XML External Entities) : accès aux fichiers systèmes via un parser XML vulnérable. OAuth/OIDC misconfigurations : open redirectors, token leakage, PKCE bypass." },
              { heading: "Outils d'analyse applicative avancés", detail: "Burp Suite Extensions : ActiveScan++ (tests avancés), JWT Editor (manipulation de tokens JWT), HTTP Request Smuggler (CL.TE / TE.CL). FFUF : fuzzer web ultra-rapide pour la découverte de répertoires, paramètres et vhosts. ffuf -w wordlist.txt -u http://target.com/FUZZ -mc 200,301. Nuclei (ProjectDiscovery) : scanner de templates YAML pour détecter des vulnérabilités connues à grande échelle — 9000+ templates." },
            ],
            quiz: [
              { q: "MS17-010 (EternalBlue) exploite :", opts: ["Une faille web", "Une vulnérabilité dans SMBv1 utilisée par WannaCry", "Un bug dans OpenSSL", "Une faille Kerberos"], a: 1 },
              { q: "XXE (XML External Entity) permet :", opts: ["D'injecter du SQL dans les requêtes XML", "D'accéder à des fichiers systèmes via un parser XML vulnérable", "De contourner l'authentification", "D'exécuter du JavaScript"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-2", title: "Priorisation des risques", badge: "🥇",
        description: "CVSS v3.1, EPSS, threat intelligence et priorisation contextuelle des vulnérabilités.",
        cours: [
          {
            id: "c1-2-0", type: "text", title: "CVSS v3.1, EPSS et priorisation intelligente", duration: "7 min",
            content: [
              { heading: "CVSS v3.1 — métriques Base, Temporal, Environmental", detail: "CVSS Base Score : Attack Vector (Network/Adjacent/Local/Physical), Attack Complexity (Low/High), Privileges Required, User Interaction, Scope (Changed/Unchanged), Confidentiality/Integrity/Availability Impact. Temporal : Exploit Code Maturity (fonctionnel/PoC/théorique), Remediation Level, Report Confidence. Environmental : ajustement contextuel selon l'importance de l'actif. CVSS 9.8 sur un serveur de test interne inaccessible ≠ même risque que sur un serveur de paiement exposé." },
              { heading: "EPSS — Exploit Prediction Scoring System", detail: "EPSS (FIRST.org) prédit la probabilité qu'une vulnérabilité soit exploitée dans les 30 prochains jours (0-100%). Corrélation avec CVSS : un CVSS 7.5 avec EPSS 0.01% (peu probable d'exploitation) peut être déprioritisé par rapport à un CVSS 5.3 avec EPSS 94% (exploit massif en cours). Intégration : Tenable.io, Rapid7, Qualys intègrent EPSS dans leurs dashboards. CISA KEV (Known Exploited Vulnerabilities) : catalogue des CVE activement exploitées — patch obligatoire." },
              { heading: "Risk-based vulnerability management", detail: "Priorisation intelligente : CVSS + EPSS + criticité de l'actif (production vs dev) + exposition (internet-facing vs interne) + données traitées (PII, secrets). SLA typiques : Critical exploitable (CISA KEV) → patch sous 24-72h, Critical non exploité → 7 jours, High → 30 jours, Medium → 90 jours, Low → best effort. Asset criticality scoring : server de paiement = criticité 10, serveur de dev isolé = criticité 2." },
            ],
            quiz: [
              { q: "EPSS mesure :", opts: ["La sévérité technique d'une vulnérabilité", "La probabilité d'exploitation d'une vulnérabilité dans les 30 prochains jours", "Le coût de remédiation", "Le nombre de systèmes affectés"], a: 1 },
              { q: "CISA KEV est un catalogue des :", opts: ["Dernières CVE publiées", "Vulnérabilités activement exploitées nécessitant un patch prioritaire", "Outils de scanning disponibles", "Failles théoriques non confirmées"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s1-3", title: "Reporting pour la direction", badge: "⭐",
        description: "Communication des risques cyber aux décideurs : executive summary et remediation roadmap.",
        cours: [
          {
            id: "c1-3-0", type: "text", title: "Reporting exécutif et technique — best practices", duration: "6 min",
            content: [
              { heading: "Structure d'un rapport de pentest professionnel", detail: "Page de garde + confidentialité : classification du document, destinataires autorisés, mention 'confidentiel'. Executive Summary (2 pages max) : risque global (Critical/High/Medium/Low), top 3 findings en langage business, recommandations prioritaires avec ROI. Résumé technique : tableau des vulnérabilités (ID, CVSS, status, owner, deadline). Détail des findings : PoC screenshots, payload utilisé, reproduction step-by-step, impact concret, recommandation précise. Annexes : scope, outils utilisés, credentials testés (hashés)." },
              { heading: "Langage business pour la direction", detail: "Traduire les vulnérabilités techniques en risques business : éviter le jargon technique dans l'exec summary. Mauvais exemple : 'SMBv1 vulnérable à MS17-010'. Bon exemple : 'Un attaquant peut prendre le contrôle de tous les postes Windows en moins de 5 minutes, comme lors de l'attaque WannaCry qui a coûté 4 milliards de dollars mondialement'. Quantification du risque : probabilité × impact financier estimé → aide à la décision budgétaire." },
              { heading: "Remediation roadmap et suivi", detail: "Remediation roadmap : classer les findings par effort/impact (quick wins vs projets long terme). Quick wins : patches, configurations, désactivation de services — < 1 semaine. Court terme (1-4 semaines) : déploiement d'outils, formation. Long terme (1-6 mois) : refonte architecture, programme de formation continu. Retest : après remediation, vérifier que les vulnérabilités sont bien corrigées (pas de régression). Attestation de correction pour la conformité." },
            ],
            quiz: [
              { q: "L'Executive Summary d'un rapport de pentest doit :", opts: ["Décrire techniquement chaque exploit utilisé", "Présenter le risque business sans jargon technique, pour les décideurs", "Lister tous les CVE trouvés avec leur score CVSS", "Documenter la configuration de chaque outil"], a: 1 },
              { q: "Un retest après remediation permet de :", opts: ["Découvrir de nouvelles vulnérabilités", "Vérifier que les corrections sont effectives et qu'il n'y a pas de régression", "Établir un nouveau périmètre de test", "Mettre à jour le rapport initial"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 3 — Sécurité avancée des applications
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 2, emoji: "⚙️", title: "Sécurité avancée des applications",
    sub: "Injections avancées, CSRF, sécurité API et tests d'intrusion applicatifs",
    accent: "#a78bfa", accentDim: "rgba(167,139,250,0.08)", accentBorder: "rgba(167,139,250,0.22)",
    tag: "AppSec+", xp: 130, color: "#a78bfa",
    sessions: [
      {
        id: "s2-0", title: "Injection avancée SQL et NoSQL", badge: "🥉",
        description: "Techniques avancées d'injection, bypass WAF et exploitation out-of-band.",
        cours: [
          {
            id: "c2-0-0", type: "video", title: "SQLi avancée — Blind, Time-based et Out-of-Band", duration: "9 min",
            videoUrl: "https://www.youtube.com/embed/cx6Xs3F_1Uc",
            description: "Techniques d'exploitation SQLi avancées : Boolean-based blind, Time-based blind, Out-of-Band DNS exfiltration et bypass WAF.",
            quiz: [
              { q: "Time-based blind SQLi exploite :", opts: ["Un délai de réponse conditionnel (SLEEP) pour inférer des données", "Une erreur de base de données affichée", "Un UNION pour extraire des données", "La réponse HTTP 500"], a: 0 },
              { q: "Out-of-Band SQLi exfiltre les données via :", opts: ["La réponse HTTP directement", "Un canal externe (DNS, HTTP vers un serveur contrôlé)", "Le code d'erreur SQL", "Les cookies de session"], a: 1 },
            ],
          },
          {
            id: "c2-0-1", type: "text", title: "NoSQL Injection et bypass WAF", duration: "7 min",
            content: [
              { heading: "NoSQL Injection — MongoDB, Redis, CouchDB", detail: "MongoDB injection : manipulation des opérateurs ($where, $gt, $ne, $regex) pour contourner l'authentification. Exemple : { 'username': { '$ne': '' }, 'password': { '$ne': '' } } — retourne tous les utilisateurs si non filtré. Injection via JSON body ou paramètres URL. Redis injection : exécution de commandes Redis via SSRF ou injection directe (CONFIG SET dir, CONFIG SET dbfilename, SLAVEOF). LDAP injection : manipulation de filtres LDAP pour bypass d'authentification." },
              { heading: "Bypass WAF — techniques avancées", detail: "Encoding bypass : URL encoding (%27 pour '), double encoding (%2527), HTML entities. Case variation : SeLeCt * FrOm. Commentaires SQL inline : SE/**/LECT. Fonctions alternatives : SUBSTRING() → MID(), ASCII() → ORD(). HTTP parameter pollution : paramètre dupliqué avec valeurs différentes. Chunked encoding : fragmentation de la requête pour éviter la détection sur le flux complet. Un WAF bien configuré ne doit pas être contournables par ces techniques simples." },
              { heading: "Prévention avancée — au-delà des prepared statements", detail: "Input validation : whitelist de caractères autorisés, pas de blacklist. Stored procedures paramétrisées (SQL Server, Oracle). ORM avec requêtes paramétrées (aucune raw query). Least privilege sur le compte SQL : compte applicatif ≠ DBA, permissions uniquement sur les tables nécessaires. WAF + RASP (Runtime Application Self-Protection) : protection in-app qui intercept les attaques au runtime. Error handling : jamais d'erreurs SQL en production (informations leakage)." },
            ],
            quiz: [
              { q: "L'injection MongoDB avec { '$ne': '' } exploite :", opts: ["Un operateur de comparaison NoSQL non filtré pour bypass d'authentification", "Une faille dans le chiffrement MongoDB", "Le protocole TCP de MongoDB", "Un bug dans l'ORM"], a: 0 },
              { q: "Double URL encoding (%2527) bypasse les WAF car :", opts: ["C'est un protocole standard", "Le WAF décode une fois (%27) et bloque, mais l'application décode deux fois et exécute", "Il utilise un caractère Unicode", "Il fragmente la requête"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s2-1", title: "Cross-Site Request Forgery (CSRF)", badge: "🥈",
        description: "Mécanismes CSRF, variantes avancées et implémentation des contre-mesures.",
        cours: [
          {
            id: "c2-1-0", type: "text", title: "CSRF avancé — SameSite, CORS et CSRF tokens", duration: "7 min",
            content: [
              { heading: "Mécanisme CSRF et exploitation", detail: "CSRF (Cross-Site Request Forgery) force le navigateur authentifié d'une victime à effectuer une requête non désirée vers un site où elle est connectée. Exemple : <img src='https://bank.com/transfer?to=attacker&amount=1000'> dans un email — si l'utilisateur est connecté à bank.com, le cookie est automatiquement envoyé. Variantes avancées : JSON CSRF (content-type application/json — nécessite Flash ou une misconfiguration CORS), CSRF + stored XSS, CSRF sur endpoints GraphQL (requêtes GET)." },
              { heading: "SameSite Cookie Attribute — évolution des protections", detail: "SameSite=Strict : cookie jamais envoyé dans les requêtes cross-site (protection CSRF complète, mais casse les liens depuis des emails). SameSite=Lax : envoyé uniquement pour les requêtes top-level GET — protège des CSRF POST mais pas des GET CSRF. SameSite=None + Secure : toujours envoyé cross-site (requis pour les cookies tiers, analytics). Chrome depuis 2020 : SameSite=Lax par défaut si non spécifié. Bypass SameSite Lax : exploits utilisant des requêtes GET avec effets de bord, attaques via sous-domaines." },
              { heading: "CSRF Tokens et double submit cookie", detail: "CSRF Token synchronizer pattern : token unique généré côté serveur par session, intégré dans le formulaire, vérifié à chaque POST. Implémentation : token cryptographiquement aléatoire (256 bits), stocké en session, comparé au token du formulaire. Double submit cookie : token dans cookie ET paramètre POST — même valeur. Limitation : vulnérable si subdomain takeover ou XSS (peut lire le cookie). SPA / APIs : utiliser les headers custom (X-Requested-With, X-CSRF-Token) car les requêtes cross-origin ne peuvent pas envoyer de headers custom sans CORS autorisation." },
            ],
            quiz: [
              { q: "SameSite=Strict protège contre CSRF car :", opts: ["Il chiffre le cookie", "Il bloque tous les cookies envoyés dans les requêtes cross-site", "Il expire le cookie après 30 min", "Il nécessite une double authentification"], a: 1 },
              { q: "Un CSRF token doit être :", opts: ["Le même pour toutes les sessions", "Cryptographiquement aléatoire et unique par session", "Stocké dans localStorage", "Visible dans l'URL"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s2-2", title: "Sécurité des API REST et GraphQL", badge: "🥇",
        description: "Vulnérabilités spécifiques aux APIs, OWASP API Top 10 et stratégies de protection.",
        cours: [
          {
            id: "c2-2-0", type: "text", title: "OWASP API Top 10 et sécurité des API modernes", duration: "8 min",
            content: [
              { heading: "API1 — Broken Object Level Authorization (BOLA/IDOR)", detail: "BOLA (ex IDOR pour les APIs) est le risque n°1 des APIs selon l'OWASP. Une API expose GET /api/users/{id}/data — un attaquant incrémente l'ID pour accéder aux données d'autres utilisateurs. Exploitation : Burp Suite Intruder pour itérer les IDs, ffuf pour fuzzer les GUIDs. Prévention : vérification d'autorisation côté serveur sur chaque requête (l'utilisateur est-il propriétaire de l'objet ?) — ne jamais se fier uniquement au client." },
              { heading: "API3 Broken Object Property Level Auth, API5 BFLA", detail: "API3 BOPLA : exposition de propriétés d'objets trop larges (mass assignment). Exemple : PATCH /api/users/me avec body {role: 'admin'} — si le serveur accepte tous les champs sans whitelist, l'utilisateur se donne des droits admin. API5 BFLA (Broken Function Level Authorization) : un utilisateur standard peut appeler des endpoints admin. Test : remplacer /api/users/list par /api/admin/users/list, tester avec un token non-admin." },
              { heading: "GraphQL Security — Introspection, DOS et authorization", detail: "Introspection query : permet de mapper tout le schéma GraphQL — désactiver en production (__schema, __type). Nested queries / batching DoS : { a { b { c { d { } } } } } — requête récursive profonde qui consomme des ressources. Prévention : depth limiting (max 5 levels), query complexity scoring, timeout. Authorization in resolvers : chaque résolveur doit vérifier les droits indépendamment (ne pas hériter uniquement de l'authentification de la route). Rate limiting par query et par utilisateur." },
            ],
            quiz: [
              { q: "BOLA/IDOR dans les APIs consiste à :", opts: ["Injecter du SQL dans les paramètres API", "Accéder aux ressources d'autres utilisateurs en modifiant l'ID dans la requête", "Voler les tokens JWT", "Contourner l'authentification API"], a: 1 },
              { q: "La Mass Assignment (API3) est exploitée quand :", opts: ["Le serveur n'utilise pas TLS", "Une API accepte et applique des propriétés d'objet non prévues envoyées par le client", "Le rate limiting est absent", "Les logs sont désactivés"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s2-3", title: "Tests d'intrusion applicatifs", badge: "⭐",
        description: "Méthodologie complète de pentest web : recon, découverte, exploitation et reporting.",
        cours: [
          {
            id: "c2-3-0", type: "text", title: "Méthodologie complète de pentest applicatif", duration: "8 min",
            content: [
              { heading: "Phase 1 — Reconnaissance applicative", detail: "Enumération : Sublist3r / amass pour les sous-domaines, Wayback Machine (URLs historiques), Google Dorks (site:target.com filetype:pdf, intitle:admin). Fingerprinting : WhatWeb, Wappalyzer, headers HTTP (X-Powered-By, Server, X-Generator). Répertoires cachés : feroxbuster/gobuster avec SecLists. JS analysis : LinkFinder pour extraire les endpoints des fichiers JavaScript — souvent des APIs non documentées. API discovery : Swagger UI exposé, /api/docs, /openapi.json." },
              { heading: "Phase 2 — Identification des vulnérabilités", detail: "Mapping fonctionnel : documenter chaque feature (authentification, gestion des sessions, upload de fichiers, import/export, recherche). Test par category OWASP : A01 access control → tester tous les endpoints avec et sans droits, A02 crypto → inspecter les cookies (Secure/HttpOnly/SameSite), tester TLS. Authentication testing : password reset flow (token prévisible ? timing attack ?), MFA bypass (backup codes, SMS interception), account enumeration (réponses différentes user valide / invalide). File upload : bypass d'extension (file.php.jpg, file.php%00.jpg), Magic bytes manipulation." },
              { heading: "Phase 3 — Exploitation et chaîne d'attaque", detail: "Chaîne d'attaque : combiner plusieurs vulnérabilités de faible sévérité pour atteindre un impact critique. Exemple : Subdomain takeover (Medium) + Cookie without SameSite (Low) + compte admin accessible (Medium) = RCE sur le serveur de production (Critical). Bug chains : SSRF → accès metadata AWS → exfiltration des IAM credentials → accès cloud complet. Documentation des chains : démontre la pensée adversariale et la valeur réelle d'une vulnérabilité isolément bénigne." },
            ],
            quiz: [
              { q: "Google Dork 'site:target.com filetype:pdf' permet de :", opts: ["Scanner les ports du site", "Trouver les fichiers PDF indexés de target.com qui pourraient contenir des informations sensibles", "Tester les injections SQL", "Analyser les headers HTTP"], a: 1 },
              { q: "Une 'bug chain' en pentest applicatif désigne :", opts: ["Un bug logiciel dans l'outil de test", "La combinaison de plusieurs vulnérabilités de faible sévérité pour obtenir un impact critique", "Une liste de CVE liées", "Un rapport de bug bounty"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 4 — Sécurité du Cloud
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 3, emoji: "☁️", title: "Sécurité du Cloud",
    sub: "Architecture sécurisée AWS/Azure/GCP, IAM Cloud, chiffrement et audit",
    accent: "#38bdf8", accentDim: "rgba(56,189,248,0.08)", accentBorder: "rgba(56,189,248,0.22)",
    tag: "CloudSec", xp: 130, color: "#38bdf8",
    sessions: [
      {
        id: "s3-0", title: "Concepts de sécurité Cloud", badge: "🥉",
        description: "Shared responsibility model, cloud security posture et principales menaces cloud.",
        cours: [
          {
            id: "c3-0-0", type: "video", title: "Cloud Security — Shared Responsibility Model", duration: "8 min",
            videoUrl: "https://www.youtube.com/embed/e8VHLO9jS94",
            description: "Le modèle de responsabilité partagée AWS/Azure/GCP, les principales menaces cloud (OWASP Cloud Top 10) et l'architecture Zero Trust Cloud.",
            quiz: [
              { q: "Dans le modèle de responsabilité partagée cloud (IaaS), le client est responsable de :", opts: ["La sécurité physique des datacenters", "L'OS, les applications et les données déployées", "L'hyperviseur et les serveurs physiques", "La disponibilité des zones de disponibilité"], a: 1 },
              { q: "CSPM (Cloud Security Posture Management) sert à :", opts: ["Chiffrer les données au repos", "Détecter les misconfigurations des ressources cloud en continu", "Gérer les identités cloud", "Superviser la bande passante"], a: 1 },
            ],
          },
          {
            id: "c3-0-1", type: "text", title: "OWASP Cloud Top 10 et menaces AWS/Azure/GCP", duration: "8 min",
            content: [
              { heading: "C1 — IAM Misconfiguration : la menace principale", detail: "La misconfiguration IAM est responsable de la majorité des incidents cloud. Patterns dangereux : policies avec wildcard (*) sur les actions et/ou les ressources, rôles avec AdministratorAccess, S3 buckets publics (encore 30% des buckets selon des audits 2024), instance metadata service v1 accessible sans IMDSv2 (vol de credentials EC2 via SSRF), service accounts GCP avec rôle Owner. Outils d'audit : AWS Trusted Advisor, Prowler (AWS/Azure/GCP), ScoutSuite." },
              { heading: "C5 — Data Breach via misconfiguration de stockage", detail: "S3 bucket misconfiguration : bucket public + données sensibles = breach massive (Capital One 2019, 100M+ dossiers clients). Checklist S3 : Block Public Access activé au niveau account ET bucket, bucket policy sans Principal: *, chiffrement SSE-S3/SSE-KMS, versioning + MFA delete pour les données critiques, access logging vers un bucket séparé. Azure Blob Storage : Private access level, SAS tokens avec expiration courte et scope minimal. GCP Cloud Storage : uniform bucket-level access, VPC Service Controls pour isolation réseau." },
              { heading: "Attack surface cloud spécifique", detail: "IMDS (Instance Metadata Service) : accessible depuis l'instance sur 169.254.169.254 — via SSRF, peut fournir les credentials IAM temporaires du rôle de l'instance. Mitigation : IMDSv2 obligatoire (hop limit à 1, tokens required). Exposed Kubernetes API : kubectl non-authentifié → accès au cluster. Serverless injection : Lambda functions processant des entrées utilisateur sans sanitisation. Container escape : breakout depuis un container vers l'hôte via capabilities non restreintes ou Docker socket monté." },
            ],
            quiz: [
              { q: "IMDSv2 protège contre :", opts: ["Les attaques DDoS sur les instances", "Le vol de credentials IAM via SSRF grâce aux tokens de session requis", "Les misconfigurations S3", "Les injections SQL dans les lambdas"], a: 1 },
              { q: "Un S3 bucket sécurisé doit avoir :", opts: ["Public Read activé pour faciliter l'accès", "Block Public Access activé et chiffrement SSE-KMS", "SAS tokens sans expiration", "Un accès anonyme pour les APIs publiques"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-1", title: "Gestion des accès Cloud", badge: "🥈",
        description: "AWS IAM, Azure AD, GCP IAM : least privilege, service accounts et secrets management.",
        cours: [
          {
            id: "c3-1-0", type: "text", title: "IAM Cloud — AWS, Azure, GCP — best practices", duration: "8 min",
            content: [
              { heading: "AWS IAM — architecture sécurisée", detail: "Root account : MFA hardware obligatoire, credentials jamais utilisés, pas d'access keys. IAM Users : éviter si possible (préférer IAM Roles + Identity Federation). IAM Roles : préférer pour les services (EC2, Lambda, ECS) et les users fédérés (SSO). Permission Boundaries : définissent le maximum de permissions qu'une entité peut avoir — prévient l'escalade de privilèges par un développeur. IAM Access Analyzer : identifie les ressources accessibles depuis l'extérieur (S3, KMS, IAM roles assumables cross-account)." },
              { heading: "Secrets Management — éviter les credentials hardcodés", detail: "Anti-pattern critique : secrets hardcodés dans le code, les variables d'environnement de déploiement, les Dockerfiles, les repos Git. Détection : GitLeaks, truffleHog pour scanner les repos. Solution : AWS Secrets Manager / Parameter Store, Azure Key Vault, GCP Secret Manager — rotation automatique, audit log des accès, injection runtime. IRSA (IAM Roles for Service Accounts) sur EKS : les pods Kubernetes assument directement des rôles IAM sans credentials statiques." },
              { heading: "Service Mesh et Zero Trust réseau Cloud", detail: "East-West traffic : trafic entre microservices — souvent non chiffré et non authentifié dans les architectures legacy cloud. Service Mesh (Istio, AWS App Mesh) : mutual TLS (mTLS) automatique entre tous les services, autorisation fine-grained, observabilité. Zero Trust réseau : micro-segmentation — chaque service n'accède qu'aux services qu'il doit appeler. AWS Security Groups / NACLs : stateful (SG) vs stateless (NACL), principe deny-all + whitelist explicite." },
            ],
            quiz: [
              { q: "IRSA (IAM Roles for Service Accounts) sur EKS permet :", opts: ["Aux administrateurs de se connecter aux pods", "Aux pods Kubernetes d'assumer des rôles IAM sans credentials statiques", "De chiffrer les données EKS", "De scanner les vulnérabilités des containers"], a: 1 },
              { q: "IAM Access Analyzer est utilisé pour :", opts: ["Analyser les logs CloudTrail", "Identifier les ressources AWS accessibles depuis l'extérieur du compte", "Chiffrer les buckets S3", "Gérer la rotation des secrets"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-2", title: "Chiffrement des données Cloud", badge: "🥇",
        description: "Encryption at rest, in transit et KMS cloud — stratégies de gestion des clés.",
        cours: [
          {
            id: "c3-2-0", type: "text", title: "Encryption at rest, in transit et BYOK", duration: "7 min",
            content: [
              { heading: "Encryption at rest — services managés", detail: "AWS : SSE-S3 (clés gérées AWS), SSE-KMS (clés dans KMS, auditables), SSE-C (clés fournies par le client). EBS encryption, RDS encryption, EFS encryption — tous via KMS. Azure : Storage Service Encryption par défaut, Azure Disk Encryption (BitLocker/DM-Crypt via Key Vault), TDE pour SQL. GCP : encryption par défaut pour tous les services (clés gérées par Google), CMEK (Customer-Managed Encryption Keys via Cloud KMS), CSEK (Customer-Supplied Encryption Keys)." },
              { heading: "BYOK et HSM Cloud — contrôle total des clés", detail: "BYOK (Bring Your Own Key) : le client génère sa propre clé master key (CMK) et l'importe dans le KMS cloud — garde le contrôle cryptographique sans gérer l'infrastructure. CloudHSM (AWS) / Azure Dedicated HSM / Cloud HSM (GCP) : modules HSM dédiés dans le cloud — certification FIPS 140-2 Level 3, le provider cloud n'a jamais accès aux clés. Cas d'usage : secteur financier, santé, défense — conformité réglementaire nécessitant une preuve de contrôle des clés." },
              { heading: "TLS en transit — configuration sécurisée", detail: "AWS : Certificate Manager (ACM) pour les certificats TLS sur ELB/CloudFront, politique TLS minimum TLS 1.2 (préférer TLS 1.3). Security Policy : ELBSecurityPolicy-TLS13-1-2-2021-06 recommandée. Certificate transparency : SCT logs — détecter les certificats frauduleux émis pour vos domaines (CAA records, monitoring CT logs via Google Certificate Transparency). mTLS (mutual TLS) pour les communications service-to-service critiques — authentification bi-directionnelle." },
            ],
            quiz: [
              { q: "SSE-KMS pour S3 offre l'avantage de :", opts: ["Chiffrer automatiquement sans aucune configuration", "Fournir un audit log de chaque utilisation de la clé dans CloudTrail", "Être gratuit contrairement à SSE-S3", "Permettre le chiffrement des données en transit"], a: 1 },
              { q: "CloudHSM se différencie de KMS par :", opts: ["Sa capacité à chiffrer les données plus rapidement", "Le fait que le provider cloud n'a jamais accès aux clés — isolation dédiée FIPS 140-2 L3", "Son intégration automatique avec tous les services AWS", "Son coût inférieur à KMS"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s3-3", title: "Audit et surveillance Cloud", badge: "⭐",
        description: "CloudTrail, Security Hub, CSPM et stratégies de détection dans les environnements cloud.",
        cours: [
          {
            id: "c3-3-0", type: "text", title: "CloudTrail, Security Hub et CSPM", duration: "7 min",
            content: [
              { heading: "AWS CloudTrail — audit log complet", detail: "CloudTrail enregistre toutes les API calls AWS : qui (IAM principal), quoi (action), où (source IP), quand (timestamp), sur quoi (ressource). Configuration sécurisée : CloudTrail activé dans toutes les régions (incluant global services), logs S3 chiffrés SSE-KMS, log file integrity validation (hash SHA256), SNS alerts sur les events critiques (ConsoleLogin sans MFA, StopLogging, DeleteTrail). Retention : 90 jours dans CloudTrail, illimité dans S3 + Glacier pour l'archivage long terme." },
              { heading: "AWS Security Hub, GuardDuty et Macie", detail: "AWS GuardDuty : service de détection de menaces basé sur ML — analyse VPC Flow Logs, DNS logs, CloudTrail. Détecte : reconnaissance (port scanning), compromission (communications C2), mouvement latéral. AWS Macie : découverte et classification automatique des données sensibles dans S3 (PII, credentials, secrets). AWS Security Hub : agrège les findings de GuardDuty, Inspector, Macie, Config, IAM Access Analyzer dans un dashboard unifié avec score de sécurité CIS AWS Foundations Benchmark." },
              { heading: "Infrastructure as Code security — Terraform / CloudFormation scanning", detail: "Shift-left security : scanner les IaC templates avant déploiement. Outils : Checkov (open-source, supporte Terraform/CF/Kubernetes), tfsec, KICS (Checkmarx). Règles critiques : no hardcoded secrets, S3 public access blocked, security groups pas 0.0.0.0/0 sur port 22/3389, encryption enabled, MFA delete activé. Intégration CI/CD : blocage du pipeline si sévérité Critical ou High détectée. OPA (Open Policy Agent) : politique as code — enforce les règles de sécurité avant déploiement." },
            ],
            quiz: [
              { q: "AWS GuardDuty analyse pour détecter des menaces :", opts: ["Les misconfigurations des templates Terraform", "VPC Flow Logs, DNS logs et CloudTrail pour détecter anomalies et compromissions", "Les vulnérabilités des packages npm", "Les données sensibles dans les buckets S3"], a: 1 },
              { q: "Checkov est utilisé pour :", opts: ["Scanner les conteneurs Docker en production", "Analyser les templates IaC (Terraform/CloudFormation) à la recherche de misconfigurations", "Monitorer les métriques cloud", "Gérer les certificats TLS"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 5 — Détection et réponse aux incidents (SOC)
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 4, emoji: "🔭", title: "Détection et réponse — SOC Expert",
    sub: "SIEM avancé, détection ML, forensics de logs et réponse aux incidents critiques",
    accent: "#34d399", accentDim: "rgba(52,211,153,0.08)", accentBorder: "rgba(52,211,153,0.22)",
    tag: "SOC/IR", xp: 120, color: "#34d399",
    sessions: [
      {
        id: "s4-0", title: "SIEM avancé", badge: "🥉",
        description: "Architecture SIEM, SPL/KQL, corrélation d'événements et SOAR.",
        cours: [
          {
            id: "c4-0-0", type: "video", title: "Splunk SPL — Detection Engineering", duration: "9 min",
            videoUrl: "https://www.youtube.com/embed/xtyH_6iMxwA",
            description: "Splunk Search Processing Language (SPL) pour la détection avancée, création de règles de corrélation et dashboards SOC.",
            quiz: [
              { q: "SPL (Search Processing Language) est le langage de requête de :", opts: ["Microsoft Sentinel", "Splunk", "Elastic SIEM", "IBM QRadar"], a: 1 },
              { q: "La corrélation d'événements dans un SIEM sert à :", opts: ["Compresser les logs pour réduire le stockage", "Relier plusieurs événements de sources différentes pour détecter un pattern d'attaque", "Chiffrer les flux de logs", "Automatiser les patches"], a: 1 },
            ],
          },
          {
            id: "c4-0-1", type: "text", title: "Architecture SIEM et SOAR", duration: "8 min",
            content: [
              { heading: "Architecture SIEM enterprise — collecte et normalisation", detail: "Collecte : agents (Splunk UF, Elastic Beats, Azure Monitor Agent), syslog (RFC 5424), API pulls (cloud services), SNMP. Normalisation : CIM (Common Information Model) Splunk, ECS (Elastic Common Schema), OSSEM (Open Source Security Events Metadata) — standardisation des field names pour la détection cross-source. Volume : un SIEM enterprise ingère 100 GB à plusieurs TB de logs/jour. Parsers/transforms : normalisation des formats propriétaires (Check Point, Palo Alto, CrowdStrike)." },
              { heading: "Detection Engineering — règles SIGMA et Yara", detail: "SIGMA : format standard ouvert pour les règles de détection SIEM (indépendant du SIEM). Convertisseur : sigma-cli convertit une règle SIGMA en SPL/KQL/Lucene. Exemple : règle SIGMA pour détecter Mimikatz → converter en règle Splunk. YARA : langage de pattern matching pour identifier des malwares dans des fichiers/mémoire. Rules YARA publiques : YARA-Rules repository, Awesome YARA (GitHub). MITRE ATT&CK mapping : chaque règle de détection mappée à une technique ATT&CK — mesurer la couverture." },
              { heading: "SOAR — Security Orchestration, Automation and Response", detail: "SOAR automatise les playbooks de réponse : alert triage → enrichissement (VirusTotal, Shodan, WHOIS) → notification → containment (blocage IP, isolement endpoint via EDR). Plateformes : Splunk SOAR (ex-Phantom), Microsoft Sentinel Logic Apps, XSOAR (Palo Alto), TheHive + Cortex (open-source). ROI SOAR : réduction du MTTR de 80%, permet aux analystes de traiter 10x plus d'alertes. Prerequis : processus matures et playbooks documentés avant d'automatiser." },
            ],
            quiz: [
              { q: "SIGMA est :", opts: ["Un outil SOAR", "Un format standard ouvert pour les règles de détection SIEM", "Un framework de threat intelligence", "Un scanner de vulnérabilités"], a: 1 },
              { q: "SOAR réduit principalement :", opts: ["La surface d'attaque", "Le MTTR (Mean Time To Respond) en automatisant les playbooks de réponse", "Le nombre de logs ingérés", "Le coût des licences SIEM"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-1", title: "Détection des anomalies avancées", badge: "🥈",
        description: "UEBA, ML appliqué à la détection et chasse aux menaces (threat hunting) avancée.",
        cours: [
          {
            id: "c4-1-0", type: "text", title: "UEBA, ML et Threat Hunting avancé", duration: "8 min",
            content: [
              { heading: "UEBA — User and Entity Behavior Analytics", detail: "UEBA construit des baselines comportementales : heure de connexion habituelle, volume de données transféré, applications utilisées, ressources accédées. Détection d'anomalies : connexion à 3h du matin depuis un pays inhabituel, exfiltration de 50 GB vers Dropbox (baseline : 500 MB/mois), accès à 10 000 fichiers RH en une heure (possible exfiltration d'un insider). Solutions : Splunk UBA, Microsoft Sentinel UEBA, Exabeam. Insider threat detection : UEBA détecte les anomalies comportementales avant qu'une DLP puisse les bloquer." },
              { heading: "ML appliqué à la détection — sans signatures", detail: "Supervised ML : entraîné sur des données labellisées (benign/malicious) — Random Forest, XGBoost pour la classification de logs. Unsupervised : clustering (K-means) pour détecter des groupes comportementaux anormaux sans labels. NLP pour les logs : BERT fine-tuné sur des logs de sécurité pour détecter des séquences suspectes. Limitations : le ML génère des faux positifs — nécessite un entraînement sur les données spécifiques à l'organisation. Pas de remplacement des règles déterministes — complémentaire." },
              { heading: "Threat Hunting avancé — hypothèses et données", detail: "Threat hunting structuré : TaHiTI (Targeted Hunting integrating Threat Intelligence) methodology. Étapes : threat intelligence input (APT reports, MITRE ATT&CK) → hypothèse ('Assume APT29 used Golden Ticket in the last 30 days') → data collection (Kerberos TGT events, DC logs) → analytics (recherche d'anomalies dans les tickets Kerberos) → résultat (new detection rule ou TTP confirmée). Indicateurs avancés : Event ID 4769 (Kerberos ticket request avec RC4-HMAC au lieu d'AES = possible Kerberoasting)." },
            ],
            quiz: [
              { q: "UEBA détecte les menaces en :", opts: ["Analysant les signatures de malwares", "Construisant des baselines comportementales et détectant les déviations", "Scannant les vulnérabilités des endpoints", "Bloquant les connexions suspectes en temps réel"], a: 1 },
              { q: "L'Event ID 4769 avec chiffrement RC4-HMAC (au lieu d'AES) peut indiquer :", opts: ["Un accès légitime à un ticket Kerberos", "Une tentative de Kerberoasting (extraction de hash de service account)", "Un échec d'authentification", "Une rotation normale de ticket"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s4-2", title: "Forensics de logs", badge: "🥇",
        description: "Analyse forensique avancée de logs Windows, Linux et réseau pour la reconstruction d'incidents.",
        cours: [
          {
            id: "c4-2-0", type: "text", title: "Forensics Windows et Linux Event Logs", duration: "8 min",
            content: [
              { heading: "Windows Event Logs — IDs critiques", detail: "Authentication : 4624 (logon success — types 2=interactif, 3=network, 10=RemoteInteractive), 4625 (logon failed — codes d'erreur 0xC000006A wrong password, 0xC0000064 user not found), 4648 (explicit credentials logon = runas, possible lateral movement). Active Directory : 4768 (TGT request), 4769 (TGS request), 4771 (Kerberos pre-auth failed), 4776 (NTLM auth). Defense evasion : 4698 (scheduled task created), 1102 (audit log cleared — incident majeur), 7045 (new service installed)." },
              { heading: "Linux Forensics — /var/log et audit framework", detail: "Logs critiques Linux : /var/log/auth.log (authentifications SSH, sudo), /var/log/syslog (activité système), /var/log/secure (RHEL/CentOS), /var/log/audit/audit.log (auditd — traces précises des syscalls). auditd rules : -a always,exit -F arch=b64 -S execve -k exec_commands (tous les process exécutés). Détection crontab persistence : -w /var/spool/cron -p wa. Analyse des comptes : /etc/passwd (comptes avec UID 0 = root équivalent), /etc/sudoers, last/lastb (historique connexions)." },
              { heading: "Reconstruction d'incident — timeline forensique", detail: "Timeline forensique : utiliser log2timeline / Plaso pour créer une super-timeline combinant tous les artefacts (event logs, MFT, prefetch, browser history, $MFT). Outils : Autopsy (GUI forensics), Volatility (forensics mémoire RAM), FTK Imager. Ordre de volatilité : RAM → swap → processus → connexions réseau → logs → disque. Chain of custody : intégrité des preuves — hash SHA256 de chaque artefact, jamais modifier la source (analyser sur une copie)." },
            ],
            quiz: [
              { q: "L'Event ID Windows 1102 signifie :", opts: ["Un logon réussi", "L'effacement du log de sécurité — signe d'une tentative de dissimulation", "Un service installé", "Un scheduled task créé"], a: 1 },
              { q: "L'ordre de volatilité en forensics impose d'analyser en premier :", opts: ["Le disque dur", "Les logs système", "La mémoire RAM (la plus volatile)", "Les fichiers de configuration"], a: 2 },
            ],
          },
        ],
      },
      {
        id: "s4-3", title: "Réponse aux incidents critiques", badge: "⭐",
        description: "Gestion d'un ransomware, APT et crise cyber — playbooks de réponse avancés.",
        cours: [
          {
            id: "c4-3-0", type: "text", title: "Réponse à un ransomware et APT", duration: "8 min",
            content: [
              { heading: "Ransomware response — les 1ères heures critiques", detail: "T+0 : détection (alerte EDR/SIEM, utilisateur signale des fichiers chiffrés). T+15min : isolation réseau des systèmes affectés (couper le switch/VLAN, pas éteindre — préserve la RAM pour forensics). T+30min : identification du patient zéro (premier système touché), vecteur d'infection (email ? RDP ? supply chain ?). T+1h : évaluation du scope (tous les systèmes du domaine ? sauvegardes affectées ?). T+2h : décision — payer (déconseillé) ou restauration depuis sauvegardes. Communication : CISO → DG → RSSI assureur → CNIL si données personnelles impactées (72h)." },
              { heading: "APT — Advanced Persistent Threat detection et réponse", detail: "APT caractéristiques : long dwell time (médiane 200+ jours avant détection), objectifs spécifiques (espionnage, sabotage, vol IP), TTP sophistiquées, persistance multiple. IOC vs IOA : un APT change ses IOC (IPs, domaines, hashes) mais garde ses IOA (comportements — patterns de commande, outils caractéristiques). Threat intel APT : MITRE ATT&CK Groups, Mandiant/FireEye APT reports. Forensics APT : analyser les logs sur 12+ mois, chercher les techniques d'evasion (timestomping, process injection, LOLBins)." },
              { heading: "Retex et amélioration continue post-incident", detail: "Post-mortem blameless : l'objectif est d'améliorer les processus, pas de punir. Questions clés : comment l'attaquant est-il entré (root cause) ? combien de temps est-il resté non détecté (dwell time) ? quelles défenses ont failli ? qu'est-ce qui a fonctionné ? Plan d'amélioration : nouvelles règles SIEM basées sur les TTPs observées, nouvelles règles EDR, formation ciblée. Purple Team : exercice combinant l'équipe offensive (Red) et défensive (Blue) pour tester et améliorer les détections en environnement contrôlé." },
            ],
            quiz: [
              { q: "Lors d'un incident ransomware, pourquoi ne pas éteindre immédiatement les systèmes ?", opts: ["Pour continuer à utiliser les applications", "Pour préserver les artefacts forensiques en mémoire RAM (processus malveillant, clés de chiffrement)", "Pour éviter de perdre des données chiffrées", "Pour maintenir la communication avec l'attaquant"], a: 1 },
              { q: "Un exercice Purple Team consiste à :", opts: ["Tester la sécurité physique des locaux", "Combiner attaque (Red) et défense (Blue) pour tester et améliorer les détections ensemble", "Former les développeurs à la sécurité", "Auditer la conformité ISO 27001"], a: 1 },
            ],
          },
        ],
      },
    ],
  },

  /* ────────────────────────────────────────────────────────────────────────
     MODULE 6 — Cryptographie avancée et protection des données
  ──────────────────────────────────────────────────────────────────────── */
  {
    id: 5, emoji: "🔐", title: "Cryptographie avancée",
    sub: "PKI, protocoles sécurisés, signature numérique et cryptographie post-quantique",
    accent: "#fbbf24", accentDim: "rgba(251,191,36,0.08)", accentBorder: "rgba(251,191,36,0.22)",
    tag: "Crypto", xp: 120, color: "#fbbf24",
    sessions: [
      {
        id: "s5-0", title: "Symétrique vs Asymétrique — expert", badge: "🥉",
        description: "Fondements mathématiques, algorithmes post-quantiques et crypto engineering.",
        cours: [
          {
            id: "c5-0-0", type: "video", title: "Cryptographie — fondements et algorithmes modernes", duration: "9 min",
            videoUrl: "https://www.youtube.com/embed/AQDCe585Lnc",
            description: "Chiffrement symétrique (AES-GCM), asymétrique (ECC, RSA), fonctions de hashage et protocoles de clé (DH, ECDH) — approche mathématique et pratique.",
            quiz: [
              { q: "AES-GCM est préféré à AES-CBC car il fournit :", opts: ["Une meilleure performance CPU", "Confidentialité ET authentification (AEAD — Authenticated Encryption with Associated Data)", "Des clés plus longues", "Un mode de chiffrement plus ancien"], a: 1 },
              { q: "Le protocole Diffie-Hellman permet :", opts: ["De chiffrer un message", "D'établir un secret partagé sur un canal non sécurisé sans échange préalable de clé", "De signer numériquement un document", "D'authentifier un utilisateur"], a: 1 },
            ],
          },
          {
            id: "c5-0-1", type: "text", title: "Chiffrement avancé et cryptographie post-quantique", duration: "8 min",
            content: [
              { heading: "Algorithmes symétriques — choisir le bon mode", detail: "AES-128/256 : sécurisé (brute force impossible avec hardware actuel). Modes : ECB (dangereux — même plaintext = même ciphertext), CBC (problèmes de padding oracle — POODLE), CTR (flux, parallélisable, pas d'authentification), GCM (recommandé — confidentialité + intégrité + AEAD). ChaCha20-Poly1305 : alternative AES pour les environnements sans AES-NI hardware (mobile, IoT) — adopté par TLS 1.3. Pour les mots de passe : bcrypt, scrypt, Argon2id (OWASP recommandé) — pas SHA ou MD5." },
              { heading: "ECC — Elliptic Curve Cryptography en pratique", detail: "ECC : sécurité équivalente à RSA avec des clés beaucoup plus courtes (P-256 ≈ RSA-3072). ECDSA : signature numérique basée sur ECC — utilisé dans les certificats TLS, Bitcoin. X25519 (Curve25519) : échange de clés Diffie-Hellman elliptique — résistant aux attaques par timing, utilisé dans TLS 1.3, Signal, WireGuard. Ed25519 : signatures EdDSA sur Curve25519 — plus rapide qu'ECDSA, résistant aux attaques par canaux cachés. Préférer les courbes standardisées NIST (P-256, P-384) ou Curve25519 aux courbes custom (potentielles backdoors)." },
              { heading: "Post-Quantum Cryptography — préparer l'après Q-Day", detail: "L'ordinateur quantique (algorithme de Shor) casserait RSA, ECC et DH actuels — horizon estimé 2030-2040. NIST PQC standardization : CRYSTALS-Kyber (key encapsulation — remplace ECDH), CRYSTALS-Dilithium et FALCON (signatures — remplacent ECDSA), SPHINCS+ (signatures basées sur hash). Migration : inventorier tous les usages crypto, prioriser les données à longue durée de sensibilité, déployer des algorithmes hybrides (classique + post-quantique). TLS 1.3 hybrid : ECDH + Kyber — Google et Cloudflare l'expérimentent déjà." },
            ],
            quiz: [
              { q: "Argon2id est recommandé pour :", opts: ["Chiffrer les fichiers en transit", "Hasher les mots de passe — memory-hard, résistant aux attaques GPU", "Signer des certificats TLS", "Générer des clés AES"], a: 1 },
              { q: "CRYSTALS-Kyber (NIST PQC) est destiné à remplacer :", opts: ["AES pour le chiffrement symétrique", "ECDH/RSA pour l'échange de clés face aux ordinateurs quantiques", "SHA-256 pour le hachage", "TLS 1.2"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s5-1", title: "PKI et certificats numériques", badge: "🥈",
        description: "Architecture PKI d'entreprise, gestion du cycle de vie des certificats et Certificate Transparency.",
        cours: [
          {
            id: "c5-1-0", type: "text", title: "PKI avancée — architecture et gestion opérationnelle", duration: "8 min",
            content: [
              { heading: "Architecture PKI hiérarchique", detail: "Root CA (offline) : autorité racine — clé privée stockée dans un HSM offline, air-gapped. Jamais connectée au réseau. Intermediate CA (online) : émet les certificats finaux — peut être révoquée sans impacter la Root CA. Policy CA : enforce les politiques d'émission (CPSi/CP — Certificate Practice Statement). PKI interne (Microsoft ADCS, EJBCA, HashiCorp Vault PKI) : certificats pour les services internes, VPN, Wi-Fi 802.1X, code signing. Rotation des clés Intermediate CA : tous les 3-5 ans (Root CA : 20 ans minimum)." },
              { heading: "Gestion du cycle de vie — ACME et automatisation", detail: "Problème : les certificats expirent (voir l'incident CrowdStrike 2023 lié à un certificat expiré). Solution : automatisation avec ACME protocol (RFC 8555) — Let's Encrypt, ACME clients (certbot, acme.sh), Vault PKI. Renouvellement automatique 30 jours avant expiration. Certificate Inventory : Censys, Shodan, ou scan interne pour inventorier tous les certificats exposés. SAN (Subject Alternative Names) : remplace les wildcards pour les certificats multi-domaines — meilleure granularité." },
              { heading: "CRL, OCSP et Certificate Pinning", detail: "Révocation : CRL (Certificate Revocation List) — liste distribuée, mise à jour périodique, volumineuse. OCSP (Online Certificate Status Protocol) — vérification temps réel, mais privacy concern et OCSP stapling. OCSP Stapling : le serveur pré-fetch la réponse OCSP et l'inclut dans le TLS handshake — élimine le SPOF OCSP. Certificate Transparency (CT) : tous les certificats TLS publics sont enregistrés dans des logs publics immuables — détection de certificats frauduleux (attaques MITM ou CA compromise). CAA Records DNS : spécifier quelles CA sont autorisées à émettre des certificats pour votre domaine." },
            ],
            quiz: [
              { q: "La Root CA d'une PKI doit être :", opts: ["Connectée à internet pour la révocation", "Offline et air-gapped — jamais connectée au réseau", "Gérée par un fournisseur cloud", "Renouvelée tous les 6 mois"], a: 1 },
              { q: "OCSP Stapling élimine :", opts: ["La nécessité de renouveler les certificats", "La dépendance au serveur OCSP lors du TLS handshake (pré-fetch par le serveur)", "Le besoin d'une PKI interne", "Les wildcards dans les certificats"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s5-2", title: "Sécurité des communications", badge: "🥇",
        description: "TLS 1.3, VPN modernes (WireGuard, IPSec) et architecture de communications sécurisées.",
        cours: [
          {
            id: "c5-2-0", type: "text", title: "TLS 1.3, VPN WireGuard et Zero Trust Network Access", duration: "8 min",
            content: [
              { heading: "TLS 1.3 — révolution du protocole", detail: "TLS 1.3 vs TLS 1.2 : suppression des algorithmes faibles (RSA key exchange, MD5, SHA-1, RC4, 3DES, tous les CBC ciphers), 0-RTT resume (performance), Forward Secrecy obligatoire (ECDHE uniquement). TLS 1.3 handshake : 1-RTT au lieu de 2-RTT pour TLS 1.2 — latence réduite. Cipher suites TLS 1.3 : AES-128/256-GCM-SHA256/384, ChaCha20-Poly1305-SHA256 — toutes AEAD. Configuration serveur sécurisée : Mozilla SSL Configuration Generator (intermediate/modern profile), HSTS avec preload, CSP, HPKP déprécié (remplacé par CT + CAA)." },
              { heading: "WireGuard vs OpenVPN vs IPSec", detail: "WireGuard : 4000 lignes de code (vs 600 000 pour OpenSSL) — surface d'attaque minimale, cryptographie moderne (Curve25519, ChaCha20, Poly1305, BLAKE2s), performance 3-4x supérieure à OpenVPN. Adopté dans Linux kernel 5.6, intégré dans Android, iOS, macOS. OpenVPN : mature, flexible, large compatibilité, mais lent et complexe. IPSec/IKEv2 : natif sur tous les OS, performant, mais configuration complexe, historique de backdoors. Site-to-site : IPSec ou WireGuard. Remote access : WireGuard (Tailscale, Cloudflare WARP) ou VPN SSL." },
              { heading: "ZTNA vs VPN traditionnel — Zero Trust Network Access", detail: "VPN traditionnel : une fois connecté, accès à tout le réseau interne — périmètre de confiance trop large. ZTNA : accès granulaire application par application, authentification continue, vérification de la posture du device (patch level, EDR actif, compliance). Solutions : Cloudflare Access, Zscaler Private Access, Palo Alto Prisma Access, BeyondCorp (Google). Identity-aware proxy : chaque requête est vérifiée (MFA, device trust, context) — implémentation concrète du Zero Trust. Migration VPN → ZTNA : approche progressive, commencer par les contractors et les accès externes." },
            ],
            quiz: [
              { q: "TLS 1.3 impose obligatoirement :", opts: ["RSA comme algorithme d'échange de clés", "Forward Secrecy via ECDHE — même si la clé serveur est compromise, les sessions passées restent sécurisées", "SHA-1 pour la compatibilité", "Un handshake en 3-RTT"], a: 1 },
              { q: "ZTNA diffère d'un VPN traditionnel car :", opts: ["Il utilise un protocole de chiffrement différent", "Il donne un accès granulaire par application avec vérification continue vs un accès réseau complet", "Il est plus lent mais plus sécurisé", "Il ne nécessite pas d'authentification"], a: 1 },
            ],
          },
        ],
      },
      {
        id: "s5-3", title: "Signature numérique et intégrité", badge: "⭐",
        description: "Code signing, document signing, blockchain et garanties d'intégrité avancées.",
        cours: [
          {
            id: "c5-3-0", type: "text", title: "Code Signing, non-répudiation et chaîne de confiance", duration: "7 min",
            content: [
              { heading: "Code Signing — supply chain security", detail: "Code signing : le développeur/éditeur signe cryptographiquement le code avec sa clé privée. L'OS/utilisateur vérifie la signature avant exécution — garantit l'authenticité (l'éditeur est bien celui qu'il prétend) et l'intégrité (le code n'a pas été modifié). Attaques supply chain : SolarWinds (2020) — code signé compromis dans le build system, 18 000 clients infectés. Mesures : Secure Build Environment isolé, signing HSM dédié, SBOM (Software Bill of Materials), Sigstore (standard open-source de code signing). Windows : Authenticode (SHA-256), macOS : Apple Notarization + Gatekeeper." },
              { heading: "Timestamping — validité après expiration du certificat", detail: "Problème : si le certificat de signature expire ou est révoqué, la signature devient invalide. Solution : RFC 3161 Trusted Timestamping — une TSA (Timestamp Authority) certifiée appose un timestamp signé cryptographiquement au moment de la signature. Le timestamp prouve que le document existait et était signé à ce moment précis — valide la signature même après expiration du certificat. Applications : eIDAS (règlement EU sur la signature électronique), documents légaux, logs d'audit horodatés." },
              { heading: "Blockchain pour l'intégrité — cas d'usage réels", detail: "Blockchain = registre distribué, immuable, résistant à la falsification. Cas d'usage sécurité : Certificate Transparency (Google) utilise un log append-only similaire à une blockchain pour les certificats TLS. Hashicorp Vault audit log : logs append-only avec hashing en chaîne (chaque entrée hash inclut le hash de la précédente). Supply chain : sigstore/Rekor — log append-only public pour les artefacts signés. Limites : la blockchain ne prouve pas la véracité du contenu (garbage in = garbage out), seulement l'immuabilité depuis l'insertion." },
            ],
            quiz: [
              { q: "Le code signing ne peut à lui seul garantir la sécurité si :", opts: ["Le certificat a plus de 2 ans", "L'environnement de build est compromis (supply chain attack — SolarWinds)", "Le code n'est pas open-source", "Le hash SHA-1 est utilisé"], a: 1 },
              { q: "RFC 3161 Trusted Timestamping résout le problème de :", opts: ["La performance de chiffrement", "La validité des signatures après expiration ou révocation du certificat de signature", "La gestion des clés PKI", "La synchronisation des certificats TLS"], a: 1 },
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
   COURS OPTIONNELS — débloqués après 100% parcours Expert
══════════════════════════════════════════════════════════════════════════════ */
const COURS_OPTIONNELS = [
  {
    id: "opt-0", emoji: "🧠", tag: "Red Team", accent: "#f87171",
    title: "Red Team Operations avancées",
    description: "Simulations d'attaque full-scope, C2 personnalisé et évasion EDR moderne.",
    duration: "45 min", level: "Expert+",
    topics: [
      { icon: "🎯", label: "C2 Infrastructure & Domain Fronting" },
      { icon: "🔴", label: "EDR Bypass — Process Injection & Hollowing" },
      { icon: "🛰️", label: "Active Directory — Golden/Diamond Ticket" },
      { icon: "📡", label: "Command & Control — Sliver & Havoc Framework" },
    ],
    videoUrl: "https://www.youtube.com/embed/borfuQGrB8g",
    content: [
      { heading: "C2 Infrastructure sécurisée", detail: "Un C2 (Command & Control) professionnel utilise des redirecteurs (redirectors) pour masquer l'IP réelle du serveur C2. Domain Fronting : exploite les CDN (Cloudflare, Azure, AWS CloudFront) pour tunneler le trafic C2 derrière des domaines légitimes — détection quasi-impossible au niveau réseau. Malleable C2 Profile (Cobalt Strike) : personnalise l'apparence du trafic C2 pour ressembler à du trafic légitime (Google Analytics, Microsoft Update)." },
      { heading: "EDR Bypass — techniques modernes", detail: "Les EDR modernes (CrowdStrike, SentinelOne) surveillent les syscalls Windows via kernel hooks et ETW (Event Tracing for Windows). Bypass techniques : Direct Syscalls (contourne les hooks userland), Heaven's Gate (passage 32→64 bits), Process Hollowing (injection dans un processus légitime comme svchost.exe), PPID Spoofing (usurper le parent process ID pour paraître légitime). Donut, Shellter, ScareCrow : outils de génération de shellcode évasif." },
      { heading: "Active Directory — attaques Kerberos avancées", detail: "Golden Ticket : forge un TGT en utilisant le hash KRBTGT — donne un accès total au domaine pendant 10 ans. Nécessite d'avoir préalablement compromis le DC. Diamond Ticket (2022) : variante plus furtive — modifie un ticket légitime au lieu d'en forger un. Détection : Event ID 4769 avec chiffrement RC4, pas de TGT préalable (Event 4768). Silver Ticket : forge un TGS pour un service spécifique sans interaction avec le DC. AS-REP Roasting : cibler les comptes sans pré-auth Kerberos requise." },
    ],
    quiz: [
      { q: "Le Domain Fronting dissimule le C2 en :", opts: ["Chiffrant le trafic C2", "Faisant transiter le trafic via des CDN légitimes (Cloudflare, Azure)", "Utilisant des IPs dynamiques", "Fragmentant les paquets TCP"], a: 1 },
      { q: "Un Golden Ticket Kerberos nécessite :", opts: ["Un accès WinRM", "Le hash KRBTGT — obtenu uniquement via compromission du Domain Controller", "Les credentials d'un Domain Admin", "L'accès à LDAP"], a: 1 },
    ],
  },
  {
    id: "opt-1", emoji: "🔬", tag: "Malware", accent: "#a78bfa",
    title: "Malware Analysis & Reverse Engineering",
    description: "Analyse statique et dynamique de malwares, décompilation et sandbox evasion.",
    duration: "50 min", level: "Expert+",
    topics: [
      { icon: "🧬", label: "Analyse statique — IDA Pro & Ghidra" },
      { icon: "🔬", label: "Analyse dynamique — sandbox & API monitoring" },
      { icon: "🐛", label: "Obfuscation & Packing — UPX, custom packers" },
      { icon: "🦠", label: "Ransomware Anatomy — chiffrement & C2" },
    ],
    videoUrl: "https://www.youtube.com/embed/9eq4_NfHGNE",
    content: [
      { heading: "Analyse statique — sans exécuter le malware", detail: "Outils : Ghidra (NSA, gratuit), IDA Pro (standard industrie, payant), Cutter (Rizin GUI). Étapes : strings (FLOSS pour les strings obfusquées), imports (fonctions Windows API utilisées — CreateRemoteThread = injection, CryptEncrypt = ransomware), entropie (haute entropie = chiffré/packé), sections PE anormales. DIE (Detect-It-Easy) : identifier le packer/protecteur utilisé. YARA rules : créer des signatures basées sur les patterns uniques identifiés." },
      { heading: "Analyse dynamique — observer le comportement", detail: "Sandbox : Any.run (interactif), Cuckoo (self-hosted), VirusTotal sandbox. Process Monitor (Sysinternals) : toutes les opérations fichier/registre/réseau. API Monitor : hooks sur les API Windows appelées. Wireshark : capture réseau — identifier le C2, les DNS suspects, l'exfiltration. Fakenet-NG : simule internet pour capturer les connexions C2 sans risque réel. INetSim : simulation complète des services réseau." },
      { heading: "Sandbox Evasion — techniques modernes", detail: "Les malwares modernes détectent l'environnement d'analyse : CPUID (vérifie si VM), nombre de CPU (<2 = sandbox), taille RAM (<4GB = sandbox), uptime (<5min = sandbox), mouse movement (pas de mouvement = sandbox), username (Administrator, sandbox = suspect), sleep() long pour bypasser les timeout de sandbox. Contre-mesures : émulation améliorée, exécution longue durée, profils utilisateurs réalistes." },
    ],
    quiz: [
      { q: "Ghidra est utilisé pour :", opts: ["Scanner les ports réseau", "Décompiler et analyser statiquement du code binaire malveillant", "Simuler un environnement sandbox", "Générer des règles YARA automatiquement"], a: 1 },
      { q: "Un malware vérifiant le nombre de CPU (<2) tente de :", opts: ["Optimiser ses performances", "Détecter qu'il s'exécute dans une sandbox pour se désactiver", "Exploiter un bug CPU", "Mesurer la charge du système"], a: 1 },
    ],
  },
  {
    id: "opt-2", emoji: "☁️", tag: "Cloud Pen", accent: "#38bdf8",
    title: "Cloud Pentesting — AWS & Azure",
    description: "Tests d'intrusion en environnement cloud : IAM exploitation, SSRF → RCE et privilege escalation.",
    duration: "55 min", level: "Expert+",
    topics: [
      { icon: "🔑", label: "IAM Privilege Escalation — AWS & Azure" },
      { icon: "🌐", label: "SSRF → IMDS → IAM credentials" },
      { icon: "🪣", label: "S3 Bucket Exploitation & Data Exfiltration" },
      { icon: "🐳", label: "Container Escape & K8s Cluster Takeover" },
    ],
    videoUrl: "https://www.youtube.com/embed/5nCALTuXTak",
    content: [
      { heading: "AWS IAM Privilege Escalation", detail: "Techniques d'escalade IAM AWS : iam:CreatePolicyVersion (créer une version de policy avec AdministratorAccess), iam:AttachUserPolicy (s'attribuer une policy existante), iam:CreateAccessKey sur d'autres comptes, sts:AssumeRole vers un rôle plus privilégié, ec2:RunInstances + iam:PassRole (lancer une EC2 avec un rôle admin et exécuter des commandes via user-data). Outil : Pacu (AWS exploitation framework) — automatise les 40+ techniques d'escalade IAM." },
      { heading: "SSRF → IMDS → Compromise complète", detail: "Chaîne d'attaque classique cloud : SSRF dans une application web hébergée sur EC2 → requête vers http://169.254.169.254/latest/meta-data/iam/security-credentials/ → exfiltration des credentials IAM temporaires du rôle de l'instance → utilisation des credentials pour appeler les API AWS → selon les permissions du rôle, potentiellement admin complet sur le compte AWS. Mitigation : IMDSv2 obligatoire, rôles IAM avec permissions minimales." },
      { heading: "Container Escape et K8s Cluster Takeover", detail: "Container Escape vecteurs : Docker socket monté (/var/run/docker.sock — équivaut à root sur l'hôte), privileged container (accès au namespace host), hostPID/hostNetwork, CAP_SYS_ADMIN capability. K8s privilege escalation : RBAC misconfiguration (verbs: ['*'] sur resources: ['*']), service account token avec droits excessifs (automountServiceAccountToken: true), exploiter les secrets K8s montés par défaut dans les pods (KUBERNETES_SERVICE_HOST env variable)." },
    ],
    quiz: [
      { q: "La chaîne SSRF → IMDS → Credentials permet :", opts: ["D'injecter du SQL dans RDS", "D'exfiltrer les credentials IAM temporaires du rôle EC2 via SSRF", "De déchiffrer les données S3", "D'accéder aux logs CloudTrail"], a: 1 },
      { q: "Un container avec le Docker socket monté équivaut à :", opts: ["Un accès réseau privilégié", "Un accès root sur l'hôte Docker — escape immédiat", "Un accès K8s admin", "Un accès limité au container uniquement"], a: 1 },
    ],
  },
  {
    id: "opt-3", emoji: "🛡️", tag: "Threat Intel", accent: "#34d399",
    title: "Threat Intelligence & OSINT avancé",
    description: "Collecte et analyse de threat intelligence, dark web monitoring et attribution d'acteurs.",
    duration: "40 min", level: "Expert+",
    topics: [
      { icon: "🕵️", label: "OSINT avancé — Maltego & Shodan Dorks" },
      { icon: "🌑", label: "Dark Web Monitoring — Tor & I2P" },
      { icon: "🎭", label: "Attribution — TTPs & Diamond Model" },
      { icon: "📊", label: "MISP & Threat Intel Platform" },
    ],
    videoUrl: "https://www.youtube.com/embed/qwA6MmbeGNo",
    content: [
      { heading: "OSINT avancé — Maltego et graph analysis", detail: "Maltego : outil de visualisation OSINT qui automatise les transformations (email → domaines → IPs → certificats → personnes). Transforms utiles : Have I Been Pwned (vérifier les breaches), BuiltWith (technologies du site), Shodan (appareils connectés), PassiveTotal (historique DNS). OSINT Framework (osintframework.com) : catalogue exhaustif des sources. Google Dorks avancés : 'site:pastebin.com email@company.com', 'inurl:admin site:company.com', 'filetype:xlsx site:company.com employees'." },
      { heading: "Dark Web Monitoring — intelligence proactive", detail: "Dark web ≠ illégal — c'est un outil de threat intelligence. Sources légitimes : forums de cybercriminalité (monitoring des mentions de votre entreprise), marchés de credentials (Have I Been Pwned, DeHashed), paste sites (Pastebin, Ghostbin). Outils : DarkSearch.io, OnionSearch, Tor Browser (pour accès .onion légitimes). Cas d'usage : détecter si des credentials de votre entreprise sont en vente avant qu'ils soient exploités, surveiller les annonces de 0-day ciblant vos technologies." },
      { heading: "Attribution — Diamond Model et MISP", detail: "Diamond Model (Caltagirone et al.) : framework d'attribution qui lie Adversary, Infrastructure, Capability et Victim. Permet d'identifier des patterns cross-incidents même quand les IOC changent. MISP (Malware Information Sharing Platform) : plateforme open-source de partage de threat intelligence. Formats standards : STIX 2.1 / TAXII 2.1 pour l'échange inter-organisations. APT groups : MITRE ATT&CK Groups catalogue (APT28/Fancy Bear, APT29/Cozy Bear, Lazarus Group) — TTPs caractéristiques de chaque groupe." },
    ],
    quiz: [
      { q: "MISP est utilisé pour :", opts: ["Scanner des vulnérabilités", "Partager des indicateurs de threat intelligence entre organisations", "Analyser des malwares", "Auditer les configurations cloud"], a: 1 },
      { q: "Le Diamond Model d'attribution relie :", opts: ["CVE, CVSS, CWE et CPE", "Adversary, Infrastructure, Capability et Victim pour l'analyse des incidents", "SIEM, SOAR, EDR et NDR", "Red Team, Blue Team, Purple Team et White Team"], a: 1 },
    ],
  },
  {
    id: "opt-4", emoji: "⚖️", tag: "GRC", accent: "#fbbf24",
    title: "Gouvernance, Risques & Conformité avancée",
    description: "CISO mindset, risk quantification (FAIR), programme de sécurité mature et audits ISO/SOC2.",
    duration: "40 min", level: "Expert+",
    topics: [
      { icon: "📐", label: "FAIR — Factor Analysis of Information Risk" },
      { icon: "🏗️", label: "Programme de sécurité — Roadmap CISO" },
      { icon: "✅", label: "Audit ISO 27001 — préparer la certification" },
      { icon: "💼", label: "Communication C-Suite et gestion du budget cyber" },
    ],
    videoUrl: "https://www.youtube.com/embed/DLWdQaWs7Xs",
    content: [
      { heading: "FAIR — quantification financière du risque cyber", detail: "FAIR (Factor Analysis of Information Risk) : modèle de quantification du risque en termes financiers — pas de matrices 3×3 subjectives. Formule : Risk = Loss Event Frequency × Loss Magnitude. LEF = TEF (Threat Event Frequency) × Vulnerability. LM = Primary Loss + Secondary Risk (réputation, amendes, litiges). Simulation Monte Carlo : générer 10 000 scénarios pour obtenir une distribution de pertes annuelles (ALE — Annual Loss Expectancy). Aide les CISO à justifier les investissements sécurité en ROI." },
      { heading: "Programme de sécurité CISO — roadmap sur 3 ans", detail: "Année 1 — Fondations : inventaire des actifs (CMDB), classification des données, déploiement EDR/SIEM/MFA, politique de patch management. Année 2 — Maturité : programme de vulnerability management continu, SOC interne ou MDR, IAM/PAM, sensibilisation utilisateurs (phishing simulations). Année 3 — Optimisation : Zero Trust architecture, purple team exercises, threat hunting, certification ISO 27001, SBOM et supply chain security. Mesure de maturité : CMMI, CIS CSC, NIST CSF." },
      { heading: "Communication C-Suite — traduire le cyber en business", detail: "Le CISO moderne est un business enabler, pas un department du 'no'. Dashboard C-Suite : 3-5 métriques max (MTTD, MTTR, % assets patched dans le SLA, incidents P1 ce trimestre, score conformité). Présentation board : risque résiduel en euros (FAIR), couverture assurantielle cyber, comparaison benchmarks sectoriels (ISAC), top 3 risques et plan d'action. Budget : justifier par le risque réduit (FAIR ROI) plutôt que par les coûts de la concurrence." },
    ],
    quiz: [
      { q: "FAIR quantifie le risque cyber en :", opts: ["Score de 1 à 10 (rouge/orange/vert)", "Termes financiers (pertes annuelles attendues) via Monte Carlo", "Nombre de vulnérabilités critiques", "Niveau de maturité CMMI"], a: 1 },
      { q: "La priorité d'une roadmap CISO Année 1 est :", opts: ["Lancer un bug bounty public", "Établir les fondations : inventaire actifs, EDR/SIEM/MFA, patch management", "Certifier ISO 27001", "Déployer Zero Trust complet"], a: 1 },
    ],
  },
  {
    id: "opt-5", emoji: "🔩", tag: "Hardening", accent: "#22d3ee",
    title: "Hardening avancé — OS, réseau et conteneurs",
    description: "CIS Benchmarks, SELinux/AppArmor, Kubernetes hardening et supply chain sécurisée.",
    duration: "45 min", level: "Expert+",
    topics: [
      { icon: "🐧", label: "Linux Hardening — SELinux, AppArmor, auditd" },
      { icon: "🪟", label: "Windows Hardening — CIS, STIG, Defender" },
      { icon: "🐳", label: "Kubernetes Hardening — NSP, OPA, RBAC" },
      { icon: "🔗", label: "Supply Chain Security — SLSA & Sigstore" },
    ],
    videoUrl: "https://www.youtube.com/embed/pjJsn5qFSsw",
    content: [
      { heading: "Linux Hardening — SELinux et AppArmor", detail: "SELinux (RHEL/CentOS) : MAC enforcement avec des policies (Type Enforcement). Modes : Enforcing (bloque), Permissive (log uniquement), Disabled. Best practice : ne jamais désactiver SELinux — créer des policies personnalisées avec audit2allow. AppArmor (Ubuntu/Debian) : profiles par application limitant les accès fichiers et réseau. auditd : framework de journalisation des syscalls — règles permettant de tracer toute exécution de commande (execve), modification de fichiers critiques, élévation de privilèges." },
      { heading: "Kubernetes Hardening — RBAC et Pod Security", detail: "RBAC K8s : principle of least privilege sur les ServiceAccounts — éviter les ClusterRoleBindings larges, auditer avec kubectl auth can-i. Pod Security Standards (remplace PodSecurityPolicy) : Baseline (bloque les conteneurs privilégiés), Restricted (ultime — non-root, read-only filesystem, no capabilities). Network Policies : deny-all par défaut + whitelist des communications inter-pods. OPA Gatekeeper : admission controller qui enforce des politiques custom (ex: interdire les images sans digest SHA256). Trivy / Grype : scan des vulnerabilités dans les images conteneurs." },
      { heading: "SLSA — Supply Chain Levels for Software Artifacts", detail: "SLSA (Google) : framework en 4 niveaux pour sécuriser la chaîne de production logicielle. SLSA 1 : build process documenté. SLSA 2 : build service génère une provenance signée. SLSA 3 : build service isolé et auditable. SLSA 4 : build hermétique, reproductible, two-party review. Sigstore / Rekor : log de transparence pour les artefacts signés — chaque build est enregistré de façon immuable. SBOM (Software Bill of Materials) : CycloneDX ou SPDX — inventaire de toutes les dépendances." },
    ],
    quiz: [
      { q: "SELinux en mode 'Permissive' :", opts: ["Bloque toutes les violations de policy", "Désactive SELinux complètement", "Journalise les violations sans bloquer — utile pour développer des policies", "Applique uniquement les policies pour root"], a: 2 },
      { q: "SLSA Level 3 garantit :", opts: ["Que le code source est open-source", "Que le build est isolé et génère une provenance signée et auditable", "Que toutes les dépendances sont exemptes de CVE", "Un build reproductible bit-à-bit"], a: 1 },
    ],
  },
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
          <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 500 }}>Niveau Expert</div>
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
/* ══════════════════════════════════════════════════════════════════════════════
   OPT COURS VIEW — affichage d'un cours optionnel avec quiz final
══════════════════════════════════════════════════════════════════════════════ */
function OptCoursView({ cours, done, prevResult, onComplete, onBack }) {
  const [phase, setPhase] = useState("content"); // "content" | "quiz" | "result"
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [tab, setTab] = useState("video");
  const total = cours.quiz.length;
  const score = cours.quiz.reduce((a, q, i) => a + (answers[i] === q.a ? 1 : 0), 0);
  const pct = Math.round(score / total * 100);
  const passed = pct >= 60;

  const pick = i => {
    if (sel !== null) return;
    setSel(i);
    setAnswers(p => ({ ...p, [qi]: i }));
    setTimeout(() => {
      if (qi < total - 1) { setQi(q => q + 1); setSel(null); }
      else setPhase("result");
    }, 900);
  };

  if (phase === "result") return (
    <div className="as au" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div className="card" style={{ padding: "32px 28px", borderColor: passed ? "rgba(52,211,153,.2)" : "rgba(248,113,113,.15)" }}>
        <div style={{ textAlign: "center", paddingBottom: 22, borderBottom: "1px solid var(--border)", marginBottom: 22 }}>
          <div style={{ fontSize: 48, marginBottom: 10 }}>{passed ? "🏆" : "📘"}</div>
          <div className="serif" style={{ fontSize: 22, color: "var(--text)", marginBottom: 5, fontStyle: "italic" }}>
            {passed ? "Cours optionnel validé !" : "Continuez vos révisions"}
          </div>
          <div style={{ fontSize: 12, color: "var(--text3)" }}>
            {cours.emoji} {cours.title}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 10, marginBottom: 20 }}>
          {[
            { l: "Score", v: `${score}/${total}`, c: cours.accent },
            { l: "Réussite", v: `${pct}%`, c: passed ? "#34d399" : "#fbbf24" },
            { l: "Seuil", v: "60%", c: "var(--text3)" }
          ].map(({ l, v, c }) => (
            <div key={l} style={{ padding: "14px 10px", borderRadius: 8, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", textAlign: "center" }}>
              <div className="mono" style={{ fontSize: 20, color: c, marginBottom: 5, fontWeight: 500 }}>{v}</div>
              <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{l}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 5, marginBottom: 20 }}>
          {cours.quiz.map((qq, i) => { const ok = answers[i] === qq.a; return (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 8, background: "rgba(255,255,255,.02)", border: `1px solid ${ok ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.12)"}` }}>
              <div style={{ width: 18, height: 18, borderRadius: "50%", background: ok ? "rgba(52,211,153,.12)" : "rgba(248,113,113,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {ok ? Ic.check("#34d399", 9) : <span style={{ color: "#f87171", fontSize: 9, fontWeight: 700 }}>✕</span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 11.5, color: "var(--text2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{qq.q}</div>
                {!ok && <div style={{ fontSize: 11, color: cours.accent, marginTop: 2 }}>{qq.opts[qq.a]}</div>}
              </div>
            </div>
          ); })}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {passed
            ? <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => onComplete(score, total)}>{Ic.check()} Terminer</button>
            : <button className="btn btn-primary btn-lg" style={{ flex: 1, background: cours.accent }} onClick={() => { setPhase("quiz"); setQi(0); setSel(null); setAnswers({}); }}>Réessayer</button>
          }
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
        </div>
      </div>
    </div>
  );

  if (phase === "quiz") {
    const q = cours.quiz[qi];
    return (
      <div className="au" style={{ maxWidth: 540, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
          <button className="btn btn-subtle btn-xs" onClick={() => setPhase("content")}>{Ic.back()} Retour au cours</button>
          <span style={{ fontSize: 11.5, color: "var(--text3)" }}>{cours.quiz.length} questions · Seuil 60%</span>
        </div>
        <div className="card" style={{ padding: "24px", borderColor: `${cours.accent}25` }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 10 }}>
            {cours.emoji} Quiz — Q{qi + 1}/{total}
          </div>
          <div style={{ display: "flex", gap: 4, marginBottom: 18 }}>
            {cours.quiz.map((_, i) => <div key={i} style={{ height: 3, flex: 1, borderRadius: 99, background: i < qi ? cours.accent : i === qi ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.06)", transition: "all .3s" }} />)}
          </div>
          <div style={{ fontSize: 15, fontWeight: 500, color: "var(--text)", lineHeight: 1.6, marginBottom: 18 }}>{q.q}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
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
        </div>
      </div>
    );
  }

  // Content phase
  return (
    <div className="au" style={{ maxWidth: 980, margin: "0 auto" }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, fontSize: 12, color: "var(--text3)" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack} style={{ gap: 5 }}>{Ic.back()} Cours optionnels</button>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: cours.accent }}>{cours.emoji} {cours.title}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 12, alignItems: "start" }}>
        {/* LEFT panel */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div className="card" style={{ padding: "16px", borderColor: `${cours.accent}30`, position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: 0, right: 0, width: 120, height: 120, borderRadius: "50%", background: cours.accent, opacity: .06, filter: "blur(40px)", transform: "translate(30px,-30px)", pointerEvents: "none" }} />
            <div style={{ position: "relative" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 42, height: 42, borderRadius: 11, background: `${cours.accent}15`, border: `1px solid ${cours.accent}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, flexShrink: 0 }}>{cours.emoji}</div>
                <div>
                  <span className="badge badge-outline" style={{ color: cours.accent, borderColor: `${cours.accent}40`, fontSize: 9, marginBottom: 4, display: "block" }}>{cours.tag} · Expert+</span>
                  <div style={{ fontSize: 11.5, fontWeight: 600, color: "var(--text)", lineHeight: 1.3 }}>{cours.title}</div>
                </div>
              </div>
              <p style={{ fontSize: 11.5, color: "var(--text3)", lineHeight: 1.55, marginBottom: 10 }}>{cours.description}</p>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                <span style={{ fontSize: 10, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>{Ic.clock()} {cours.duration}</span>
                <span style={{ fontSize: 10, color: "var(--text3)" }}>· {cours.content.length} sections</span>
              </div>
            </div>
          </div>
          <div className="card" style={{ padding: "12px 10px" }}>
            <div style={{ fontSize: 9.5, fontWeight: 600, color: "var(--text3)", textTransform: "uppercase", letterSpacing: ".08em", padding: "0 6px", marginBottom: 8 }}>Contenu</div>
            {[{ id: "video", label: "Vidéo de référence", icon: "▶" }, { id: "text", label: "Notes de cours", icon: "▤" }].map(t => (
              <button key={t.id} className={`ctab ${tab === t.id ? "ct-on" : ""}`} style={{ borderColor: tab === t.id ? `${cours.accent}30` : "transparent", color: tab === t.id ? cours.accent : undefined }} onClick={() => setTab(t.id)}>
                <span style={{ fontSize: 12 }}>{t.icon}</span>
                <span style={{ fontSize: 12 }}>{t.label}</span>
              </button>
            ))}
          </div>
          <button className="btn btn-primary" style={{ justifyContent: "center", borderRadius: 10, background: cours.accent, color: "#060810" }} onClick={() => setPhase("quiz")}>
            {done ? "Repasser le quiz" : "Démarrer le quiz"} {Ic.arrow("#060810")}
          </button>
          {done && prevResult && (
            <div style={{ padding: "9px 12px", borderRadius: 9, background: "rgba(52,211,153,.05)", border: "1px solid rgba(52,211,153,.18)", display: "flex", alignItems: "center", gap: 8 }}>
              {Ic.check("#34d399")} <span style={{ fontSize: 12, color: "#34d399", fontWeight: 500 }}>Score précédent : {prevResult.score}/{prevResult.total}</span>
            </div>
          )}
        </div>
        {/* RIGHT panel */}
        <div className="card" style={{ overflow: "hidden" }}>
          <div style={{ padding: "18px 22px 14px", borderBottom: "1px solid var(--border)", background: `linear-gradient(135deg,${cours.accent}08,transparent)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
              <span className="badge badge-outline" style={{ color: cours.accent, borderColor: `${cours.accent}40`, fontSize: 9 }}>{cours.tag}</span>
              <span style={{ fontSize: 11, color: "var(--text3)" }}>{Ic.clock()} {cours.duration}</span>
            </div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", lineHeight: 1.3 }}>{cours.title}</h2>
          </div>
          <div style={{ padding: "22px" }}>
            {tab === "video" ? (
              <>
                <div className="vid-wrap" style={{ marginBottom: 16 }}>
                  <iframe src={cours.videoUrl} title={cours.title} allowFullScreen allow="accelerometer;autoplay;clipboard-write;encrypted-media;gyroscope;picture-in-picture" />
                </div>
                <div style={{ padding: "12px 14px", borderRadius: 9, background: `${cours.accent}08`, border: `1px solid ${cours.accent}18` }}>
                  <div style={{ fontSize: 10, fontWeight: 600, color: cours.accent, textTransform: "uppercase", letterSpacing: ".07em", marginBottom: 4 }}>Points abordés</div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
                    {cours.topics.map((t, i) => (
                      <span key={i} style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 7, background: "rgba(255,255,255,.03)", border: "1px solid var(--border)", fontSize: 12, color: "var(--text2)" }}>
                        <span>{t.icon}</span>{t.label}
                      </span>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {cours.content.map((block, i) => (
                  <div key={i} className={`cp au d${i + 1}`}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div className="cp-num" style={{ background: `${cours.accent}15`, border: `1px solid ${cours.accent}30`, color: cours.accent }}>
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>{block.heading}</span>
                    </div>
                    <p style={{ fontSize: 13, color: "var(--text2)", lineHeight: 1.7, paddingLeft: 32 }}>{block.detail}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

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
export default function DashboardProExpert({ onNavigateToPro, onNavigate, initialUser }) {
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
  const [optCoursOpen, setOptCoursOpen] = useState(null);
  const [optQuizDone, setOptQuizDone] = useState(new Set());
  const [optQuizResults, setOptQuizResults] = useState({});
  const { enrollInSession, onCoursConsulted, onSessionComplete } = useDashboardBDD({ profil: "PROFESSIONNEL", niveau: "EXPERT" });
  const [backendSessionIdByOrdre, setBackendSessionIdByOrdre] = useState({});

  useEffect(() => {
    api.get("/api/sessions?niveau=EXPERT&profil=PROFESSIONNEL")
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
  const allDone = completedSessions.size === TOTAL_SESSIONS;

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
    setActiveNav("dash");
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
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 1 }}>Academy · Expert</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "6px 0" }}>
            {/* Nav */}
            <div className="nav-section-label">Général</div>
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <div key={id} className={`nav-link ${activeNav === id ? "active" : ""}`}
                onClick={() => { setActiveNav(id); if (id === "dash") { go("dash"); } }}>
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
              { label: "Intermédiaire", emoji: "⚡", route: "/DashboardProIntermediare", color: "#a78bfa" },
              { label: "Expert", emoji: "🔥", route: null, color: "#f87171" },
            ].map(({ label, emoji, route, color }) => {
              const isCur = !route;
              return (
                <div key={label}
                  onClick={() => route && onNavigate && onNavigate(route)}
                  style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 7, marginBottom: 2, cursor: route ? "pointer" : "default", background: isCur ? `rgba(248,113,113,0.08)` : "transparent", border: isCur ? "1px solid rgba(248,113,113,0.18)" : "1px solid transparent", transition: "all .14s" }}
                  onMouseEnter={e => { if (route) e.currentTarget.style.background = "var(--surface3)"; }}
                  onMouseLeave={e => { e.currentTarget.style.background = isCur ? "rgba(248,113,113,0.08)" : "transparent"; }}>
                  <span style={{ fontSize: 13 }}>{emoji}</span>
                  <span style={{ flex: 1, fontSize: 12.5, fontWeight: isCur ? 600 : 400, color: isCur ? color : "var(--text2)" }}>{label}</span>
                  {isCur && <span style={{ fontSize: 9, fontWeight: 700, color, padding: "1px 6px", borderRadius: 99, background: `rgba(248,113,113,0.1)`, border: `1px solid rgba(248,113,113,0.2)` }}>Actuel</span>}
                  {!isCur && Ic.arrow(color, 11)}
                </div>
              );
            })}
            {allDone && (
              <div
                onClick={() => { go("dash"); setActiveNav("optionnels"); }}
                style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderRadius: 7, marginBottom: 2, marginTop: 4, cursor: "pointer", background: activeNav === "optionnels" ? "rgba(251,191,36,0.08)" : "transparent", border: activeNav === "optionnels" ? "1px solid rgba(251,191,36,0.2)" : "1px dashed rgba(251,191,36,0.25)", transition: "all .14s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "rgba(251,191,36,0.06)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = activeNav === "optionnels" ? "rgba(251,191,36,0.08)" : "transparent"; }}>
                <span style={{ fontSize: 13 }}>🎓</span>
                <span style={{ flex: 1, fontSize: 12.5, fontWeight: activeNav === "optionnels" ? 600 : 400, color: activeNav === "optionnels" ? "#fbbf24" : "var(--text2)" }}>Cours optionnels</span>
                <span style={{ fontSize: 9, padding: "1px 5px", borderRadius: 99, background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.2)", color: "#fbbf24", fontWeight: 700 }}>NEW</span>
              </div>
            )}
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
              {view.s !== "dash" && <button className="btn btn-subtle btn-xs" style={{ marginRight: 4 }} onClick={() => { go("dash"); if (activeNav === "optionnels" && view.s !== "dash") setActiveNav("dash"); }}>{Ic.back()}</button>}
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  {view.s === "dash" && activeNav === "optionnels" && "Cours Optionnels Expert 🎓"}
                  {view.s === "dash" && activeNav !== "optionnels" && "Tableau de bord — Niveau Expert"}
                  {view.s === "session" && currentS?.title}
                  {view.s === "sessquiz" && `Évaluation — ${currentS?.title}`}
                </span>
                {view.s === "dash" && activeNav !== "optionnels" && <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: 10 }}>{completedSessions.size}/{TOTAL_SESSIONS} sessions complétées</span>}
                {view.s === "dash" && activeNav === "optionnels" && <span style={{ fontSize: 12, color: "#fbbf24", marginLeft: 10 }}>6 cours avancés disponibles</span>}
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
                                  <div className="level-bar" style={{ fontSize: 10 }}>Expert 🔥</div>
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
                {allDone && activeNav !== "optionnels" && (
                  <div className="card as" style={{ padding: "28px 32px", marginTop: 18, borderColor: "rgba(52,211,153,.2)", background: "rgba(52,211,153,.03)" }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                          <div style={{ fontSize: 28 }}>🔥</div>
                          <div className="serif" style={{ fontSize: 24, color: "var(--text)", fontStyle: "italic" }}>Parcours Expert accompli</div>
                        </div>
                        <p style={{ fontSize: 13, color: "var(--text3)" }}>Tous les modules validés · {xp} XP accumulés · {COURS_OPTIONNELS.length} cours bonus disponibles</p>
                      </div>
                      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "9px 18px", borderRadius: 8, background: "rgba(52,211,153,.08)", border: "1px solid rgba(52,211,153,.2)", fontSize: 13, fontWeight: 600, color: "#34d399" }}>
                          {Ic.trophy("#34d399")} Expert certifié 🔥
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={() => { go("dash"); setActiveNav("optionnels"); }}>
                          🎓 Voir les cours optionnels {Ic.arrow()}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ─── COURS OPTIONNELS ─── */}
            {view.s === "dash" && activeNav === "optionnels" && (
              <>
                {/* Header optionnels */}
                <div className="au" style={{ marginBottom: 22 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
                    <div style={{ width: 44, height: 44, borderRadius: 12, background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22 }}>🎓</div>
                    <div>
                      <div style={{ fontSize: 18, fontWeight: 700, color: "var(--text)", marginBottom: 2 }}>Cours optionnels <span style={{ fontSize: 12, padding: "2px 8px", borderRadius: 99, background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.2)", color: "#fbbf24", fontWeight: 600, marginLeft: 6 }}>Expert+</span></div>
                      <div style={{ fontSize: 13, color: "var(--text3)" }}>Approfondissements avancés — accessible après complétion du parcours Expert</div>
                    </div>
                  </div>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    {[
                      { l: "Cours disponibles", v: COURS_OPTIONNELS.length, c: "#fbbf24" },
                      { l: "Complétés", v: optQuizDone.size, c: "#34d399" },
                      { l: "Restants", v: COURS_OPTIONNELS.length - optQuizDone.size, c: "var(--text3)" },
                    ].map(({ l, v, c }) => (
                      <div key={l} style={{ padding: "10px 16px", borderRadius: 9, background: "var(--surface)", border: "1px solid var(--border)", minWidth: 100 }}>
                        <div className="mono" style={{ fontSize: 22, fontWeight: 300, color: c, marginBottom: 2 }}>{v}</div>
                        <div style={{ fontSize: 10, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".07em" }}>{l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Cours optionnels grid */}
                {optCoursOpen === null ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 14 }}>
                    {COURS_OPTIONNELS.map((c, idx) => {
                      const done = optQuizDone.has(c.id);
                      const res = optQuizResults[c.id];
                      return (
                        <div key={c.id} className={`module-card hoverable au d${(idx % 4) + 1}`}
                          style={{ borderColor: done ? "rgba(52,211,153,.2)" : c.accentBorder || `rgba(251,191,36,0.15)`, cursor: "pointer", position: "relative", overflow: "hidden" }}
                          onClick={() => setOptCoursOpen(c.id)}>
                          <div style={{ position: "absolute", top: -50, right: -50, width: 140, height: 140, borderRadius: "50%", background: c.accent, opacity: .08, filter: "blur(40px)", pointerEvents: "none" }} />
                          <div style={{ position: "relative" }}>
                            <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
                              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                                <div style={{ width: 44, height: 44, borderRadius: 11, background: `${c.accent}15`, border: `1px solid ${c.accent}30`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                                  {done ? Ic.check("#34d399", 18) : c.emoji}
                                </div>
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3, flexWrap: "wrap" }}>
                                    <span className="badge badge-outline" style={{ color: c.accent, borderColor: `${c.accent}40`, fontSize: 9 }}>{c.tag}</span>
                                    <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 99, background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.2)", color: "#fbbf24", fontWeight: 600 }}>Expert+</span>
                                    {done && <span style={{ fontSize: 9, padding: "1px 6px", borderRadius: 99, background: "rgba(52,211,153,.1)", border: "1px solid rgba(52,211,153,.25)", color: "#34d399", fontWeight: 600 }}>✓ Validé</span>}
                                  </div>
                                  <div style={{ fontSize: 10.5, color: "var(--text3)" }}>{c.duration} · {c.level}</div>
                                </div>
                              </div>
                            </div>
                            <h3 style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", marginBottom: 6, lineHeight: 1.3 }}>{c.title}</h3>
                            <p style={{ fontSize: 12, color: "var(--text3)", lineHeight: 1.6, marginBottom: 12 }}>{c.description}</p>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginBottom: 12 }}>
                              {c.topics.map((t, i) => (
                                <span key={i} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 9px", borderRadius: 6, background: "rgba(255,255,255,.03)", border: "1px solid var(--border)", fontSize: 11, color: "var(--text2)" }}>
                                  <span style={{ fontSize: 11 }}>{t.icon}</span>{t.label}
                                </span>
                              ))}
                            </div>
                            {done && res && (
                              <div style={{ marginBottom: 10, padding: "6px 10px", borderRadius: 7, background: "rgba(52,211,153,.05)", border: "1px solid rgba(52,211,153,.15)", display: "flex", alignItems: "center", gap: 8 }}>
                                {Ic.check("#34d399")}
                                <span style={{ fontSize: 12, color: "#34d399", fontWeight: 500 }}>Score : {res.score}/{res.total} ({Math.round(res.score/res.total*100)}%)</span>
                              </div>
                            )}
                            <div className="sep" style={{ marginBottom: 10 }} />
                            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                              <span style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>
                                {Ic.book()} {c.content.length + 1} ressources · {c.quiz.length} questions
                              </span>
                              <button className="btn btn-xs" style={{ background: done ? "rgba(52,211,153,.08)" : `${c.accent}18`, color: done ? "#34d399" : c.accent, border: `1px solid ${done ? "rgba(52,211,153,.25)" : c.accent+"35"}` }}
                                onClick={e => { e.stopPropagation(); setOptCoursOpen(c.id); }}>
                                {done ? "Revoir" : "Démarrer"} {Ic.arrow(done ? "#34d399" : c.accent)}
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <OptCoursView
                    cours={COURS_OPTIONNELS.find(c => c.id === optCoursOpen)}
                    done={optQuizDone.has(optCoursOpen)}
                    prevResult={optQuizResults[optCoursOpen]}
                    onComplete={(score, total) => {
                      setOptQuizDone(p => new Set([...p, optCoursOpen]));
                      setOptQuizResults(p => ({ ...p, [optCoursOpen]: { score, total } }));
                      setOptCoursOpen(null);
                    }}
                    onBack={() => setOptCoursOpen(null)}
                  />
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
