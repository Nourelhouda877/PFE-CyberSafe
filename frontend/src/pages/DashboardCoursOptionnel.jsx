// src/pages/DashboardCoursOptionnel.jsx
// Page de cours optionnels de cybersécurité — Articles éducatifs

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

/* ══════════════════════════════════════════════════════════════════════
   STYLES
══════════════════════════════════════════════════════════════════════ */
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
::-webkit-scrollbar { width: 4px; }
::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 2px; }
.serif { font-family: 'Instrument Serif', serif; }
.mono { font-family: 'JetBrains Mono', monospace; }

.co-app { display: flex; height: 100vh; overflow: hidden; background: var(--bg); }

/* Sidebar */
.co-sidebar { width: 260px; min-width: 260px; background: var(--surface); border-right: 1px solid var(--border); display: flex; flex-direction: column; overflow: hidden; }
.co-logo { padding: 18px 16px; border-bottom: 1px solid var(--border); display: flex; align-items: center; gap: 10px; }
.co-logo-mark { width: 32px; height: 32px; border-radius: 9px; background: linear-gradient(135deg,#22d3ee,#a78bfa); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.co-nav { flex: 1; overflow-y: auto; padding: 8px 0; }
.co-section-label { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--text3); padding: 0 14px; margin: 14px 0 4px; }
.co-nav-item { display: flex; align-items: center; gap: 9px; padding: 8px 14px; border-radius: var(--r-sm); font-size: 12.5px; font-weight: 500; color: var(--text2); cursor: pointer; transition: all .14s; margin: 1px 8px; white-space: nowrap; overflow: hidden; }
.co-nav-item:hover { background: var(--surface3); color: var(--text); }
.co-nav-item.active { background: rgba(34,211,238,0.09); color: var(--accent); font-weight: 600; }

/* Main */
.co-main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
.co-topbar { height: 56px; min-height: 56px; padding: 0 28px; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--border); background: var(--bg); }
.co-page { flex: 1; overflow-y: auto; padding: 32px 40px; }

/* Cards grille */
.co-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; }
.co-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--r); overflow: hidden; cursor: pointer; transition: border-color .18s, box-shadow .18s, transform .18s; position: relative; }
.co-card:hover { border-color: var(--border2); box-shadow: 0 8px 32px rgba(0,0,0,.5); transform: translateY(-2px); }
.co-card-img { width: 100%; height: 140px; object-fit: cover; display: block; }
.co-card-body { padding: 16px; }
.co-card-tag { display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 99px; font-size: 10px; font-weight: 600; letter-spacing: .04em; margin-bottom: 10px; border: 1px solid; }
.co-card-title { font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 6px; line-height: 1.4; }
.co-card-desc { font-size: 12px; color: var(--text3); line-height: 1.6; }
.co-card-footer { display: flex; align-items: center; justify-content: space-between; padding: 10px 16px; border-top: 1px solid var(--border); }
.co-card-meta { font-size: 10px; color: var(--text3); display: flex; align-items: center; gap: 4px; }
.co-read-btn { font-size: 11px; font-weight: 600; color: var(--accent); display: flex; align-items: center; gap: 4px; }

/* Article view */
.co-article { max-width: 780px; margin: 0 auto; }
.co-article-hero { width: 100%; height: 280px; object-fit: cover; border-radius: var(--r-lg); margin-bottom: 28px; display: block; }
.co-article h1 { font-size: 26px; font-weight: 800; color: var(--text); line-height: 1.3; margin-bottom: 12px; }
.co-article-meta { display: flex; align-items: center; gap: 14px; margin-bottom: 28px; padding-bottom: 18px; border-bottom: 1px solid var(--border); }
.co-article h2 { font-size: 17px; font-weight: 700; color: var(--text); margin: 28px 0 10px; padding-left: 12px; border-left: 3px solid var(--accent); }
.co-article h3 { font-size: 14px; font-weight: 700; color: var(--text2); margin: 18px 0 8px; }
.co-article p { font-size: 14px; color: var(--text2); line-height: 1.85; margin-bottom: 14px; }
.co-article ul, .co-article ol { padding-left: 20px; margin-bottom: 14px; }
.co-article li { font-size: 14px; color: var(--text2); line-height: 1.8; margin-bottom: 4px; }
.co-article strong { color: var(--text); font-weight: 600; }
.co-tip { background: rgba(34,211,238,0.06); border: 1px solid rgba(34,211,238,0.2); border-radius: var(--r-sm); padding: 14px 16px; margin: 16px 0; }
.co-tip p { margin: 0; color: var(--text); }
.co-warn { background: rgba(251,191,36,0.06); border: 1px solid rgba(251,191,36,0.2); border-radius: var(--r-sm); padding: 14px 16px; margin: 16px 0; }
.co-warn p { margin: 0; color: var(--text); }
.co-danger { background: rgba(248,113,113,0.06); border: 1px solid rgba(248,113,113,0.2); border-radius: var(--r-sm); padding: 14px 16px; margin: 16px 0; }
.co-danger p { margin: 0; color: var(--text); }

/* Badges */
.badge-cyan { color: #22d3ee; border-color: rgba(34,211,238,0.3); background: rgba(34,211,238,0.08); }
.badge-violet { color: #a78bfa; border-color: rgba(167,139,250,0.3); background: rgba(167,139,250,0.08); }
.badge-green { color: #34d399; border-color: rgba(52,211,153,0.3); background: rgba(52,211,153,0.08); }
.badge-amber { color: #fbbf24; border-color: rgba(251,191,36,0.3); background: rgba(251,191,36,0.08); }
.badge-red { color: #f87171; border-color: rgba(248,113,113,0.3); background: rgba(248,113,113,0.08); }

/* Filters */
.co-filters { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 24px; }
.co-filter { padding: 6px 14px; border-radius: 99px; font-size: 12px; font-weight: 600; border: 1px solid var(--border2); color: var(--text3); background: transparent; cursor: pointer; transition: all .14s; }
.co-filter:hover { border-color: var(--border3); color: var(--text2); }
.co-filter.on { background: rgba(34,211,238,0.1); border-color: rgba(34,211,238,0.35); color: var(--accent); }

/* Search */
.co-search { position: relative; margin-bottom: 24px; }
.co-search input { width: 100%; background: var(--surface); border: 1px solid var(--border2); border-radius: var(--r-sm); padding: 10px 14px 10px 38px; font-size: 13px; color: var(--text); font-family: 'Plus Jakarta Sans', sans-serif; transition: border-color .15s; outline: none; }
.co-search input:focus { border-color: rgba(34,211,238,0.4); }
.co-search input::placeholder { color: var(--text3); }
.co-search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--text3); }

/* Back btn */
.co-back { display: inline-flex; align-items: center; gap: 7px; padding: 7px 14px; border-radius: var(--r-sm); font-size: 12.5px; font-weight: 600; color: var(--text2); background: var(--surface); border: 1px solid var(--border2); cursor: pointer; transition: all .14s; margin-bottom: 24px; }
.co-back:hover { background: var(--surface3); color: var(--text); }

/* Hero banner */
.co-hero { background: linear-gradient(135deg, rgba(34,211,238,0.08) 0%, rgba(167,139,250,0.08) 100%); border: 1px solid rgba(34,211,238,0.15); border-radius: var(--r-lg); padding: 28px 32px; margin-bottom: 28px; display: flex; align-items: center; gap: 20px; }
.co-hero-icon { width: 56px; height: 56px; border-radius: 14px; background: linear-gradient(135deg,#22d3ee,#a78bfa); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.co-hero-stats { display: flex; gap: 24px; margin-top: 10px; }
.co-hero-stat { display: flex; flex-direction: column; }
.co-hero-stat span:first-child { font-size: 22px; font-weight: 800; color: var(--accent); }
.co-hero-stat span:last-child { font-size: 11px; color: var(--text3); }

@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.fade-in { animation: fadeIn .3s ease; }
`;

/* ══════════════════════════════════════════════════════════════════════
   DONNÉES — Articles de cybersécurité
══════════════════════════════════════════════════════════════════════ */
const CATEGORIES = [
  { id: 'all', label: 'Tous les cours' },
  { id: 'entreprise', label: '🏢 Entreprise' },
  { id: 'bancaire', label: '🏦 Bancaire' },
  { id: 'donnees', label: '🔐 Données' },
  { id: 'fraude', label: '🎣 Fraude' },
  { id: 'reseaux', label: '📱 Réseaux sociaux' },
  { id: 'pratiques', label: '✅ Bonnes pratiques' },
];

const COURS = [
  {
    id: 1,
    title: "Sécurité en entreprise",
    category: "entreprise",
    tag: "Entreprise",
    tagClass: "badge-cyan",
    emoji: "🏢",
    readTime: "8 min",
    image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&q=80",
    desc: "Protégez votre organisation contre les cybermenaces les plus courantes en milieu professionnel.",
    content: `
      <h2>Pourquoi la cybersécurité en entreprise est-elle cruciale ?</h2>
      <p>Chaque jour, des milliers d'entreprises à travers le monde sont victimes de cyberattaques. Les conséquences peuvent être dévastatrices : perte de données sensibles, atteinte à la réputation, amendes réglementaires et arrêt de l'activité. La cybersécurité n'est plus une option, c'est une nécessité stratégique.</p>
      
      <div class="co-warn"><p>⚠️ <strong>Chiffre clé :</strong> 60 % des PME victimes d'une cyberattaque font faillite dans les 6 mois suivants. La prévention coûte bien moins cher que la réparation.</p></div>
      
      <h2>Les menaces les plus fréquentes en entreprise</h2>
      <p>Les cybercriminels utilisent plusieurs vecteurs d'attaque pour infiltrer les systèmes d'une organisation :</p>
      <ul>
        <li><strong>Phishing ciblé (spear-phishing) :</strong> des emails frauduleux personnalisés visant des employés spécifiques, souvent des comptables ou des directeurs.</li>
        <li><strong>Ransomware :</strong> un logiciel malveillant qui chiffre vos données et exige une rançon pour les débloquer.</li>
        <li><strong>Attaques sur les accès distants :</strong> exploitation des VPN et des outils de télétravail mal configurés.</li>
        <li><strong>Menaces internes :</strong> employés malveillants ou négligents qui divulguent involontairement des informations.</li>
      </ul>
      
      <h2>Les bonnes pratiques à adopter immédiatement</h2>
      
      <h3>1. Former et sensibiliser les équipes</h3>
      <p>La majorité des incidents de sécurité impliquent une erreur humaine. Organisez des formations régulières, simulez des attaques de phishing pour tester la vigilance des employés et créez une culture de la sécurité au sein de l'organisation.</p>
      
      <h3>2. Mettre en place une politique de mots de passe robuste</h3>
      <p>Imposez des mots de passe complexes et l'utilisation d'un gestionnaire de mots de passe. Activez l'authentification à deux facteurs (2FA) sur tous les comptes professionnels, en particulier les accès administrateurs.</p>
      
      <h3>3. Segmenter le réseau</h3>
      <p>Ne donnez pas à tous les employés accès à l'ensemble du réseau. En cas d'intrusion, la segmentation limite la propagation de l'attaque et protège les données les plus sensibles.</p>
      
      <h3>4. Sauvegarder régulièrement les données</h3>
      <p>Appliquez la règle du 3-2-1 : 3 copies des données, sur 2 supports différents, dont 1 copie hors site (ou dans le cloud). Testez régulièrement la restauration des sauvegardes.</p>
      
      <div class="co-tip"><p>💡 <strong>Conseil pratique :</strong> Désignez un responsable de la sécurité informatique, même dans une petite structure. Cette personne sera le point de contact en cas d'incident et coordonnera les efforts de prévention.</p></div>
      
      <h2>En cas d'incident de sécurité</h2>
      <p>Avoir un plan de réponse aux incidents est essentiel. Ce plan doit inclure : qui contacter, comment isoler les systèmes compromis, comment communiquer avec les clients et les autorités, et comment reprendre l'activité. En France, les entreprises victimes d'une violation de données doivent notifier la CNIL dans les 72 heures.</p>
    `
  },
  {
    id: 2,
    title: "Sécurité bancaire et financière",
    category: "bancaire",
    tag: "Bancaire",
    tagClass: "badge-green",
    emoji: "🏦",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=600&q=80",
    desc: "Protégez vos comptes bancaires et vos transactions financières contre la fraude en ligne.",
    content: `
      <h2>Les fraudes bancaires à l'ère numérique</h2>
      <p>La digitalisation des services bancaires a apporté un confort indéniable, mais elle a également ouvert de nouvelles portes aux fraudeurs. Comprendre les techniques utilisées est la première étape pour s'en protéger efficacement.</p>
      
      <div class="co-danger"><p>🚨 <strong>Attention :</strong> Votre banque ne vous demandera JAMAIS votre code PIN, votre mot de passe ou un code reçu par SMS par téléphone ou email. Si quelqu'un vous demande ces informations, c'est une tentative de fraude.</p></div>
      
      <h2>Les principales techniques de fraude bancaire</h2>
      
      <h3>Le vishing (phishing vocal)</h3>
      <p>Des escrocs se font passer pour votre conseiller bancaire par téléphone, souvent en usurpant le vrai numéro de votre banque. Ils créent une urgence fictive (fraude détectée, compte bloqué) pour vous pousser à divulguer vos codes.</p>
      
      <h3>Le smishing</h3>
      <p>Des SMS frauduleux imitant votre banque vous invitent à cliquer sur un lien pour "confirmer votre identité" ou "éviter la suspension de votre compte". Ces liens mènent vers de faux sites bancaires.</p>
      
      <h3>Le skimming</h3>
      <p>Des dispositifs piratés sont installés sur les distributeurs automatiques de billets pour copier les données de votre carte. Vérifiez toujours l'état du lecteur de carte et cachez votre code PIN avec la main.</p>
      
      <h2>Protéger ses comptes bancaires en ligne</h2>
      <ul>
        <li>Utilisez toujours l'application officielle de votre banque, téléchargée depuis les stores officiels (App Store, Google Play).</li>
        <li>Vérifiez que l'URL commence par <strong>https://</strong> et affiche le cadenas de sécurité avant de vous connecter.</li>
        <li>Activez les notifications de transaction pour être alerté en temps réel de chaque mouvement.</li>
        <li>Paramétrez des plafonds de paiement adaptés à votre usage quotidien.</li>
        <li>Ne vous connectez jamais à votre banque depuis un réseau Wi-Fi public.</li>
      </ul>
      
      <h2>Le cas particulier de D17 et des cartes prépayées en Tunisie</h2>
      <p>Les paiements en ligne via D17 ou les cartes bancaires tunisiennes nécessitent une vigilance accrue. Ne communiquez jamais votre numéro de carte, date d'expiration et CVV ensemble. Préférez créer des cartes virtuelles à usage unique lorsque votre banque le propose pour les achats en ligne.</p>
      
      <div class="co-tip"><p>💡 <strong>Bon réflexe :</strong> En cas de doute sur un appel ou un message prétendument de votre banque, raccrochez et rappelez vous-même votre conseiller au numéro officiel figurant sur votre carte bancaire ou le site web de votre banque.</p></div>
    `
  },
  {
    id: 3,
    title: "Protection des données personnelles",
    category: "donnees",
    tag: "Données",
    tagClass: "badge-violet",
    emoji: "🔐",
    readTime: "9 min",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?w=600&q=80",
    desc: "Comprenez pourquoi vos données personnelles sont précieuses et comment les protéger efficacement.",
    content: `
      <h2>Vos données personnelles : un actif précieux</h2>
      <p>Vos données personnelles — nom, adresse, email, historique de navigation, habitudes d'achat — sont collectées, analysées et souvent revendues par de nombreuses entreprises. On dit que "si c'est gratuit, c'est vous le produit". Reprendre le contrôle de vos données est un acte de souveraineté numérique.</p>
      
      <h2>Quelles données sont les plus sensibles ?</h2>
      <ul>
        <li><strong>Données d'identification :</strong> numéro de CIN, passeport, permis de conduire</li>
        <li><strong>Données financières :</strong> coordonnées bancaires, revenus, historique de crédit</li>
        <li><strong>Données de santé :</strong> dossiers médicaux, ordonnances, traitements</li>
        <li><strong>Données biométriques :</strong> empreintes digitales, reconnaissance faciale</li>
        <li><strong>Données de localisation :</strong> domicile, lieu de travail, trajets habituels</li>
      </ul>
      
      <div class="co-warn"><p>⚠️ <strong>Saviez-vous que ?</strong> Une combinaison de 15 caractéristiques suffit pour identifier une personne de manière unique parmi des millions d'individus. Même des données qui semblent anodines peuvent être très révélatrices une fois combinées.</p></div>
      
      <h2>Comment limiter la collecte de vos données</h2>
      
      <h3>Maîtrisez vos paramètres de confidentialité</h3>
      <p>Prenez le temps de configurer les paramètres de confidentialité de chaque service que vous utilisez. Désactivez le suivi publicitaire, limitez le partage de données avec des tiers et retirez les autorisations inutiles accordées aux applications.</p>
      
      <h3>Utilisez des outils respectueux de la vie privée</h3>
      <ul>
        <li>Moteur de recherche : <strong>DuckDuckGo</strong> ou <strong>Brave Search</strong> au lieu de Google</li>
        <li>Navigateur : <strong>Firefox</strong> avec les extensions uBlock Origin et Privacy Badger</li>
        <li>Messagerie : <strong>Signal</strong> pour les communications chiffrées</li>
        <li>Email : <strong>ProtonMail</strong> pour un email chiffré</li>
      </ul>
      
      <h3>Faites le ménage régulièrement</h3>
      <p>Supprimez les comptes que vous n'utilisez plus. Utilisez le droit à l'effacement (droit à l'oubli) pour demander la suppression de vos données auprès des entreprises qui les détiennent. Vérifiez les autorisations de vos applications mobiles et révoquez celles qui sont excessives.</p>
      
      <div class="co-tip"><p>💡 <strong>Astuce :</strong> Cherchez votre nom sur Google régulièrement pour savoir ce qui est visible publiquement. Si vous trouvez des informations que vous souhaitez supprimer, contactez les sites concernés ou utilisez l'outil de suppression de Google.</p></div>
    `
  },
  {
    id: 4,
    title: "Reconnaître les emails et messages frauduleux",
    category: "fraude",
    tag: "Fraude",
    tagClass: "badge-red",
    emoji: "🎣",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
    desc: "Apprenez à identifier les tentatives de phishing et à ne jamais vous faire piéger.",
    content: `
      <h2>Le phishing : la menace numéro 1</h2>
      <p>Le phishing (ou hameçonnage) est la technique de cybercriminalité la plus répandue. Elle consiste à tromper une personne pour qu'elle divulgue des informations confidentielles ou clique sur un lien malveillant, en se faisant passer pour une entité de confiance.</p>
      
      <div class="co-danger"><p>🚨 <strong>Statistique alarmante :</strong> 90 % des cyberattaques commencent par un email de phishing. Reconnaître ces tentatives est donc la compétence de sécurité la plus importante à développer.</p></div>
      
      <h2>Les 8 signaux d'alerte d'un email frauduleux</h2>
      
      <ol>
        <li><strong>Urgence artificielle :</strong> "Votre compte sera suspendu dans 24h", "Action requise immédiatement". Les fraudeurs créent la panique pour court-circuiter votre raisonnement.</li>
        <li><strong>Expéditeur suspect :</strong> L'email semble venir de votre banque mais l'adresse est <em>support@banque-secure-info.com</em> au lieu de <em>@banque.tn</em>. Vérifiez toujours l'adresse complète.</li>
        <li><strong>Fautes d'orthographe et de grammaire :</strong> Les fraudeurs opèrent souvent depuis l'étranger et leurs textes contiennent des erreurs linguistiques.</li>
        <li><strong>Liens suspects :</strong> Survolez le lien sans cliquer pour voir l'URL réelle. Si elle ne correspond pas au site officiel, ne cliquez pas.</li>
        <li><strong>Pièces jointes inattendues :</strong> N'ouvrez jamais une pièce jointe que vous n'attendiez pas, même si l'expéditeur semble être quelqu'un que vous connaissez.</li>
        <li><strong>Demande d'informations sensibles :</strong> Aucun service légitime ne vous demande votre mot de passe, code PIN ou CVV par email.</li>
        <li><strong>Design approximatif :</strong> Logo pixelisé, mise en page désalignée, polices incohérentes — ce sont des signes d'un email fabriqué à la hâte.</li>
        <li><strong>Salutation générique :</strong> "Cher client" au lieu de votre prénom. Les services officiels vous connaissent et personnalisent leurs communications.</li>
      </ol>
      
      <h2>Que faire si vous recevez un message suspect ?</h2>
      <ul>
        <li>Ne cliquez sur aucun lien et n'ouvrez aucune pièce jointe</li>
        <li>Ne répondez pas à l'expéditeur</li>
        <li>Signalez l'email comme spam ou phishing dans votre client email</li>
        <li>Si l'email prétend venir d'un service que vous utilisez, connectez-vous directement à ce service en tapant l'URL dans votre navigateur</li>
        <li>Si vous avez déjà cliqué, changez immédiatement vos mots de passe et contactez votre banque si des données financières sont concernées</li>
      </ul>
      
      <div class="co-tip"><p>💡 <strong>Outil utile :</strong> Le site <strong>virustotal.com</strong> vous permet de vérifier gratuitement si un lien ou une pièce jointe est malveillant avant d'y accéder.</p></div>
    `
  },
  {
    id: 5,
    title: "Protéger ses comptes sur les réseaux sociaux",
    category: "reseaux",
    tag: "Réseaux sociaux",
    tagClass: "badge-violet",
    emoji: "📱",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=600&q=80",
    desc: "Sécurisez vos profils Facebook, Instagram, TikTok et autres plateformes contre le piratage.",
    content: `
      <h2>Pourquoi vos réseaux sociaux sont une cible</h2>
      <p>Vos comptes sur les réseaux sociaux contiennent des informations très précieuses pour les cybercriminels : votre réseau de contacts, vos habitudes, vos photos, et souvent des informations qui peuvent servir à répondre à vos questions secrètes de sécurité (nom de votre animal de compagnie, ville natale, etc.).</p>
      
      <h2>Les risques liés aux réseaux sociaux</h2>
      <ul>
        <li><strong>Vol de compte :</strong> pour usurper votre identité ou escroquer vos proches en se faisant passer pour vous</li>
        <li><strong>Ingénierie sociale :</strong> collecter des informations sur vous pour personnaliser des attaques</li>
        <li><strong>Doxxing :</strong> publication publique de vos informations personnelles pour vous harceler</li>
        <li><strong>Arnaque aux sentiments (romance scam) :</strong> faux profils qui créent une relation de confiance pour soutirer de l'argent</li>
      </ul>
      
      <div class="co-warn"><p>⚠️ <strong>Réfléchissez avant de publier :</strong> Une photo de vos vacances peut indiquer que vous êtes absent et que votre domicile est vide. Une photo de votre ticket de cinéma peut révéler votre adresse approximative.</p></div>
      
      <h2>Sécuriser vos comptes en 5 étapes</h2>
      
      <h3>1. Activez l'authentification à deux facteurs (2FA)</h3>
      <p>C'est la protection la plus efficace. Même si quelqu'un obtient votre mot de passe, il ne pourra pas accéder à votre compte sans le code envoyé sur votre téléphone. Activez-la dans les paramètres de sécurité de chaque réseau social.</p>
      
      <h3>2. Choisissez un mot de passe unique et solide</h3>
      <p>N'utilisez jamais le même mot de passe sur plusieurs plateformes. Si l'un de vos comptes est compromis, les autres resteront protégés.</p>
      
      <h3>3. Révisez vos paramètres de confidentialité</h3>
      <p>Qui peut voir vos publications ? Qui peut vous taguer ? Qui peut voir votre liste d'amis ? Passez en revue chaque paramètre et limitez la visibilité au minimum nécessaire.</p>
      
      <h3>4. Vérifiez les applications connectées</h3>
      <p>De nombreuses applications tierces ont accès à vos réseaux sociaux. Accédez aux paramètres de sécurité et révoquez l'accès à toutes les applications que vous n'utilisez pas ou ne reconnaissez pas.</p>
      
      <h3>5. Méfiez-vous des faux concours et quizz</h3>
      <p>Les quiz du type "Quel personnage êtes-vous ?" collectent souvent des données personnelles et peuvent servir à répondre à vos questions secrètes de sécurité. Participez-y avec discernement.</p>
    `
  },
  {
    id: 6,
    title: "Sécurité des achats en ligne",
    category: "bancaire",
    tag: "Achats en ligne",
    tagClass: "badge-green",
    emoji: "🛒",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=600&q=80",
    desc: "Achetez en ligne en toute sécurité et évitez les sites frauduleux et les arnaques e-commerce.",
    content: `
      <h2>Le e-commerce, terrain fertile pour les fraudeurs</h2>
      <p>Les achats en ligne ont explosé ces dernières années, et avec eux, les arnaques liées au e-commerce. De faux sites imitant des boutiques connues, des vendeurs fantômes sur les marketplaces, des promotions trop belles pour être vraies — les pièges sont nombreux.</p>
      
      <h2>Comment identifier un site e-commerce fiable</h2>
      
      <h3>Vérifiez les éléments de confiance</h3>
      <ul>
        <li>Présence d'un cadenas HTTPS dans la barre d'adresse (mais attention, les sites frauduleux peuvent aussi avoir HTTPS)</li>
        <li>Mentions légales complètes (numéro de téléphone, adresse physique, SIRET ou équivalent)</li>
        <li>Politique de retour et conditions générales de vente clairement indiquées</li>
        <li>Avis clients vérifiés sur des plateformes indépendantes (Trustpilot, Google)</li>
        <li>Ancienneté du nom de domaine (vérifiable sur who.is)</li>
      </ul>
      
      <div class="co-danger"><p>🚨 <strong>Méfiance absolue si :</strong> Le site n'accepte que les virements bancaires ou les cryptomonnaies. Ces modes de paiement ne permettent aucun remboursement en cas d'arnaque.</p></div>
      
      <h2>Bonnes pratiques lors du paiement</h2>
      <ul>
        <li>Préférez payer par <strong>carte bancaire</strong> ou <strong>PayPal</strong> qui offrent des protections acheteur</li>
        <li>Utilisez une <strong>carte virtuelle à usage unique</strong> si votre banque le propose</li>
        <li>Ne sauvegardez pas vos informations de carte sur les sites marchands</li>
        <li>Vérifiez que la page de paiement est sécurisée (HTTPS) et appartient bien au site du marchand ou à un prestataire de paiement reconnu (Stripe, PayPal, Adyen)</li>
      </ul>
      
      <h2>Les arnaques e-commerce les plus courantes</h2>
      <ul>
        <li><strong>Faux sites de marques connues :</strong> des copies presque parfaites de grands sites avec des prix imbattables</li>
        <li><strong>Arnaque à la livraison :</strong> vous payez mais ne recevez jamais rien, ou recevez un produit de mauvaise qualité</li>
        <li><strong>Phishing post-achat :</strong> un faux email de confirmation vous demande de "confirmer votre paiement"</li>
        <li><strong>Arnaques sur les marketplaces :</strong> vendeurs tiers frauduleux sur des plateformes légitimes</li>
      </ul>
      
      <div class="co-tip"><p>💡 <strong>Conseil :</strong> Avant tout achat sur un site inconnu, copiez le nom du site et ajoutez "arnaque", "avis" ou "fiable" dans votre recherche Google. La communauté des internautes signale généralement rapidement les sites frauduleux.</p></div>
    `
  },
  {
    id: 7,
    title: "Créer un mot de passe sécurisé",
    category: "pratiques",
    tag: "Bonnes pratiques",
    tagClass: "badge-amber",
    emoji: "🔑",
    readTime: "5 min",
    image: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=600&q=80",
    desc: "Maîtrisez l'art du mot de passe solide et comprenez pourquoi c'est votre première ligne de défense.",
    content: `
      <h2>Les mots de passe : votre première défense</h2>
      <p>Un mot de passe robuste est la barrière la plus fondamentale entre vos comptes et les cybercriminels. Pourtant, des études montrent que les mots de passe les plus utilisés dans le monde sont encore "123456", "password" et "qwerty". Ces mots de passe sont brisés en moins d'une seconde.</p>
      
      <h2>Les règles d'un bon mot de passe</h2>
      
      <h3>La longueur avant tout</h3>
      <p>Un mot de passe de 8 caractères peut être cracké en quelques heures avec les outils modernes. Visez <strong>au minimum 12 à 16 caractères</strong>. À 20 caractères, le temps de craquage passe à des millions d'années même pour les ordinateurs les plus puissants.</p>
      
      <h3>La diversité des caractères</h3>
      <p>Combinez des lettres majuscules et minuscules, des chiffres et des symboles spéciaux (<em>!@#$%^&*</em>). Évitez les substitutions prévisibles comme E→3 ou A→@, les logiciels de craquage les connaissent.</p>
      
      <h3>L'aléatoire</h3>
      <p>Évitez tout ce qui vous est personnel : prénom, date de naissance, nom de votre animal, club de foot favori. Ces informations sont souvent publiques et constituent les premières tentatives des hackers.</p>
      
      <div class="co-tip"><p>💡 <strong>Technique de la phrase de passe :</strong> Plutôt qu'un mot de passe complexe à mémoriser, créez une phrase courte et personnelle : <strong>"JeNageDans!LaLune2025"</strong>. C'est long, mémorable et très difficile à craquer.</p></div>
      
      <h2>Un mot de passe différent par service</h2>
      <p>C'est la règle la plus importante et la moins respectée. Si vous utilisez le même mot de passe partout et que l'un de vos comptes est compromis, tous vos comptes sont en danger. Imaginez qu'un service où vous êtes inscrit se fasse pirater : les attaquants récupèrent votre email et votre mot de passe et les testent sur toutes les grandes plateformes.</p>
      
      <h2>Les gestionnaires de mots de passe</h2>
      <p>Personne ne peut mémoriser des dizaines de mots de passe complexes et uniques. C'est pour cela qu'existent les <strong>gestionnaires de mots de passe</strong> comme Bitwarden, 1Password ou KeePass. Ils génèrent et stockent des mots de passe forts pour chaque service. Vous n'avez à retenir qu'un seul mot de passe maître.</p>
      
      <h2>L'authentification à deux facteurs (2FA)</h2>
      <p>Même avec un mot de passe solide, activez le 2FA partout où c'est possible. Cette couche supplémentaire de sécurité rend votre compte quasi inviolable même si votre mot de passe est découvert.</p>
    `
  },
  {
    id: 8,
    title: "Les dangers du Wi-Fi public",
    category: "pratiques",
    tag: "Réseaux",
    tagClass: "badge-amber",
    emoji: "📶",
    readTime: "5 min",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80",
    desc: "Café, aéroport, hôtel — le Wi-Fi gratuit cache des risques que peu de gens connaissent.",
    content: `
      <h2>Le Wi-Fi public, un réseau à double tranchant</h2>
      <p>Le Wi-Fi gratuit dans les cafés, les hôtels, les aéroports ou les centres commerciaux est pratique, mais il présente des risques sérieux. Contrairement à votre connexion personnelle, un réseau Wi-Fi public n'est pas chiffré et est accessible à n'importe qui dans les environs.</p>
      
      <h2>Comment les hackers exploitent le Wi-Fi public</h2>
      
      <h3>L'attaque Man-in-the-Middle (MITM)</h3>
      <p>Un attaquant se positionne entre vous et le point d'accès Wi-Fi. Tout ce que vous transmettez — identifiants, mots de passe, données bancaires — passe par son appareil avant d'atteindre sa destination. Il peut lire, modifier ou voler ces informations sans que vous le sachiez.</p>
      
      <h3>Le faux point d'accès (Evil Twin)</h3>
      <p>L'attaquant crée un réseau Wi-Fi avec un nom similaire au vrai réseau du lieu ("Café_WiFi" au lieu de "Cafe_WiFi"). Vous vous connectez au faux réseau et toutes vos communications passent par l'appareil du pirate.</p>
      
      <h3>L'injection de malware</h3>
      <p>Sur un réseau non sécurisé, un attaquant peut injecter des logiciels malveillants dans votre appareil via des pages web que vous visitez normalement.</p>
      
      <div class="co-danger"><p>🚨 <strong>Ne faites JAMAIS sur un Wi-Fi public :</strong> des opérations bancaires, des achats en ligne, l'accès à votre messagerie professionnelle ou la transmission de documents confidentiels.</p></div>
      
      <h2>Comment se protéger sur un Wi-Fi public</h2>
      <ul>
        <li><strong>Utilisez un VPN (Virtual Private Network) :</strong> il chiffre toutes vos communications et rend vos données illisibles pour un éventuel attaquant. Proton VPN et Mullvad sont des options réputées.</li>
        <li>Vérifiez que les sites que vous visitez sont en HTTPS (cadenas dans la barre d'adresse)</li>
        <li>Désactivez le Wi-Fi automatique sur votre téléphone pour éviter la connexion automatique à des réseaux connus mais compromis</li>
        <li>Désactivez le partage de fichiers et d'imprimantes sur votre appareil</li>
        <li>Déconnectez-vous de tous vos comptes lorsque vous avez terminé</li>
      </ul>
      
      <div class="co-tip"><p>💡 <strong>Alternative sûre :</strong> Pour les opérations sensibles, utilisez le partage de connexion de votre smartphone (4G/5G) plutôt que le Wi-Fi public. Votre connexion mobile est beaucoup plus difficile à intercepter.</p></div>
    `
  },
  {
    id: 9,
    title: "Protection des enfants sur Internet",
    category: "pratiques",
    tag: "Enfants",
    tagClass: "badge-green",
    emoji: "👶",
    readTime: "8 min",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=600&q=80",
    desc: "Guidez vos enfants vers un usage sain et sécurisé d'internet, des réseaux sociaux et des jeux en ligne.",
    content: `
      <h2>Les enfants, cibles vulnérables en ligne</h2>
      <p>Les enfants et adolescents sont parmi les utilisateurs les plus actifs d'internet, mais aussi les plus vulnérables. Ils manquent souvent de recul pour identifier les dangers et peuvent facilement être manipulés par des individus malveillants ou exposés à des contenus inappropriés.</p>
      
      <h2>Les principaux risques pour les enfants</h2>
      <ul>
        <li><strong>Contenu inapproprié :</strong> violence, pornographie, discours haineux accessibles facilement</li>
        <li><strong>Cyberharcèlement :</strong> insultes, menaces et humiliations répétées en ligne, souvent entre pairs</li>
        <li><strong>Grooming :</strong> manipulation progressive d'un enfant par un adulte pour obtenir des faveurs ou des images</li>
        <li><strong>Addiction aux jeux et réseaux sociaux :</strong> conçus pour créer des comportements compulsifs</li>
        <li><strong>Partage excessif :</strong> publication d'informations personnelles ou de photos sans mesurer les conséquences</li>
      </ul>
      
      <div class="co-warn"><p>⚠️ <strong>Signe d'alerte :</strong> Un enfant qui devient soudainement secret concernant ses activités en ligne, qui reçoit des cadeaux de sources inconnues ou qui montre des signes d'anxiété après avoir utilisé ses appareils mérite une attention particulière.</p></div>
      
      <h2>Comment protéger vos enfants</h2>
      
      <h3>Le dialogue avant tout</h3>
      <p>Parlez ouvertement d'internet avec vos enfants. Expliquez-leur les dangers sans les effrayer, et surtout, créez un climat de confiance où ils se sentent à l'aise pour vous parler s'ils rencontrent quelque chose de problématique.</p>
      
      <h3>Établissez des règles claires</h3>
      <ul>
        <li>Définissez des plages horaires pour l'utilisation des appareils</li>
        <li>Gardez les appareils dans des espaces communs, pas dans la chambre</li>
        <li>Fixez un âge minimum pour les réseaux sociaux (légalement 13 ans, mais le respect de cette règle est peu contrôlé)</li>
        <li>Convenez que vous pourrez régulièrement vérifier les contacts et l'historique de navigation ensemble</li>
      </ul>
      
      <h3>Utilisez les outils de contrôle parental</h3>
      <p>Les systèmes d'exploitation modernes (Windows, macOS, iOS, Android) intègrent des outils de contrôle parental permettant de filtrer les contenus, limiter le temps d'écran et superviser les applications utilisées. Des applications comme <strong>Qustodio</strong> ou <strong>Family Link</strong> de Google offrent des fonctionnalités avancées.</p>
      
      <div class="co-tip"><p>💡 <strong>Règle d'or :</strong> Apprenez à vos enfants qu'ils ne doivent JAMAIS donner leur nom complet, adresse, numéro de téléphone ou école à quelqu'un rencontré uniquement en ligne, et qu'ils doivent toujours vous prévenir si quelqu'un leur demande de garder des secrets.</p></div>
    `
  },
  {
    id: 10,
    title: "Les arnaques les plus courantes sur Internet",
    category: "fraude",
    tag: "Fraude",
    tagClass: "badge-red",
    emoji: "🕵️",
    readTime: "9 min",
    image: "https://images.unsplash.com/photo-1586772002130-b0f3daa6288a?w=600&q=80",
    desc: "Un panorama complet des arnaques en ligne les plus fréquentes pour ne jamais vous laisser surprendre.",
    content: `
      <h2>L'écosystème de la fraude en ligne</h2>
      <p>La cybercriminalité est devenue une industrie organisée, générant des milliards de dollars par an. Les escrocs font preuve d'une créativité sans limites et renouvellent constamment leurs méthodes. Voici les arnaques les plus fréquentes que vous devez connaître.</p>
      
      <h2>Les arnaques les plus répandues</h2>
      
      <h3>1. L'arnaque au colis (parcel scam)</h3>
      <p>Un SMS ou email vous informe que vous avez un colis en attente et vous demande de payer des frais de livraison. Le lien vous mène sur un faux site qui vole vos coordonnées bancaires. En cas de doute, allez directement sur le site du transporteur en tapant son URL.</p>
      
      <h3>2. L'arnaque sentimentale (romance scam)</h3>
      <p>Un faux profil attractif vous contacte sur un réseau social ou une application de rencontre. Après des semaines à construire une relation de confiance, la personne invente une urgence (accident, problème médical, blocage de compte) et demande de l'argent. Ces escrocs opèrent souvent depuis des pays étrangers et utilisent des photos volées.</p>
      
      <h3>3. L'arnaque au remboursement</h3>
      <p>Vous recevez un email vous informant que vous avez droit à un remboursement (impôts, assurance, colis) et vous invitant à renseigner vos coordonnées bancaires pour "recevoir" le virement. Les fraudeurs volent ensuite vos informations pour vous débiter.</p>
      
      <h3>4. L'arnaque au support technique</h3>
      <p>Une fenêtre pop-up ou un message affirme que votre ordinateur est infecté et vous demande d'appeler un numéro pour une "assistance technique". Les faux techniciens vous demandent de leur donner accès à distance à votre machine et facturent des services inexistants.</p>
      
      <h3>5. L'arnaque aux cryptomonnaies</h3>
      <p>Un inconnu vous propose une opportunité d'investissement "garantie" dans des cryptos. Vous investissez, voyez de faux gains, puis tentez de retirer et découvrez que la plateforme est frauduleuse ou que des "frais" supplémentaires sont demandés pour débloquer vos fonds.</p>
      
      <h3>6. L'arnaque à l'emploi</h3>
      <p>Une offre d'emploi attrayante (travail à domicile, revenus élevés, peu de travail) vous demande de payer des frais d'inscription ou de formation avant de commencer. Aucun vrai employeur ne vous demande de payer pour travailler.</p>
      
      <div class="co-danger"><p>🚨 <strong>La règle anti-arnaque numéro 1 :</strong> Si une offre semble trop belle pour être vraie, c'est qu'elle ne l'est pas. Argent facile, amour parfait, remboursements inattendus — partez toujours de la présomption de suspicion.</p></div>
      
      <h2>Que faire si vous avez été victime</h2>
      <ul>
        <li>Contactez immédiatement votre banque pour bloquer les paiements</li>
        <li>Signalez l'arnaque aux autorités compétentes</li>
        <li>Conservez toutes les preuves (captures d'écran, emails, numéros de téléphone)</li>
        <li>Ne payez pas de rançon supplémentaire sous aucun prétexte</li>
      </ul>
    `
  },
  {
    id: 11,
    title: "Sécuriser son téléphone et ses applications",
    category: "pratiques",
    tag: "Mobile",
    tagClass: "badge-cyan",
    emoji: "📲",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=600&q=80",
    desc: "Votre smartphone contient votre vie numérique. Voici comment le sécuriser correctement.",
    content: `
      <h2>Votre smartphone, un coffre-fort à sécuriser</h2>
      <p>Votre téléphone contient vos emails, vos messages, vos photos, vos contacts, vos applications bancaires, et bien plus encore. Si quelqu'un y accède, il a accès à quasiment toute votre vie numérique. Pourtant, la majorité des utilisateurs négligent la sécurité de leur appareil mobile.</p>
      
      <h2>Sécurisation de base du téléphone</h2>
      
      <h3>Verrouillage de l'écran</h3>
      <p>Utilisez un <strong>code PIN de 6 chiffres minimum</strong>, ou mieux, un mot de passe alphanumérique. Évitez les schémas de déverrouillage qui laissent des traces graisseuses sur l'écran. La reconnaissance d'empreinte digitale ou faciale est pratique, mais prévoyez toujours un code fort en secours.</p>
      
      <h3>Mises à jour régulières</h3>
      <p>Les mises à jour du système d'exploitation et des applications contiennent des correctifs de sécurité importants. Activez les mises à jour automatiques et appliquez-les sans tarder.</p>
      
      <h3>Chiffrement de l'appareil</h3>
      <p>La plupart des smartphones modernes sont chiffrés par défaut, surtout si vous utilisez un code de verrouillage. Vérifiez dans les paramètres de sécurité que le chiffrement est bien activé.</p>
      
      <h2>Gestion des applications</h2>
      
      <h3>Sources fiables uniquement</h3>
      <p>N'installez des applications que depuis les stores officiels (App Store pour iOS, Google Play pour Android). Les applications téléchargées depuis des sources tierces (APK sur Android) ne sont pas vérifiées et peuvent contenir des malwares.</p>
      
      <h3>Vérifiez les permissions</h3>
      <p>Une application de lampe de poche n'a pas besoin d'accéder à vos contacts ou à votre microphone. Refusez systématiquement les permissions injustifiées et révisez régulièrement celles que vous avez accordées dans Paramètres > Applications.</p>
      
      <div class="co-warn"><p>⚠️ <strong>Attention aux fausses applications :</strong> Des copies de jeux populaires ou d'applications connues peuvent contenir des malwares. Vérifiez le nom exact de l'éditeur, le nombre de téléchargements et les avis avant d'installer.</p></div>
      
      <h2>Autres bonnes pratiques</h2>
      <ul>
        <li>Activez la fonction "Localiser mon téléphone" pour pouvoir le retrouver ou effacer ses données à distance en cas de vol</li>
        <li>Sauvegardez régulièrement vos données dans le cloud ou sur un ordinateur</li>
        <li>Désactivez le Bluetooth et le NFC lorsque vous ne les utilisez pas</li>
        <li>Utilisez un antivirus mobile sur Android (moins nécessaire sur iOS)</li>
        <li>Méfiez-vous des QR codes scannés dans des lieux publics qui pourraient rediriger vers des sites malveillants</li>
      </ul>
    `
  },
  {
    id: 12,
    title: "Que faire en cas de piratage de compte",
    category: "pratiques",
    tag: "Réaction",
    tagClass: "badge-red",
    emoji: "🆘",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80",
    desc: "Votre compte a été piraté ? Suivez ce guide pas à pas pour reprendre le contrôle rapidement.",
    content: `
      <h2>Vous avez été piraté — Restez calme et agissez vite</h2>
      <p>Découvrir que l'un de vos comptes a été compromis est stressant, mais chaque minute compte. Plus vite vous agissez, plus vous limiterez les dégâts. Voici le protocole à suivre étape par étape.</p>
      
      <h2>Les signes d'un compte piraté</h2>
      <ul>
        <li>Vous recevez des notifications de connexion depuis un appareil ou lieu inconnu</li>
        <li>Vous ne pouvez plus vous connecter avec votre mot de passe habituel</li>
        <li>Des amis/contacts vous signalent avoir reçu des messages étranges de votre part</li>
        <li>Vous constatez des transactions ou publications que vous n'avez pas effectuées</li>
        <li>Votre adresse email ou numéro de téléphone lié au compte a été modifié</li>
      </ul>
      
      <h2>Plan d'action immédiat</h2>
      
      <h3>Étape 1 : Changez votre mot de passe immédiatement</h3>
      <p>Si vous pouvez encore vous connecter, changez votre mot de passe en priorité absolue. Choisissez un mot de passe long et unique que vous n'utilisez nulle part ailleurs.</p>
      
      <h3>Étape 2 : Activez le 2FA</h3>
      <p>Si vous ne l'aviez pas déjà, activez immédiatement l'authentification à deux facteurs pour rendre la reconnexion du pirate impossible même s'il a votre mot de passe.</p>
      
      <h3>Étape 3 : Déconnectez toutes les sessions actives</h3>
      <p>La plupart des services (Google, Facebook, etc.) proposent une option pour "se déconnecter de tous les appareils". Utilisez-la immédiatement pour expulser le pirate.</p>
      
      <h3>Étape 4 : Vérifiez vos autres comptes</h3>
      <p>Si vous utilisiez le même mot de passe ailleurs (c'est pour cela qu'il ne faut pas le faire), changez-le immédiatement sur tous ces services. Le pirate va certainement tester votre mot de passe compromis sur d'autres plateformes.</p>
      
      <h3>Étape 5 : Vérifiez les dommages causés</h3>
      <p>Vérifiez l'historique de vos activités, de vos messages envoyés, de vos publications et de vos transactions. Signalez aux plateformes les contenus publiés sans votre consentement.</p>
      
      <div class="co-tip"><p>💡 <strong>Outil utile :</strong> Consultez <strong>haveibeenpwned.com</strong> pour vérifier si votre adresse email apparaît dans des bases de données de comptes piratés connues. Si c'est le cas, changez votre mot de passe sur tous les services concernés.</p></div>
      
      <h3>Étape 6 : Signalez l'incident</h3>
      <p>Signalez le piratage à la plateforme concernée. Si des données financières ont été compromises, contactez votre banque. Si vous pensez être victime d'une usurpation d'identité, contactez les autorités compétentes.</p>
    `
  },
  {
    id: 13,
    title: "Naviguer en sécurité sur Internet",
    category: "pratiques",
    tag: "Bonnes pratiques",
    tagClass: "badge-amber",
    emoji: "🧭",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1480694313141-fce5e697ee25?w=600&q=80",
    desc: "Les réflexes essentiels pour une navigation quotidienne sécurisée, sans compromis sur le confort.",
    content: `
      <h2>Développer les bons réflexes de navigation</h2>
      <p>La cybersécurité n'est pas une technologie, c'est avant tout un état d'esprit et des habitudes. En adoptant quelques réflexes simples, vous pouvez réduire considérablement votre surface d'exposition aux risques lors de votre navigation quotidienne.</p>
      
      <h2>Configurer un navigateur sécurisé</h2>
      
      <h3>Choisissez le bon navigateur</h3>
      <p><strong>Firefox</strong> et <strong>Brave</strong> sont généralement recommandés pour la vie privée. Chrome et Edge fonctionnent bien sur le plan de la sécurité, mais collectent davantage de données pour leurs entreprises respectives.</p>
      
      <h3>Installez les bonnes extensions</h3>
      <ul>
        <li><strong>uBlock Origin :</strong> bloqueur de publicités et de traceurs, améliore aussi les performances</li>
        <li><strong>HTTPS Everywhere :</strong> force la connexion sécurisée sur les sites qui le supportent (intégré dans Firefox)</li>
        <li><strong>Privacy Badger :</strong> bloque les traceurs invisibles</li>
      </ul>
      
      <h2>Bonnes habitudes de navigation</h2>
      
      <h3>Vérifiez les URLs avant de cliquer</h3>
      <p>Passez votre souris sur un lien avant de cliquer pour voir sa destination réelle dans la barre de statut du navigateur. Un lien vers "amazon.com" peut en réalité mener vers "amazon.compte-securite.com", un site frauduleux.</p>
      
      <h3>Méfiez-vous des publicités</h3>
      <p>Les publicités en ligne peuvent être utilisées pour distribuer des malwares (malvertising). Évitez de cliquer sur des publicités, même pour des services que vous utilisez. Allez directement sur le site en tapant son URL.</p>
      
      <h3>Gérez vos cookies intelligemment</h3>
      <p>Acceptez uniquement les cookies nécessaires. Les cookies de suivi et marketing vous espionnent d'un site à l'autre pour construire un profil publicitaire détaillé de vous.</p>
      
      <div class="co-tip"><p>💡 <strong>Mode navigation privée :</strong> Utile pour éviter la conservation de l'historique localement et pour vous connecter à plusieurs comptes simultanément. Mais il ne vous rend pas anonyme sur internet — votre FAI et les sites visités voient toujours votre activité.</p></div>
      
      <h3>Maintenez tout à jour</h3>
      <p>Votre navigateur, vos extensions et votre système d'exploitation doivent être constamment mis à jour. Les mises à jour de sécurité comblent des vulnérabilités activement exploitées par des hackers. Activez les mises à jour automatiques.</p>
      
      <h2>Reconnaître les sites dangereux</h2>
      <ul>
        <li>Sites qui vous demandent d'installer un logiciel ou de désactiver votre antivirus pour accéder au contenu</li>
        <li>Popups agressives annonçant que votre ordinateur est infecté</li>
        <li>Sites avec des URLs étranges ou remplies de chiffres</li>
        <li>Sites qui demandent des permissions excessives (accès à la caméra pour un site de news)</li>
      </ul>
    `
  },
  {
    id: 14,
    title: "Comment les hackers volent des données",
    category: "donnees",
    tag: "Techniques",
    tagClass: "badge-violet",
    emoji: "🕵️‍♂️",
    readTime: "8 min",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&q=80",
    desc: "Comprendre les techniques des hackers pour mieux s'en protéger — sans jargon technique.",
    content: `
      <h2>Comprendre pour mieux se défendre</h2>
      <p>Connaître les méthodes employées par les cybercriminels est essentiel pour s'en protéger efficacement. Ce cours vulgarise les principales techniques de vol de données, sans rentrer dans des détails techniques inutiles.</p>
      
      <h2>Les techniques les plus courantes</h2>
      
      <h3>1. L'exploitation des violations de données</h3>
      <p>Des bases de données de grandes entreprises (réseaux sociaux, services en ligne) sont régulièrement piratées et les informations des utilisateurs (emails, mots de passe) se retrouvent en vente sur le dark web. Les hackers achètent ces listes et les testent sur des milliers de services en quelques secondes.</p>
      
      <h3>2. Le keylogging</h3>
      <p>Un logiciel malveillant installé à votre insu enregistre chaque touche que vous tapez sur votre clavier. Vos mots de passe, messages et informations bancaires sont transmis au hacker en temps réel. C'est pourquoi il ne faut jamais installer de logiciels depuis des sources inconnues.</p>
      
      <h3>3. L'ingénierie sociale</h3>
      <p>Plutôt que d'attaquer les systèmes, les hackers attaquent les humains. Ils se font passer pour un collègue, un supérieur, un technicien ou un service client pour vous amener à divulguer des informations ou à effectuer des actions compromettantes. Cette technique exploite la confiance, l'autorité et l'urgence.</p>
      
      <h3>4. L'exploitation des vulnérabilités logicielles</h3>
      <p>Les logiciels non mis à jour contiennent des failles de sécurité connues que les hackers exploitent. Mettre à jour régulièrement son système et ses applications est la défense la plus simple contre ce type d'attaque.</p>
      
      <h3>5. L'attaque par force brute</h3>
      <p>Des logiciels automatisés testent des millions de combinaisons de mots de passe par seconde. Un mot de passe de 6 caractères peut être cracké en minutes. Un mot de passe de 12+ caractères avec des symboles peut prendre des millénaires à craquer.</p>
      
      <div class="co-warn"><p>⚠️ <strong>Le credential stuffing :</strong> Avec des listes de mots de passe volés lors de violations de données, les hackers testent automatiquement vos identifiants sur des dizaines de services. Si vous réutilisez vos mots de passe, un seul compte compromis expose tous les autres.</p></div>
      
      <h2>Les signaux qui indiquent une compromission</h2>
      <ul>
        <li>Activités inhabituelles sur vos comptes en ligne</li>
        <li>Votre ordinateur ralentit, chauffe anormalement ou a un comportement étrange</li>
        <li>Vos contacts reçoivent des messages que vous n'avez pas envoyés</li>
        <li>Des logiciels ou extensions apparaissent sans que vous les ayez installés</li>
        <li>Votre antivirus est désactivé sans votre intervention</li>
      </ul>
    `
  },
  {
    id: 15,
    title: "Protection de la vie privée en ligne",
    category: "donnees",
    tag: "Vie privée",
    tagClass: "badge-violet",
    emoji: "🕶️",
    readTime: "7 min",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&q=80",
    desc: "Reprenez le contrôle de votre vie privée numérique face à la surveillance commerciale et gouvernementale.",
    content: `
      <h2>La vie privée à l'ère numérique</h2>
      <p>Chaque fois que vous utilisez internet, vous laissez des traces : sites visités, temps passé sur chaque page, produits regardés, messages envoyés. Ces données sont collectées, analysées et monétisées par des entreprises qui construisent un profil de plus en plus détaillé de vous.</p>
      
      <h2>Qui collecte vos données et pourquoi</h2>
      
      <h3>Les géants du numérique</h3>
      <p>Google, Meta (Facebook/Instagram), et d'autres plateformes financent leurs services gratuits grâce à la publicité ciblée. Pour cela, ils collectent un maximum d'informations sur vos comportements, préférences et relations sociales. Ces données permettent de vous montrer des publicités ultra-personnalisées.</p>
      
      <h3>Les courtiers en données</h3>
      <p>Des entreprises spécialisées achètent et revendent des profils d'utilisateurs construits à partir de multiples sources. Ces profils peuvent contenir votre adresse, revenus estimés, habitudes d'achat, centres d'intérêt et bien plus.</p>
      
      <div class="co-tip"><p>💡 <strong>Testez votre exposition :</strong> Cherchez votre nom, email et numéro de téléphone sur Google. Vous serez probablement surpris par la quantité d'informations publiquement disponibles vous concernant.</p></div>
      
      <h2>Comment reprendre le contrôle</h2>
      
      <h3>Minimisez vos traces en ligne</h3>
      <ul>
        <li>Utilisez un moteur de recherche respectueux de la vie privée comme <strong>DuckDuckGo</strong> ou <strong>Brave Search</strong></li>
        <li>Utilisez un VPN pour masquer votre adresse IP et chiffrer votre trafic</li>
        <li>Supprimez les cookies et l'historique de navigation régulièrement</li>
        <li>Désactivez les traceurs publicitaires dans les paramètres de vos appareils</li>
      </ul>
      
      <h3>Gérez vos comptes</h3>
      <ul>
        <li>Supprimez les comptes que vous n'utilisez plus</li>
        <li>Ne connectez pas vos applications tierces avec "Se connecter avec Google/Facebook"</li>
        <li>Utilisez une adresse email jetable pour les inscriptions non essentielles</li>
        <li>Exercez votre droit à la suppression de données auprès des entreprises</li>
      </ul>
      
      <h3>Protégez vos communications</h3>
      <p>Utilisez des messageries chiffrées de bout en bout comme <strong>Signal</strong> pour vos communications sensibles. Contrairement à WhatsApp ou les SMS classiques, Signal ne peut pas lire le contenu de vos messages, même s'il y était contraint légalement.</p>
    `
  },
  {
    id: 16,
    title: "Fake news et désinformation sur Internet",
    category: "pratiques",
    tag: "Information",
    tagClass: "badge-amber",
    emoji: "📰",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&q=80",
    desc: "Développez votre sens critique pour identifier et ne pas propager la désinformation en ligne.",
    content: `
      <h2>La désinformation, une cybermenace à part entière</h2>
      <p>La désinformation — propagation délibérée d'informations fausses — est devenue l'une des menaces les plus sérieuses pour nos sociétés. Elle peut influencer des élections, nuire à des individus, propager des comportements dangereux et éroder la confiance dans les institutions.</p>
      
      <h2>Pourquoi les fake news se propagent si vite</h2>
      <p>Des études ont montré que les fausses informations se propagent 6 fois plus vite que les vraies sur les réseaux sociaux. Cela s'explique par plusieurs facteurs : elles sont souvent plus dramatiques et émotionnellement impactantes, elles confirment nos croyances préexistantes (biais de confirmation), et les algorithmes des réseaux sociaux favorisent le contenu qui génère des réactions.</p>
      
      <div class="co-warn"><p>⚠️ <strong>Le deepfake :</strong> Les technologies d'intelligence artificielle permettent désormais de créer de fausses vidéos très réalistes de personnalités disant ou faisant des choses qu'elles n'ont jamais faites. Ce phénomène rend la vérification de l'information encore plus complexe.</p></div>
      
      <h2>Comment identifier une fake news</h2>
      
      <h3>La méthode SIFT</h3>
      <ul>
        <li><strong>S — Stop :</strong> Avant de partager, prenez le temps de réfléchir. L'information provoque-t-elle une réaction émotionnelle forte ? C'est un premier signal d'alerte.</li>
        <li><strong>I — Investigate the source :</strong> Qui est derrière cette information ? Quel est leur biais ? Le site est-il connu et fiable ?</li>
        <li><strong>F — Find better coverage :</strong> Est-ce que d'autres sources fiables rapportent la même chose ? Si non, soyez sceptique.</li>
        <li><strong>T — Trace claims :</strong> Retrouvez la source originale de l'information. Souvent, les fake news déforment ou sortent de contexte de vraies informations.</li>
      </ul>
      
      <h3>Outils de vérification</h3>
      <ul>
        <li><strong>Fact-checkers :</strong> AFP Factuel, Libération CheckNews, Le Monde Les Décodeurs</li>
        <li><strong>Vérification d'images :</strong> Google Images en recherche inversée, TinEye — pour voir si une image a été utilisée dans un autre contexte</li>
        <li><strong>Vérification de vidéos :</strong> InVID/WeVerify — pour analyser l'authenticité et la provenance des vidéos</li>
      </ul>
      
      <div class="co-tip"><p>💡 <strong>Votre responsabilité :</strong> Avant de partager une information, posez-vous la question : "Est-ce que je partage parce que c'est vrai, ou parce que ça me fait plaisir de le croire ?" Partager une fake news, même involontairement, contribue à sa propagation.</p></div>
    `
  },
  {
    id: 17,
    title: "Sécurité des paiements mobiles",
    category: "bancaire",
    tag: "Paiements mobiles",
    tagClass: "badge-green",
    emoji: "💳",
    readTime: "6 min",
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80",
    desc: "D17, cartes bancaires, Apple Pay, Google Pay — sécurisez tous vos paiements mobiles.",
    content: `
      <h2>La révolution des paiements mobiles</h2>
      <p>Les paiements mobiles ont transformé notre façon de gérer l'argent. En Tunisie, des solutions comme D17, les applications bancaires mobiles et les paiements sans contact ont rendu les transactions plus pratiques que jamais. Mais cette commodité s'accompagne de risques spécifiques qu'il est important de comprendre.</p>
      
      <h2>Les risques des paiements mobiles</h2>
      
      <h3>Les appareils perdus ou volés</h3>
      <p>Si votre téléphone n'est pas sécurisé par un code fort, un voleur peut potentiellement accéder à vos applications de paiement. Apple Pay et Google Pay nécessitent une authentification biométrique ou un code pour chaque transaction, ce qui limite ce risque.</p>
      
      <h3>Les applications de paiement frauduleuses</h3>
      <p>Des copies frauduleuses d'applications de paiement populaires circulent. Téléchargez toujours vos applications depuis les stores officiels et vérifiez l'éditeur de l'application.</p>
      
      <h3>Les arnaques aux virements instantanés</h3>
      <p>Contrairement aux cartes bancaires, les virements instantanés via des applications comme D17 sont souvent irrécupérables une fois effectués. Les escrocs exploitent cette caractéristique pour pousser les victimes à transférer de l'argent rapidement sous prétexte d'urgence.</p>
      
      <h2>Utiliser D17 en toute sécurité</h2>
      <ul>
        <li>Activez le code PIN ou la biométrie pour chaque transaction</li>
        <li>Vérifiez soigneusement l'identifiant du destinataire avant chaque virement</li>
        <li>Ne partagez jamais votre code QR personnel D17 avec quiconque</li>
        <li>Activez les notifications pour chaque transaction</li>
        <li>Méfiez-vous des demandes de paiement urgentes, même de personnes connues (leur compte peut être piraté)</li>
      </ul>
      
      <h2>Bonnes pratiques pour les paiements en ligne par carte</h2>
      <ul>
        <li>Préférez les cartes virtuelles à usage unique pour les achats en ligne</li>
        <li>Vérifiez vos relevés de compte régulièrement pour détecter toute transaction non autorisée</li>
        <li>Paramétrez des plafonds de paiement adaptés à votre usage</li>
        <li>Activez la notification de paiement en temps réel</li>
      </ul>
      
      <div class="co-danger"><p>🚨 <strong>Ne jamais faire :</strong> Partager votre code OTP (code reçu par SMS pour valider un paiement) avec qui que ce soit, même une personne se présentant comme un employé de banque. Ce code est personnel et secret.</p></div>
    `
  },
];

/* ══════════════════════════════════════════════════════════════════════
   COMPOSANT ARTICLE
══════════════════════════════════════════════════════════════════════ */
function ArticleView({ cours, onBack }) {
  return (
    <div className="fade-in">
      <button className="co-back" onClick={onBack}>
        ← Retour aux cours
      </button>
      <div className="co-article">
        <img
          src={cours.image}
          alt={cours.title}
          className="co-article-hero"
          onError={e => { e.target.style.display = 'none'; }}
        />
        <h1>{cours.emoji} {cours.title}</h1>
        <div className="co-article-meta">
          <span className={`co-card-tag ${cours.tagClass}`}>{cours.tag}</span>
          <span className="co-card-meta">📖 {cours.readTime} de lecture</span>
          <span className="co-card-meta">🎓 Cours de sensibilisation</span>
        </div>
        <div dangerouslySetInnerHTML={{ __html: cours.content
          .replace(/<h2>/g, '<h2 class="co-h2">')
          .replace(/<h3>/g, '<h3 class="co-h3">')
          .replace(/class="co-tip"/g, 'class="co-tip"')
          .replace(/class="co-warn"/g, 'class="co-warn"')
          .replace(/class="co-danger"/g, 'class="co-danger"')
        }} />
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   COMPOSANT PRINCIPAL
══════════════════════════════════════════════════════════════════════ */
export default function DashboardCoursOptionnel() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedCours, setSelectedCours] = useState(null);
  const [readCours, setReadCours] = useState(new Set());

  const filtered = COURS.filter(c => {
    const matchCat = activeCategory === 'all' || c.category === activeCategory;
    const matchSearch = search === '' ||
      c.title.toLowerCase().includes(search.toLowerCase()) ||
      c.desc.toLowerCase().includes(search.toLowerCase()) ||
      c.tag.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleOpenCours = (c) => {
    setSelectedCours(c);
    setReadCours(prev => new Set([...prev, c.id]));
    window.scrollTo(0, 0);
  };

  return (
    <>
      <style>{S}</style>
      <div className="co-app">

        {/* ── SIDEBAR ── */}
        <nav className="co-sidebar">
          <div className="co-logo">
            <div className="co-logo-mark">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)', letterSpacing: '-.01em' }}>SafeCyber</div>
              <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 1 }}>Cours optionnels</div>
            </div>
          </div>

          <div className="co-nav">
            <div className="co-section-label">Navigation</div>
            <div
              className="co-nav-item active"
              onClick={() => { setSelectedCours(null); setActiveCategory('all'); setSearch(''); }}
            >
              📚 Tous les cours
            </div>

            <div className="co-section-label">Catégories</div>
            {CATEGORIES.filter(c => c.id !== 'all').map(cat => (
              <div
                key={cat.id}
                className={`co-nav-item ${activeCategory === cat.id && !selectedCours ? 'active' : ''}`}
                onClick={() => { setActiveCategory(cat.id); setSelectedCours(null); }}
              >
                {cat.label}
              </div>
            ))}

            <div className="co-section-label">Progression</div>
            <div className="co-nav-item" style={{ cursor: 'default' }}>
              <span style={{ color: 'var(--green)', fontWeight: 700 }}>{readCours.size}</span>
              <span style={{ color: 'var(--text3)', fontSize: 11 }}>/ {COURS.length} cours lus</span>
            </div>
          </div>

          <div style={{ borderTop: '1px solid var(--border)', padding: '10px 8px' }}>
            <button
              className="co-nav-item"
              style={{ width: '100%', color: 'var(--text2)' }}
              onClick={() => navigate(-1)}
            >
              ← Retour au tableau de bord
            </button>
          </div>
        </nav>

        {/* ── MAIN ── */}
        <div className="co-main">
          {/* Topbar */}
          <div className="co-topbar">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>
                {selectedCours ? selectedCours.title : 'Cours de cybersécurité'}
              </span>
              {selectedCours && (
                <span className={`co-card-tag ${selectedCours.tagClass}`} style={{ fontSize: 10 }}>
                  {selectedCours.tag}
                </span>
              )}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="mono" style={{ fontSize: 11, color: 'var(--text3)' }}>
                {readCours.size}/{COURS.length} lus
              </span>
              <div style={{ width: 80, height: 3, borderRadius: 99, background: 'rgba(255,255,255,.06)' }}>
                <div style={{ height: '100%', borderRadius: 99, background: 'linear-gradient(90deg,var(--accent),var(--accent2))', width: `${(readCours.size / COURS.length) * 100}%`, transition: 'width .5s' }} />
              </div>
            </div>
          </div>

          {/* Page content */}
          <div className="co-page">
            {selectedCours ? (
              <ArticleView cours={selectedCours} onBack={() => setSelectedCours(null)} />
            ) : (
              <div className="fade-in">
                {/* Hero */}
                <div className="co-hero">
                  <div className="co-hero-icon">🛡️</div>
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--accent)', fontWeight: 600, letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }}>Sensibilisation à la cybersécurité</div>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--text)', marginBottom: 4 }}>
                      Cours optionnels <span className="serif" style={{ fontStyle: 'italic', color: 'var(--accent2)' }}>& Articles éducatifs</span>
                    </div>
                    <div style={{ fontSize: 12.5, color: 'var(--text3)', marginBottom: 10 }}>
                      Enrichissez vos connaissances en cybersécurité avec nos articles de sensibilisation
                    </div>
                    <div className="co-hero-stats">
                      <div className="co-hero-stat"><span>{COURS.length}</span><span>Articles</span></div>
                      <div className="co-hero-stat"><span>{readCours.size}</span><span>Lus</span></div>
                      <div className="co-hero-stat"><span>{CATEGORIES.length - 1}</span><span>Thèmes</span></div>
                    </div>
                  </div>
                </div>

                {/* Search */}
                <div className="co-search">
                  <svg className="co-search-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="text"
                    placeholder="Rechercher un cours..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>

                {/* Filters */}
                <div className="co-filters">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      className={`co-filter ${activeCategory === cat.id ? 'on' : ''}`}
                      onClick={() => setActiveCategory(cat.id)}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>

                {/* Count */}
                <div style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>
                  {filtered.length} cours disponible{filtered.length > 1 ? 's' : ''}
                  {search && <span> pour "<strong style={{ color: 'var(--text2)' }}>{search}</strong>"</span>}
                </div>

                {/* Grid */}
                {filtered.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                    <div style={{ fontSize: 40, marginBottom: 12 }}>🔍</div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text)', marginBottom: 6 }}>Aucun cours trouvé</div>
                    <div style={{ fontSize: 13, color: 'var(--text3)' }}>Essayez une autre recherche ou catégorie</div>
                  </div>
                ) : (
                  <div className="co-grid">
                    {filtered.map(cours => (
                      <div
                        key={cours.id}
                        className="co-card"
                        onClick={() => handleOpenCours(cours)}
                      >
                        {readCours.has(cours.id) && (
                          <div style={{
                            position: 'absolute', top: 10, right: 10,
                            background: 'rgba(52,211,153,0.9)', color: '#060810',
                            padding: '2px 8px', borderRadius: 99,
                            fontSize: 9, fontWeight: 700, letterSpacing: '.04em', zIndex: 2
                          }}>✓ LU</div>
                        )}
                        <img
                          src={cours.image}
                          alt={cours.title}
                          className="co-card-img"
                          onError={e => {
                            e.target.style.display = 'none';
                            e.target.parentElement.style.background = 'var(--surface2)';
                          }}
                        />
                        <div className="co-card-body">
                          <span className={`co-card-tag ${cours.tagClass}`}>{cours.tag}</span>
                          <div className="co-card-title">{cours.emoji} {cours.title}</div>
                          <div className="co-card-desc">{cours.desc}</div>
                        </div>
                        <div className="co-card-footer">
                          <span className="co-card-meta">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                            {cours.readTime}
                          </span>
                          <span className="co-read-btn">
                            Lire l'article
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
}
