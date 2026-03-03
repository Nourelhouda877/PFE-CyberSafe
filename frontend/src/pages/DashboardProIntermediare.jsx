import { useState, useEffect, useRef, useCallback } from "react";

/* ─── DATA — Niveau Intermédiaire ──────────────────────────────────────────── */
const COURSES = [
  {
    id: 0, emoji: "◈",
    title: "Sécurité des Applications Web",
    sub: "OWASP Top 10, XSS, SQLi & CSRF",
    accent: "#22d3ee", accentDim: "rgba(34,211,238,0.08)", accentBorder: "rgba(34,211,238,0.18)",
    tag: "AppSec", mins: 12, xp: 150,
    body: [
      { label: "OWASP Top 10", detail: "Le classement OWASP recense les 10 risques critiques : Injection, Broken Auth, XSS, IDOR, Misconfiguration, Sensitive Data Exposure, XXE, Insecure Deserialization, Vuln Components, Insufficient Logging." },
      { label: "XSS — Cross-Site Scripting", detail: "Injection de scripts côté client. Stored XSS persiste en base, Reflected XSS transite par URL, DOM-based XSS manipule le DOM sans serveur. Mitigation : CSP strict, échappement HTML, HTTPOnly cookies." },
      { label: "SQL Injection", detail: "Insertion de requêtes SQL malveillantes via les inputs. Ex : `' OR '1'='1` contourne l'authentification. Contre-mesures : requêtes paramétrées (PreparedStatement), ORM, WAF, moindre privilège SQL." },
      { label: "CSRF & remédiation", detail: "Forge de requête côté serveur : l'attaquant fait exécuter une action au nom de l'utilisateur authentifié. Défense : tokens CSRF synchronisés, SameSite=Strict sur les cookies, vérification de l'Origin header." },
    ],
    quiz: [
      { q: "Quelle attaque injecte du code JS dans une page consultée par d'autres utilisateurs ?", opts: ["SQL Injection", "CSRF", "Stored XSS", "XXE"], a: 2 },
      { q: "La défense principale contre SQLi est :", opts: ["Filtrer les espaces", "Requêtes paramétrées", "HTTPS", "CSP"], a: 1 },
      { q: "Un token CSRF protège contre :", opts: ["XSS", "Injections SQL", "Requêtes forgées cross-origin", "Brute force"], a: 2 },
      { q: "CSP (Content Security Policy) mitigue principalement :", opts: ["SQLi", "XSS", "CSRF", "SSRF"], a: 1 },
      { q: "L'attribut cookie SameSite=Strict bloque :", opts: ["XSS stocké", "Requêtes cross-site automatiques", "Man-in-the-Middle", "SQL Injection"], a: 1 },
    ],
  },
  {
    id: 1, emoji: "◉",
    title: "APIs Sécurisées & Authentification",
    sub: "OAuth 2.0, JWT, rate limiting & secrets",
    accent: "#a78bfa", accentDim: "rgba(167,139,250,0.08)", accentBorder: "rgba(167,139,250,0.18)",
    tag: "API", mins: 10, xp: 160,
    body: [
      { label: "OAuth 2.0 & OpenID Connect", detail: "OAuth 2.0 délègue l'autorisation via des tokens d'accès (Bearer). OIDC ajoute l'authentification avec un ID Token (JWT). Flows : Authorization Code + PKCE pour apps web/mobiles, Client Credentials pour M2M." },
      { label: "JWT — Structure & vulnérabilités", detail: "Header.Payload.Signature encodés en Base64url. Vulnérabilités : algorithme 'none', confusion RS256/HS256, secret faible. Bonne pratique : valider alg, exp, iss, aud côté serveur ; stocker en HttpOnly cookie." },
      { label: "Rate Limiting & API Gateway", detail: "Limite les requêtes par IP/token (ex : 100 req/min). Patterns : Token Bucket, Leaky Bucket, Fixed Window. Un API Gateway centralise l'auth, le throttling, le logging et la transformation des requêtes." },
      { label: "Gestion des secrets", detail: "Ne jamais commettre de clés API en dépôt Git. Utiliser HashiCorp Vault, AWS Secrets Manager ou des variables d'env injectées au runtime. Rotation automatique des secrets tous les 90 jours minimum." },
    ],
    quiz: [
      { q: "OAuth 2.0 gère principalement :", opts: ["L'authentification", "L'autorisation déléguée", "Le chiffrement", "La signature"], a: 1 },
      { q: "Le flow recommandé pour une SPA est :", opts: ["Implicit", "Client Credentials", "Authorization Code + PKCE", "Resource Owner Password"], a: 2 },
      { q: "Stocker un JWT en localStorage expose à :", opts: ["CSRF", "XSS", "SQL Injection", "Brute force"], a: 1 },
      { q: "Le Token Bucket est un algorithme de :", opts: ["Chiffrement", "Rate limiting", "Authentification", "Compression"], a: 1 },
      { q: "La rotation des secrets doit intervenir tous les :", opts: ["7 jours", "30 jours", "90 jours minimum", "365 jours"], a: 2 },
    ],
  },
  {
    id: 2, emoji: "◆",
    title: "Cryptographie Appliquée",
    sub: "AES, RSA, TLS 1.3, PKI & hachage",
    accent: "#34d399", accentDim: "rgba(52,211,153,0.08)", accentBorder: "rgba(52,211,153,0.18)",
    tag: "Crypto", mins: 14, xp: 180,
    body: [
      { label: "Symétrique vs Asymétrique", detail: "AES-256 (symétrique) : rapide, même clé pour chiffrer/déchiffrer. RSA-2048 / ECC (asymétrique) : paire clé publique/privée, ~1000× plus lent. En pratique : RSA échange une clé AES éphémère (hybrid encryption)." },
      { label: "TLS 1.3 — Handshake & sécurité", detail: "TLS 1.3 supprime RC4, MD5, SHA-1, RSA key exchange. Handshake en 1-RTT (vs 2 en TLS 1.2). Forward Secrecy garantie via ECDHE : une clé de session compromise ne révèle pas les sessions passées." },
      { label: "Hachage & intégrité", detail: "SHA-256 / SHA-3 pour l'intégrité des données. Pour les mots de passe : bcrypt, scrypt ou Argon2id (vainqueur Password Hashing Competition). MD5 et SHA-1 sont cassés — ne pas utiliser pour la sécurité." },
      { label: "PKI & certificats X.509", detail: "La PKI (Public Key Infrastructure) lie une clé publique à une identité via un certificat signé par une CA. Chaîne de confiance : Root CA → Intermediate CA → End-entity. OCSP et CRL permettent la révocation." },
    ],
    quiz: [
      { q: "AES-256 est un algorithme :", opts: ["Asymétrique", "Symétrique", "De hachage", "D'échange de clé"], a: 1 },
      { q: "TLS 1.3 garantit le Forward Secrecy via :", opts: ["RSA", "AES-GCM", "ECDHE", "SHA-256"], a: 2 },
      { q: "Quel algorithme est recommandé pour hacher un mot de passe ?", opts: ["MD5", "SHA-1", "SHA-256", "Argon2id"], a: 3 },
      { q: "Une CA (Certificate Authority) sert à :", opts: ["Chiffrer les données", "Signer et valider des certificats", "Générer des clés AES", "Bloquer le spam"], a: 1 },
      { q: "MD5 est considéré comme :", opts: ["Sûr pour les signatures", "Cassé — à ne plus utiliser", "Recommandé pour TLS", "Équivalent à SHA-3"], a: 1 },
    ],
  },
  {
    id: 3, emoji: "◇",
    title: "Réseau Avancé & Défense Périmétrique",
    sub: "IDS/IPS, Zero Trust, VLAN & micro-seg.",
    accent: "#fbbf24", accentDim: "rgba(251,191,36,0.08)", accentBorder: "rgba(251,191,36,0.18)",
    tag: "Réseau", mins: 13, xp: 190,
    body: [
      { label: "IDS vs IPS", detail: "IDS (Intrusion Detection System) surveille et alerte de manière passive. IPS (Intrusion Prevention System) bloque activement. Snort et Suricata sont les moteurs open-source de référence. Modes : signature-based, anomaly-based, behaviour-based." },
      { label: "Architecture Zero Trust", detail: "Principe : 'Never trust, always verify'. Chaque requête est authentifiée et autorisée indépendamment du réseau source. Piliers NIST SP 800-207 : identity, device, network, application, data. Implémentation : BeyondCorp, Zscaler, Cloudflare Access." },
      { label: "VLAN & micro-segmentation", detail: "Les VLANs (802.1Q) isolent logiquement les segments réseau au niveau L2. La micro-segmentation (SDN, Illumio) applique des politiques granulaires au niveau des workloads. Limite le mouvement latéral en cas de compromission." },
      { label: "VPN & tunneling sécurisé", detail: "IPSec (mode tunnel/transport), OpenVPN (SSL/TLS), WireGuard (Curve25519, ChaCha20). WireGuard est ~3× plus rapide qu'OpenVPN avec une surface d'attaque réduite (4 000 lignes de code vs 400 000 pour OpenVPN)." },
    ],
    quiz: [
      { q: "La différence entre IDS et IPS est :", opts: ["L'IDS est plus cher", "L'IPS bloque activement, l'IDS alerte seulement", "L'IDS chiffre le trafic", "L'IPS ne détecte que les virus"], a: 1 },
      { q: "Le principe Zero Trust stipule :", opts: ["Faire confiance au réseau interne", "Ne jamais faire confiance, toujours vérifier", "Bloquer tout le trafic externe", "Utiliser un VPN unique"], a: 1 },
      { q: "Les VLANs opèrent au niveau :", opts: ["L1 — Physique", "L2 — Liaison de données", "L3 — Réseau", "L7 — Application"], a: 1 },
      { q: "WireGuard se distingue par :", opts: ["Sa compatibilité Windows XP", "Sa base de code réduite et sa rapidité", "Son chiffrement MD5", "Son interface graphique"], a: 1 },
      { q: "La micro-segmentation limite principalement :", opts: ["Le volume de logs", "Le mouvement latéral des attaquants", "Les attaques DDoS", "Le phishing"], a: 1 },
    ],
  },
  {
    id: 4, emoji: "◍",
    title: "SOC, SIEM & Réponse aux Incidents",
    sub: "Détection, forensics, NIST IR & playbooks",
    accent: "#f87171", accentDim: "rgba(248,113,113,0.08)", accentBorder: "rgba(248,113,113,0.18)",
    tag: "SOC", mins: 15, xp: 220,
    body: [
      { label: "SIEM — Corrélation & alertes", detail: "Un SIEM (Splunk, Microsoft Sentinel, Elastic SIEM) collecte et corrèle les logs en temps réel. Il détecte les anomalies via des règles (Sigma) et du ML. KPIs clés : MTTD (Mean Time To Detect), MTTR (Mean Time To Respond)." },
      { label: "Cycle NIST IR (SP 800-61)", detail: "6 phases : Préparation → Identification → Confinement (court/long terme) → Éradication → Rétablissement → Retour d'expérience (Post-Incident Review). Objectif : réduire le MTTD < 24h et le MTTR < 72h." },
      { label: "Forensics numérique", detail: "Ordre de volatilité : RAM → processus → connexions réseau → disque. Principes : intégrité des preuves (hash SHA-256), chaîne de custody, image forensique (dd, FTK Imager). Outils : Autopsy, Volatility, Wireshark." },
      { label: "Threat Intelligence & CTI", detail: "La Cyber Threat Intelligence (CTI) classe les menaces selon le modèle Pyramid of Pain : hash → IP → domaines → artefacts → TTPs. Frameworks : MITRE ATT&CK (tactiques, techniques, procédures), STIX/TAXII pour le partage." },
    ],
    quiz: [
      { q: "MTTD signifie :", opts: ["Mean Transfer To Data", "Mean Time To Detect", "Maximum Threat To Defense", "Minimum Time To Deploy"], a: 1 },
      { q: "La première phase du cycle NIST IR est :", opts: ["Identification", "Confinement", "Préparation", "Éradication"], a: 2 },
      { q: "L'ordre de volatilité forensique commence par :", opts: ["Le disque dur", "Les logs réseau", "La mémoire RAM", "Les fichiers systèmes"], a: 2 },
      { q: "MITRE ATT&CK référence les :", opts: ["Vulnérabilités CVE", "Tactiques, techniques et procédures d'attaquants", "Algorithmes de chiffrement", "Protocoles réseau"], a: 1 },
      { q: "Sigma est :", opts: ["Un protocole VPN", "Un langage de règles de détection pour SIEM", "Un outil de forensics", "Un framework d'authentification"], a: 1 },
    ],
  },
];

const TOTAL_XP = COURSES.reduce((s, c) => s + c.xp, 0);

/* ─── STYLES ─────────────────────────────────────────────────────────────────── */
const S = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');

:root{
  --bg:#060810;
  --surface:#0c0f1a;
  --surface2:#111520;
  --surface3:#161b28;
  --border:rgba(255,255,255,0.055);
  --border2:rgba(255,255,255,0.1);
  --border3:rgba(255,255,255,0.16);
  --text:#e8edf5;
  --text2:#9ba3b4;
  --text3:#5a6377;
  --accent:#22d3ee;
  --accent2:#a78bfa;
  --green:#34d399;
  --amber:#fbbf24;
  --red:#f87171;
  --r:12px;
  --r-sm:8px;
  --r-lg:18px;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html{font-size:16px;-webkit-font-smoothing:antialiased;}
body{font-family:'Plus Jakarta Sans',sans-serif;background:var(--bg);color:var(--text);line-height:1.5;}
button{cursor:pointer;border:none;outline:none;font-family:inherit;}
::-webkit-scrollbar{width:3px;}
::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.08);border-radius:2px;}

.serif{font-family:'Instrument Serif',serif;}
.mono{font-family:'JetBrains Mono',monospace;}

/* ── Layout ── */
.app{display:flex;height:100vh;overflow:hidden;}
.sidebar{
  width:248px;min-width:248px;
  background:var(--surface);
  border-right:1px solid var(--border);
  display:flex;flex-direction:column;
  overflow:hidden;
}
.content-area{flex:1;display:flex;flex-direction:column;overflow:hidden;}
.topbar{
  height:56px;min-height:56px;
  padding:0 28px;
  display:flex;align-items:center;justify-content:space-between;
  border-bottom:1px solid var(--border);
  background:var(--bg);
}
.page{flex:1;overflow-y:auto;padding:32px 36px;}

/* ── Cards ── */
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);}
.card-inset{background:rgba(255,255,255,0.018);border:1px solid var(--border);border-radius:var(--r-sm);}
.hoverable{transition:border-color .18s,box-shadow .18s,transform .18s;}
.hoverable:hover{border-color:var(--border2);box-shadow:0 8px 32px rgba(0,0,0,0.35);transform:translateY(-1px);}

/* ── Sidebar ── */
.logo-mark{
  width:32px;height:32px;border-radius:9px;
  background:linear-gradient(135deg,#22d3ee 0%,#a78bfa 100%);
  display:flex;align-items:center;justify-content:center;
  flex-shrink:0;
}
.nav-section-label{
  font-size:10px;font-weight:600;letter-spacing:.08em;
  text-transform:uppercase;color:var(--text3);
  padding:0 14px;margin:20px 0 6px;
}
.nav-link{
  display:flex;align-items:center;gap:9px;
  padding:8px 14px;border-radius:var(--r-sm);
  font-size:13px;font-weight:500;color:var(--text2);
  cursor:pointer;transition:all .14s;margin:1px 8px;
  white-space:nowrap;overflow:hidden;
}
.nav-link:hover{background:var(--surface3);color:var(--text);}
.nav-link.active{background:rgba(34,211,238,0.09);color:var(--accent);font-weight:600;}

/* ── Buttons ── */
.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:7px;
  padding:9px 18px;border-radius:var(--r-sm);
  font-size:13px;font-weight:600;transition:all .15s;
  white-space:nowrap;
}
.btn-xs{padding:5px 12px;font-size:12px;border-radius:6px;gap:5px;}
.btn-sm{padding:7px 14px;font-size:12px;gap:6px;}
.btn-lg{padding:12px 24px;font-size:14px;gap:8px;}
.btn-primary{background:var(--accent);color:#060810;font-weight:700;}
.btn-primary:hover{background:#38e0f8;box-shadow:0 4px 16px rgba(34,211,238,.3);}
.btn-primary:active{transform:scale(.98);}
.btn-primary:disabled{opacity:.3;cursor:not-allowed;transform:none!important;box-shadow:none!important;}
.btn-ghost{background:transparent;color:var(--text2);border:1px solid var(--border2);}
.btn-ghost:hover{background:var(--surface3);color:var(--text);border-color:var(--border3);}
.btn-subtle{background:rgba(255,255,255,.05);color:var(--text2);}
.btn-subtle:hover{background:rgba(255,255,255,.09);color:var(--text);}

/* ── Badge ── */
.badge{
  display:inline-flex;align-items:center;
  padding:2px 8px;border-radius:99px;
  font-size:10px;font-weight:600;letter-spacing:.03em;
}
.badge-outline{border:1px solid;background:transparent;}

/* ── Progress ── */
.progress{height:3px;background:rgba(255,255,255,.06);border-radius:99px;overflow:hidden;}
.progress-fill{height:100%;border-radius:99px;background:linear-gradient(90deg,var(--accent),var(--accent2));transition:width .9s cubic-bezier(.4,0,.2,1);}

/* ── KPI ── */
.kpi-label{font-size:11px;font-weight:500;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;margin-bottom:10px;}
.kpi-value{font-size:28px;font-weight:300;color:var(--text);line-height:1;margin-bottom:4px;}
.kpi-sub{font-size:12px;color:var(--text3);}

/* ── Module card ── */
.module-card{
  padding:20px;border-radius:var(--r);
  background:var(--surface);border:1px solid var(--border);
  cursor:pointer;transition:all .2s;position:relative;overflow:hidden;
}
.module-card:hover{border-color:var(--border2);transform:translateY(-2px);box-shadow:0 12px 40px rgba(0,0,0,.4);}
.module-card.locked{opacity:.35;cursor:not-allowed;pointer-events:none;}
.module-card.completed{border-color:rgba(52,211,153,.2);}
.module-card .card-glow{
  position:absolute;top:-60px;right:-60px;width:180px;height:180px;
  border-radius:50%;pointer-events:none;opacity:.4;filter:blur(50px);
}

/* ── Content point ── */
.content-point{
  display:flex;flex-direction:column;gap:6px;
  padding:14px 16px;
  background:rgba(255,255,255,0.018);
  border:1px solid var(--border);
  border-radius:var(--r-sm);
  transition:border-color .2s;
}
.content-point:hover{border-color:var(--border2);}
.content-label{
  display:flex;align-items:center;gap:10px;
  font-size:12px;font-weight:700;
  letter-spacing:.01em;
}
.content-label-num{
  width:22px;height:22px;border-radius:5px;flex-shrink:0;
  display:flex;align-items:center;justify-content:center;
  font-family:'JetBrains Mono',monospace;font-size:10px;font-weight:500;
}
.content-detail{
  font-size:13px;color:var(--text2);line-height:1.65;
  padding-left:32px;font-weight:400;
}

/* ── Quiz option ── */
.qopt{
  width:100%;padding:13px 16px;
  background:rgba(255,255,255,.025);
  border:1px solid var(--border);border-radius:var(--r-sm);
  color:var(--text2);font-family:inherit;font-size:14px;font-weight:400;
  text-align:left;display:flex;align-items:center;gap:12px;
  transition:all .16s;line-height:1.45;
}
.qopt:hover:not(:disabled){
  background:rgba(34,211,238,.06);
  border-color:rgba(34,211,238,.2);
  color:var(--text);transform:translateX(2px);
}
.qopt:disabled{cursor:not-allowed;}
.qopt.q-correct{background:rgba(52,211,153,.08)!important;border-color:rgba(52,211,153,.35)!important;color:#34d399!important;}
.qopt.q-wrong{background:rgba(248,113,113,.07)!important;border-color:rgba(248,113,113,.3)!important;color:#f87171!important;}

/* ── Divider ── */
.sep{height:1px;background:var(--border);margin:0;}

/* ── Animations ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes scaleIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}
@keyframes timerWarning{0%,100%{opacity:1}50%{opacity:.5}}
@keyframes shake{0%,100%{transform:translateX(0)}20%,60%{transform:translateX(-3px)}40%,80%{transform:translateX(3px)}}
@keyframes checkPop{0%{transform:scale(0);opacity:0}60%{transform:scale(1.2)}100%{transform:scale(1);opacity:1}}

.au{animation:fadeUp .35s cubic-bezier(.4,0,.2,1) both;}
.af{animation:fadeIn .25s ease both;}
.as{animation:scaleIn .3s cubic-bezier(.4,0,.2,1) both;}
.d1{animation-delay:.04s}.d2{animation-delay:.08s}.d3{animation-delay:.12s}.d4{animation-delay:.16s}.d5{animation-delay:.2s}
.timer-warn{animation:timerWarning .7s ease-in-out infinite;}
.do-shake{animation:shake .4s ease;}
.check-pop{animation:checkPop .35s cubic-bezier(.4,0,.2,1);}

/* ── Level indicator ── */
.level-bar{
  display:inline-flex;align-items:center;gap:6px;
  padding:4px 10px;border-radius:99px;
  background:rgba(251,191,36,.09);
  border:1px solid rgba(251,191,36,.22);
  font-size:11px;font-weight:600;color:#fbbf24;
}

/* ── Responsive ── */
@media(max-width:768px){
  .sidebar{display:none;}
  .page{padding:20px;}
  .grid-2{grid-template-columns:1fr!important;}
  .grid-4{grid-template-columns:repeat(2,1fr)!important;}
}
@media(max-width:480px){
  .grid-4{grid-template-columns:1fr!important;}
}
`;

/* ─── ICONS ──────────────────────────────────────────────────────────────────── */
const Ic = {
  shield:  (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
  home:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  book:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  bar:     (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  lock:    (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>,
  check:   (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>,
  arrow:   (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>,
  back:    (c="currentColor",s=14)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>,
  clock:   (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  star:    (c="currentColor",s=12)=><svg width={s} height={s} viewBox="0 0 24 24" fill={c} stroke={c} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  user:    (c="currentColor",s=15)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  trophy:  (c="currentColor",s=16)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><polyline points="8 21 12 21 16 21"/><line x1="12" y1="17" x2="12" y2="21"/><path d="M7 4H17l-1 7a5 5 0 0 1-5 5 5 5 0 0 1-5-5L7 4z"/><path d="M5 9H3a2 2 0 0 1-2-2V5h4"/><path d="M19 9h2a2 2 0 0 0 2-2V5h-4"/></svg>,
  zap:     (c="currentColor",s=13)=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
};

/* ─── QUIZ VIEW ───────────────────────────────────────────────────────────────── */
function QuizView({ course, onComplete, onBack }) {
  const QT = 90;
  const [qi, setQi] = useState(0);
  const [sel, setSel] = useState(null);
  const [answers, setAnswers] = useState({});
  const [phase, setPhase] = useState("quiz");
  const [t, setT] = useState(QT);
  const ref = useRef();

  const total = course.quiz.length;
  const score = course.quiz.reduce((a, q, i) => a + (answers[i] === q.a ? 1 : 0), 0);
  const pct = Math.round(score / total * 100);
  const passed = pct >= 60;

  const end = useCallback(() => { clearInterval(ref.current); setPhase("result"); }, []);
  const next = useCallback(() => {
    if (qi < total - 1) { setQi(q => q + 1); setSel(null); setT(QT); } else end();
  }, [qi, total, end]);

  useEffect(() => {
    if (phase !== "quiz") return;
    ref.current = setInterval(() => setT(t => { if (t <= 1) { clearInterval(ref.current); next(); return QT; } return t - 1; }), 1000);
    return () => clearInterval(ref.current);
  }, [phase, next, qi]);

  const pick = i => {
    if (sel !== null) return;
    setSel(i); setAnswers(p => ({ ...p, [qi]: i }));
    setTimeout(next, 1000);
  };

  const q = course.quiz[qi];
  const danger = t <= 15, warn = t <= 30 && !danger;
  const R = 20, C = 2 * Math.PI * R;

  if (phase === "result") return (
    <div className="as" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div className="card" style={{ padding: "36px 32px" }}>
        <div style={{ textAlign: "center", paddingBottom: 28, borderBottom: "1px solid var(--border)", marginBottom: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>{passed ? "🏆" : "📘"}</div>
          <div className="serif" style={{ fontSize: 26, color: "var(--text)", marginBottom: 6, fontStyle: passed ? "italic" : "normal" }}>
            {passed ? "Excellent travail" : "Continuez vos efforts"}
          </div>
          <div style={{ fontSize: 13, color: "var(--text3)" }}>
            {passed ? "Module validé avec succès" : "Score insuffisant — seuil requis : 60%"}
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Score", value: `${score}/${total}`, color: course.accent },
            { label: "Réussite", value: `${pct}%`, color: passed ? "#34d399" : "#fbbf24" },
            { label: "Seuil", value: "60%", color: "var(--text3)" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ padding: "16px 12px", borderRadius: "var(--r-sm)", background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", textAlign: "center" }}>
              <div className="mono" style={{ fontSize: 22, color, marginBottom: 6, fontWeight: 500 }}>{value}</div>
              <div style={{ fontSize: 11, color: "var(--text3)", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".06em" }}>{label}</div>
            </div>
          ))}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 28 }}>
          {course.quiz.map((qq, i) => {
            const ok = answers[i] === qq.a;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: "var(--r-sm)", background: "rgba(255,255,255,.02)", border: `1px solid ${ok ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.12)"}` }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", background: ok ? "rgba(52,211,153,.15)" : "rgba(248,113,113,.1)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {ok ? Ic.check("#34d399", 10) : <span style={{ color: "#f87171", fontSize: 10, fontWeight: 700 }}>✕</span>}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: "var(--text2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{qq.q}</div>
                  {!ok && <div style={{ fontSize: 11, color: course.accent, marginTop: 2 }}>{qq.opts[qq.a]}</div>}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {passed
            ? <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={onComplete}>{Ic.arrow()} Continuer</button>
            : <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={() => { setQi(0); setSel(null); setAnswers({}); setT(QT); setPhase("quiz"); }}>Réessayer</button>
          }
          <button className="btn btn-ghost btn-lg" onClick={onBack}>Retour</button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="au" style={{ maxWidth: 560, margin: "0 auto" }}>
      <div className="card" style={{ padding: "28px 28px 24px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: "var(--text3)", letterSpacing: ".07em", textTransform: "uppercase", marginBottom: 10 }}>
              Question {qi + 1} / {total}
            </div>
            <div style={{ display: "flex", gap: 4 }}>
              {course.quiz.map((_, i) => (
                <div key={i} style={{ height: 3, width: i === qi ? 28 : 16, borderRadius: 99, background: i < qi ? course.accent : i === qi ? "rgba(255,255,255,.4)" : "rgba(255,255,255,.08)", transition: "all .3s" }} />
              ))}
            </div>
          </div>
          <div className={danger ? "do-shake" : ""} style={{ position: "relative", width: 52, height: 52, marginLeft: 20 }}>
            <svg width="52" height="52" style={{ transform: "rotate(-90deg)" }}>
              <circle cx="26" cy="26" r={R} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="3" />
              <circle cx="26" cy="26" r={R} fill="none" stroke={danger ? "#f87171" : warn ? "#fbbf24" : course.accent} strokeWidth="3" strokeDasharray={C} strokeDashoffset={C * (1 - t / QT)} strokeLinecap="round" style={{ transition: "stroke-dashoffset 1s linear,stroke .3s" }} />
            </svg>
            <div className={`mono ${danger ? "timer-warn" : ""}`} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 500, color: danger ? "#f87171" : warn ? "#fbbf24" : course.accent }}>
              {t}
            </div>
          </div>
        </div>
        <div className="sep" style={{ marginBottom: 22 }} />
        <h3 style={{ fontSize: 16, fontWeight: 500, color: "var(--text)", lineHeight: 1.6, marginBottom: 20 }}>{q.q}</h3>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.opts.map((opt, i) => {
            let cls = "qopt";
            if (sel !== null) {
              if (i === q.a) cls += " q-correct";
              else if (i === sel) cls += " q-wrong";
            }
            return (
              <button key={i} className={cls} onClick={() => pick(i)} disabled={sel !== null}>
                <span className="mono" style={{ width: 26, height: 26, borderRadius: 6, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 500, background: sel !== null && i === q.a ? "rgba(52,211,153,.15)" : sel === i && sel !== q.a ? "rgba(248,113,113,.1)" : "rgba(255,255,255,.06)", color: sel !== null && i === q.a ? "#34d399" : sel === i && sel !== q.a ? "#f87171" : "var(--text3)", border: "1px solid rgba(255,255,255,.08)", transition: "all .2s" }}>
                  {["A", "B", "C", "D"][i]}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
        {danger && (
          <div className="au" style={{ marginTop: 14, padding: "9px 14px", borderRadius: 7, background: "rgba(248,113,113,.07)", border: "1px solid rgba(248,113,113,.2)", color: "#f87171", fontSize: 12, fontWeight: 500, textAlign: "center" }}>
            Passage automatique dans {t} secondes
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── LESSON VIEW ─────────────────────────────────────────────────────────────── */
function LessonView({ course, onQuiz, onBack }) {
  return (
    <div className="au" style={{ maxWidth: 680, margin: "0 auto" }}>
      {/* Breadcrumb */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 28, fontSize: 13, color: "var(--text3)" }}>
        <button className="btn btn-subtle btn-xs" onClick={onBack} style={{ gap: 5 }}>
          {Ic.back()} Tableau de bord
        </button>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: "var(--text2)" }}>Module {course.id + 1}</span>
        <span style={{ opacity: .4 }}>/</span>
        <span style={{ color: "var(--text)", fontWeight: 500 }}>{course.title}</span>
      </div>

      {/* Hero */}
      <div className="card" style={{ padding: "26px 30px", marginBottom: 12, borderColor: course.accentBorder, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: 0, right: 0, width: 240, height: 240, borderRadius: "50%", background: `radial-gradient(circle,${course.accentDim} 0%,transparent 70%)`, transform: "translate(70px,-70px)", pointerEvents: "none" }} />
        <div style={{ position: "relative" }}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 16 }}>
            <div style={{ width: 46, height: 46, borderRadius: 12, flexShrink: 0, background: course.accentDim, border: `1px solid ${course.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20, fontFamily: "monospace", color: course.accent, fontWeight: 700 }}>
              {course.emoji}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span className="badge badge-outline" style={{ color: course.accent, borderColor: course.accentBorder, fontSize: 10 }}>{course.tag}</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "var(--text3)" }}>{Ic.clock("var(--text3)")} {course.mins} min</span>
                <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 11, color: "#fbbf24" }}>{Ic.star("#fbbf24")} +{course.xp} XP</span>
                <div className="level-bar">{Ic.zap("#fbbf24", 11)} Intermédiaire ⭐</div>
              </div>
              <h2 style={{ fontSize: 19, fontWeight: 600, color: "var(--text)", marginBottom: 3, lineHeight: 1.3 }}>{course.title}</h2>
              <p style={{ fontSize: 13, color: "var(--text3)", lineHeight: 1.5 }}>{course.sub}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content — label + détail style */}
      <div className="card" style={{ padding: "22px 26px", marginBottom: 12 }}>
        <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text3)", marginBottom: 16 }}>
          Contenu du module
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
          {course.body.map((point, i) => (
            <div key={i} className={`content-point au d${i + 1}`}>
              <div className="content-label">
                <div className="content-label-num" style={{ background: course.accentDim, border: `1px solid ${course.accentBorder}`, color: course.accent }}>
                  {String(i + 1).padStart(2, "0")}
                </div>
                <span style={{ color: "var(--text)", fontWeight: 700, fontSize: 13 }}>{point.label}</span>
              </div>
              <p className="content-detail">{point.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Quiz CTA */}
      <div className="card" style={{ padding: "20px 26px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14, borderColor: course.accentBorder }}>
        <div>
          <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 4 }}>Évaluation de module</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 12, color: "var(--text3)" }}>
            <span>{course.quiz.length} questions</span>
            <span style={{ opacity: .4 }}>·</span>
            <span>Seuil : 60 %</span>
            <span style={{ opacity: .4 }}>·</span>
            <span>90 s / question</span>
          </div>
        </div>
        <button className="btn btn-primary" onClick={onQuiz}>
          Démarrer le quiz {Ic.arrow()}
        </button>
      </div>
    </div>
  );
}

/* ─── MAIN APP ────────────────────────────────────────────────────────────────── */
export default function App() {
  const [done, setDone] = useState(new Set());
  const [view, setView] = useState({ s: "dash", id: null });

  const unlocked = done.size;
  const xp = COURSES.filter(c => done.has(c.id)).reduce((a, c) => a + c.xp, 0);
  const pct = Math.round(done.size / COURSES.length * 100);

  const go = (s, id = null) => setView({ s, id });
  const course = view.id !== null ? COURSES[view.id] : null;

  const completeQuiz = () => {
    setDone(p => { const n = new Set(p); n.add(view.id); return n; });
    go("dash");
  };

  return (
    <>
      <style>{S}</style>
      <div className="app">

        {/* ═══ SIDEBAR ═══ */}
        <nav className="sidebar">
          <div style={{ padding: "20px 16px", borderBottom: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div className="logo-mark">{Ic.shield()}</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", letterSpacing: "-.01em" }}>SafeCyber</div>
                <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 1 }}>Academy · Intermédiaire ⭐</div>
              </div>
            </div>
          </div>

          <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
            <div className="nav-section-label">Général</div>
            <div className={`nav-link ${view.s === "dash" ? "active" : ""}`} onClick={() => go("dash")}>
              {Ic.home(view.s === "dash" ? "var(--accent)" : "currentColor")} Tableau de bord
            </div>
            <div className="nav-link" style={{ opacity: .4, cursor: "not-allowed" }}>
              {Ic.bar()} Analytiques
            </div>
            <div className="nav-link" style={{ opacity: .4, cursor: "not-allowed" }}>
              {Ic.trophy()} Certifications
            </div>

            <div className="sep" style={{ margin: "12px 16px" }} />

            <div className="nav-section-label">Parcours Intermédiaire</div>
            {COURSES.map((c, i) => {
              const isC = done.has(i), isU = i <= unlocked;
              return (
                <div key={i} className={`nav-link ${view.id === i ? "active" : ""}`}
                  style={{ opacity: isU ? 1 : .35, cursor: isU ? "pointer" : "not-allowed" }}
                  onClick={() => isU && go("lesson", i)}>
                  <span style={{ fontSize: 13, fontFamily: "monospace", color: isU ? c.accent : "var(--text3)", width: 16, textAlign: "center", flexShrink: 0 }}>{c.emoji}</span>
                  <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", fontSize: 13 }}>{c.title.split(" ").slice(0, 3).join(" ")}</span>
                  {isC && <div style={{ width: 16, height: 16, borderRadius: "50%", background: "rgba(52,211,153,.12)", border: "1px solid rgba(52,211,153,.3)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{Ic.check("#34d399", 9)}</div>}
                  {!isU && <div style={{ flexShrink: 0, opacity: .4 }}>{Ic.lock()}</div>}
                </div>
              );
            })}
          </div>

          <div style={{ padding: "14px 16px", borderTop: "1px solid var(--border)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#a78bfa,#22d3ee)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {Ic.user("#060810", 14)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>Professionnel</div>
                <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 4 }}>
                  {Ic.star("#fbbf24")} <span style={{ color: "#fbbf24", fontWeight: 500 }}>{xp}</span> XP
                </div>
              </div>
            </div>
          </div>
        </nav>

        {/* ═══ CONTENT ═══ */}
        <div className="content-area">
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              {view.s !== "dash" && (
                <button className="btn btn-subtle btn-xs" style={{ marginRight: 6 }} onClick={() => go("dash")}>
                  {Ic.back()}
                </button>
              )}
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: "var(--text)" }}>
                  {view.s === "dash" && "Tableau de bord — Niveau Intermédiaire ⭐"}
                  {view.s === "lesson" && course?.title}
                  {view.s === "quiz" && `Évaluation — Module ${(view.id || 0) + 1}`}
                </span>
                {view.s === "dash" && <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: 10 }}>{done.size}/{COURSES.length} modules complétés</span>}
                {view.s === "lesson" && <span style={{ fontSize: 12, color: "var(--text3)", marginLeft: 10 }}>{course?.sub}</span>}
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(34,211,238,.08)", border: "1px solid rgba(34,211,238,.15)", fontSize: 12, fontWeight: 600, color: "var(--accent)" }}>
                {pct}%
              </div>
              <div style={{ padding: "5px 12px", borderRadius: 6, background: "rgba(251,191,36,.07)", border: "1px solid rgba(251,191,36,.15)", fontSize: 12, fontWeight: 600, color: "#fbbf24", display: "flex", alignItems: "center", gap: 5 }}>
                {Ic.star("#fbbf24")} {xp} XP
              </div>
            </div>
          </header>

          <main className="page">

            {/* ─── DASHBOARD ─── */}
            {view.s === "dash" && (
              <>
                {/* KPI */}
                <div className="grid-4 au" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
                  {[
                    { l: "Modules complétés", v: done.size, sub: `/ ${COURSES.length}`, c: "var(--accent)", d: "d1" },
                    { l: "Progression", v: `${pct}%`, sub: "du parcours", c: "var(--accent2)", d: "d2" },
                    { l: "XP accumulés", v: xp, sub: `/ ${TOTAL_XP} XP`, c: "#fbbf24", d: "d3" },
                    { l: "Prochain module", v: done.size < COURSES.length ? `M${done.size + 1}` : "✓", sub: done.size < COURSES.length ? COURSES[done.size].title.split(" ").slice(0, 2).join(" ") : "Terminé", c: "#34d399", d: "d4" },
                  ].map(({ l, v, sub, c, d }) => (
                    <div key={l} className={`card hoverable ${d}`} style={{ padding: "20px 22px" }}>
                      <div className="kpi-label">{l}</div>
                      <div className="mono kpi-value" style={{ color: c }}>{v}</div>
                      <div className="kpi-sub">{sub}</div>
                    </div>
                  ))}
                </div>

                {/* Progress track */}
                <div className="card au d2" style={{ padding: "22px 24px", marginBottom: 20 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", marginBottom: 3 }}>Progression du parcours</div>
                      <div style={{ fontSize: 12, color: "var(--text3)" }}>Chaque module se déverrouille après validation du quiz précédent</div>
                    </div>
                    <div className="mono" style={{ fontSize: 22, fontWeight: 300, color: "var(--accent)" }}>{pct}%</div>
                  </div>
                  <div className="progress" style={{ marginBottom: 18 }}>
                    <div className="progress-fill" style={{ width: `${pct}%` }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    {COURSES.map((c, i) => {
                      const isC = done.has(i), isU = i <= unlocked, isCur = i === unlocked && !isC;
                      return (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 6, cursor: isU ? "pointer" : "default" }} onClick={() => isU && go("lesson", i)}>
                          <div style={{ width: 34, height: 34, borderRadius: "50%", background: isC ? "rgba(52,211,153,.1)" : isCur ? c.accentDim : "rgba(255,255,255,.04)", border: `1.5px solid ${isC ? "rgba(52,211,153,.4)" : isCur ? c.accentBorder : "rgba(255,255,255,.08)"}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontFamily: "monospace", transition: "all .35s", boxShadow: isC ? "0 0 10px rgba(52,211,153,.2)" : isCur ? `0 0 14px ${c.accentDim}` : "none" }}>
                            {isC ? Ic.check("#34d399", 11) : <span style={{ color: isU ? c.accent : "var(--text3)", fontWeight: 600 }}>{c.emoji}</span>}
                          </div>
                          <div style={{ fontSize: 10, color: isC ? "#34d399" : isCur ? c.accent : "var(--text3)", fontWeight: isC || isCur ? 600 : 400, textAlign: "center", maxWidth: 70, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {c.title.split(" ").slice(0, 2).join(" ")}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Modules */}
                <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--text3)", marginBottom: 14 }}>
                  Modules de formation — Niveau Intermédiaire
                </div>
                <div className="grid-2" style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 12 }}>
                  {COURSES.map((c, i) => {
                    const isC = done.has(i), isU = i <= unlocked, isCur = i === unlocked && !isC;
                    return (
                      <div key={i} className={`module-card ${isU ? "" : "locked"} ${isC ? "completed" : ""} au d${(i % 4) + 1}`}
                        style={{ borderColor: isC ? "rgba(52,211,153,.18)" : isCur ? c.accentBorder : "var(--border)" }}
                        onClick={() => isU && go("lesson", i)}>

                        <div className="card-glow" style={{ background: c.accent }} />

                        <div style={{ position: "relative" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14 }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                              <div style={{ width: 42, height: 42, borderRadius: 11, background: c.accentDim, border: `1px solid ${c.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, fontFamily: "monospace", color: c.accent, fontWeight: 700 }}>
                                {c.emoji}
                              </div>
                              <div>
                                <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 4 }}>
                                  <span className="badge badge-outline" style={{ color: c.accent, borderColor: c.accentBorder, fontSize: 10 }}>{c.tag}</span>
                                  {isCur && <span className="badge" style={{ background: "rgba(34,211,238,.1)", color: "var(--accent)", fontSize: 10 }}>Actif</span>}
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 11, color: "var(--text3)" }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: 3 }}>{Ic.clock()} {c.mins} min</span>
                                  <span style={{ display: "flex", alignItems: "center", gap: 3, color: "#fbbf24" }}>{Ic.star("#fbbf24")} {c.xp} XP</span>
                                </div>
                              </div>
                            </div>
                            {isC && <div className="check-pop" style={{ width: 26, height: 26, borderRadius: "50%", background: "rgba(52,211,153,.1)", border: "1px solid rgba(52,211,153,.3)", display: "flex", alignItems: "center", justifyContent: "center" }}>{Ic.check("#34d399", 11)}</div>}
                            {!isU && <div style={{ opacity: .5 }}>{Ic.lock()}</div>}
                          </div>

                          <h3 style={{ fontSize: 14, fontWeight: 600, color: isU ? "var(--text)" : "var(--text3)", marginBottom: 4, lineHeight: 1.35 }}>{c.title}</h3>
                          <p style={{ fontSize: 12, color: "var(--text3)", lineHeight: 1.55, marginBottom: 14 }}>{c.sub}</p>

                          {/* Preview of first topic */}
                          <div style={{ padding: "8px 12px", borderRadius: 7, background: "rgba(255,255,255,.025)", border: "1px solid var(--border)", marginBottom: 14 }}>
                            <div style={{ fontSize: 11, fontWeight: 700, color: isU ? c.accent : "var(--text3)", marginBottom: 3 }}>{c.body[0].label}</div>
                            <div style={{ fontSize: 11, color: "var(--text3)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.body[0].detail}</div>
                          </div>

                          <div className="sep" style={{ marginBottom: 12 }} />
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                            <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>
                              <span style={{ opacity: .5 }}>{Ic.book()}</span> {c.body.length} points · {c.quiz.length} questions
                            </div>
                            {isC
                              ? <div style={{ fontSize: 12, color: "#34d399", fontWeight: 600, display: "flex", alignItems: "center", gap: 5 }}>{Ic.check("#34d399")} Complété</div>
                              : isU
                              ? <button className="btn btn-xs" style={{ background: c.accentDim, color: c.accent, border: `1px solid ${c.accentBorder}` }} onClick={e => { e.stopPropagation(); go("lesson", i); }}>
                                  {i === 0 && done.size === 0 ? "Démarrer" : "Continuer"} {Ic.arrow(c.accent)}
                                </button>
                              : <div style={{ fontSize: 11, color: "var(--text3)", display: "flex", alignItems: "center", gap: 5 }}>{Ic.lock()} Module {i} requis</div>
                            }
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {done.size === COURSES.length && (
                  <div className="card as" style={{ padding: "40px 36px", textAlign: "center", marginTop: 20, borderColor: "rgba(52,211,153,.2)", background: "rgba(52,211,153,.03)" }}>
                    <div className="serif" style={{ fontSize: 32, color: "var(--text)", marginBottom: 8, fontStyle: "italic" }}>Parcours Intermédiaire accompli</div>
                    <p style={{ fontSize: 14, color: "var(--text3)", marginBottom: 16 }}>Tous les modules ont été validés. Vous avez acquis {TOTAL_XP} XP.</p>
                    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "10px 20px", borderRadius: 8, background: "rgba(52,211,153,.08)", border: "1px solid rgba(52,211,153,.2)", fontSize: 13, fontWeight: 600, color: "#34d399" }}>
                      {Ic.trophy("#34d399")} Niveau Expert débloqué
                    </div>
                  </div>
                )}
              </>
            )}

            {view.s === "lesson" && course && (
              <LessonView course={course} onQuiz={() => go("quiz", view.id)} onBack={() => go("dash")} />
            )}

            {view.s === "quiz" && course && (
              <>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
                  <button className="btn btn-subtle btn-xs" onClick={() => go("lesson", view.id)} style={{ gap: 5 }}>
                    {Ic.back()} Retour au cours
                  </button>
                  <span style={{ fontSize: 12, color: "var(--text3)" }}>
                    {course.quiz.length} questions · 90 s par question · Score minimum 60 %
                  </span>
                </div>
                <QuizView course={course} onComplete={completeQuiz} onBack={() => go("lesson", view.id)} />
              </>
            )}
          </main>
        </div>
      </div>
    </>
  );
}
