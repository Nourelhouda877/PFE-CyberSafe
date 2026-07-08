// src/pages/ProfessionalQuiz.jsx
// CORRIGÉ : enregistre score + réponses en BDD MySQL

import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { getLevelRoute, detectLevel } from '../utils/levelRoute';
import { getUserFromToken, getIdFromToken } from '../utils/token';
import { saveScore, saveAnswers, updateUserLevel } from '../services/QuizService';
import { useQuizGuard } from '../hooks/useQuizGuard';
import QuizBlockedOverlay from '../components/QuizBlockedOverlay';

const QUIZ_DURATION = 180;

const Shield = ({ style }) => (
  <svg style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);
const ChevronRight = ({ style }) => (
  <svg style={style} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
  </svg>
);

const questions = [
  { id:1, question:"Que signifie HTTPS ?", options:["HyperText Transfer Protocol Secure","High Transfer Text Protocol System","HyperText Transmission Protocol Standard","Hybrid Transfer Protocol Service"], correct:0 },
  { id:2, question:"Un firewall sert à :", options:["Accélérer la connexion internet","Filtrer le trafic réseau entrant et sortant","Chiffrer les données sur le disque dur","Gérer les mots de passe"], correct:1 },
  { id:3, question:"Le phishing est :", options:["Un type de virus informatique","Une technique pour accélérer le réseau","Une tentative de vol d'informations par tromperie","Un algorithme de chiffrement"], correct:2 },
  { id:4, question:"Différence entre authentification et autorisation ?", options:["Ce sont des synonymes","L'authentification vérifie l'identité, l'autorisation vérifie les droits","L'autorisation vérifie l'identité, l'authentification vérifie les droits","Aucune différence technique"], correct:1 },
  { id:5, question:"Quel est le rôle d'un JWT ?", options:["Chiffrer les bases de données","Transmettre des informations de manière sécurisée entre parties","Bloquer les attaques DDoS","Gérer les sessions serveur"], correct:1 },
  { id:6, question:"Une attaque XSS permet :", options:["D'intercepter le trafic réseau","D'injecter des scripts malveillants dans une page web","De forcer un mot de passe par brute force","D'accéder physiquement à un serveur"], correct:1 },
  { id:7, question:"Que signifie OWASP ?", options:["Open Web Application Security Project","Online Worldwide API Security Protocol","Open Wireless Access Security Platform","Organized Web Attack Security Prevention"], correct:0 },
  { id:8, question:"Différence entre chiffrement symétrique et asymétrique ?", options:["Le symétrique est plus lent","L'asymétrique utilise la même clé pour chiffrer et déchiffrer","Le symétrique utilise une clé unique, l'asymétrique utilise une paire de clés","Aucune différence pratique"], correct:2 },
  { id:9, question:"Comment sécuriser une API REST ?", options:["Désactiver les logs","Utiliser HTTP au lieu de HTTPS","Authentification, validation des entrées, rate limiting, HTTPS","Supprimer la documentation"], correct:2 },
  { id:10, question:"Qu'est-ce qu'une attaque Man-in-the-Middle (MitM) ?", options:["Un virus qui se réplique automatiquement","Un attaquant qui intercepte la communication entre deux parties","Une attaque qui surcharge un serveur","Un logiciel espion sur mobile"], correct:1 },
  { id:11, question:"Quel protocole est utilisé pour sécuriser les emails ?", options:["FTP","SSH","S/MIME ou PGP","Telnet"], correct:2 },
  { id:12, question:"Qu'est-ce que le principe du moindre privilège ?", options:["Donner tous les droits à tous les utilisateurs","Accorder uniquement les permissions nécessaires à une tâche","Bloquer tous les accès par défaut","Chiffrer toutes les données"], correct:1 },
  { id:13, question:"Qu'est-ce qu'une injection SQL ?", options:["Un type de ransomware","L'insertion de code malveillant dans une requête SQL","Un protocole réseau sécurisé","Une méthode de compression de données"], correct:1 },
  { id:14, question:"Que signifie 2FA (Two-Factor Authentication) ?", options:["Utiliser deux mots de passe différents","Vérification d'identité avec deux facteurs distincts","Double chiffrement des données","Deux pare-feux en parallèle"], correct:1 },
  { id:15, question:"Qu'est-ce qu'un ransomware ?", options:["Un logiciel de sauvegarde automatique","Un malware qui chiffre vos données et demande une rançon","Un outil de surveillance réseau","Un protocole d'authentification"], correct:1 },
];

function formatTime(s) {
  return `${Math.floor(s/60).toString().padStart(2,"0")}:${(s%60).toString().padStart(2,"0")}`;
}

const G = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
button{cursor:pointer;border:none;outline:none;font-family:'Outfit',sans-serif;}
.orb{font-family:'Orbitron',sans-serif;}
.gt{background:linear-gradient(135deg,#3b82f6,#8b5cf6,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;}
.glass{background:rgba(255,255,255,0.05);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.1);}
.grid-bg{background-image:linear-gradient(rgba(59,130,246,0.07) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.07) 1px,transparent 1px);background-size:50px 50px;}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:translateY(0)}}
@keyframes pop{0%{transform:scale(0.7);opacity:0}70%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
@keyframes scan{0%{transform:translateY(-100%)}100%{transform:translateY(100vh)}}
@keyframes shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.fl{animation:float 6s ease-in-out infinite;}
.fu{animation:fadeUp .5s ease forwards;}
.pp{animation:pop .6s ease forwards;}
.sk{animation:shake .4s ease;}
.opt{background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.1);border-radius:14px;padding:13px 16px;color:#cbd5e1;font-family:'Outfit',sans-serif;font-size:14px;font-weight:500;text-align:left;width:100%;display:flex;align-items:center;gap:12px;transition:all .2s;}
.opt:hover:not(:disabled){background:rgba(59,130,246,0.1);border-color:rgba(59,130,246,0.4);transform:translateX(5px);color:#e2e8f0;}
.oc{background:rgba(34,211,238,0.12)!important;border-color:#22d3ee!important;color:#22d3ee!important;}
.ow{background:rgba(239,68,68,0.1)!important;border-color:#ef4444!important;color:#ef4444!important;}
.cbtn{background:linear-gradient(135deg,#3b82f6,#8b5cf6);color:white;font-family:'Outfit',sans-serif;font-weight:700;border-radius:50px;transition:all .2s;}
.cbtn:hover{transform:scale(1.04);box-shadow:0 0 30px rgba(59,130,246,.5);}
.gbtn{background:transparent;border:1px solid rgba(255,255,255,0.15);color:#94a3b8;font-family:'Outfit',sans-serif;font-weight:600;border-radius:50px;transition:all .2s;}
.gbtn:hover{border-color:rgba(255,255,255,0.3);color:#e2e8f0;}
`;

const pageBg = {
  minHeight:"100vh",
  background:"linear-gradient(135deg,#020817 0%,#0f172a 40%,#1e1b4b 100%)",
  display:"flex", alignItems:"center", justifyContent:"center",
  padding:20, position:"relative", overflow:"hidden",
  fontFamily:"'Outfit',sans-serif",
};

const Blobs = () => <>
  <div style={{position:"fixed",top:0,left:0,width:"100%",height:"2px",background:"linear-gradient(90deg,transparent,rgba(59,130,246,.7),transparent)",animation:"scan 5s linear infinite",pointerEvents:"none"}}/>
  <div className="fl" style={{position:"absolute",top:"8%",left:"4%",width:200,height:200,background:"rgba(59,130,246,0.07)",borderRadius:"50%",filter:"blur(60px)"}}/>
  <div className="fl" style={{position:"absolute",bottom:"8%",right:"4%",width:240,height:240,background:"rgba(139,92,246,0.07)",borderRadius:"50%",filter:"blur(60px)",animationDelay:"1s"}}/>
</>;

const LogoBadge = ({ small }) => (
  <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:small?8:12,marginBottom:small?0:28}}>
    <div style={{width:small?32:44,height:small?32:44,background:"linear-gradient(135deg,#3b82f6,#22d3ee)",borderRadius:small?10:14,display:"flex",alignItems:"center",justifyContent:"center"}}>
      <Shield style={{width:small?18:24,height:small?18:24,color:"white"}}/>
    </div>
    <span className="orb gt" style={{fontSize:small?13:20,fontWeight:900}}>SafeCyber Academy</span>
  </div>
);

export default function QuizWithTimer() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState("start");
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_DURATION);
  const [redirectCountdown, setRedirectCountdown] = useState(3);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved]   = useState(false);
  const intervalRef = useRef(null);

  // ── Anti-triche ──────────────────────────────────────────────
  const [blocked, setBlocked] = useState(false);
  const [blockReason, setBlockReason] = useState(null);

  // Actif uniquement pendant la phase quiz et si non bloqué
  useQuizGuard(
    phase === 'quiz' && !blocked,
    (reason) => {
      setBlockReason(reason);
      setBlocked(true);
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
  );

  // Bloquer l'overlay avant tout autre rendu si bloqué
  if (blocked) return <QuizBlockedOverlay reason={blockReason} />;

  const endQuiz = useCallback(() => { clearInterval(intervalRef.current); setPhase("result"); }, []);
  const nextQuestion = useCallback(() => {
    if (current < questions.length - 1) { setCurrent(c => c+1); setSelected(null); }
    else endQuiz();
  }, [current, endQuiz]);

  useEffect(() => {
    if (phase !== "quiz") return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) { clearInterval(intervalRef.current); nextQuestion(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase, nextQuestion]);

  const handleAnswer = (idx) => {
    if (selected !== null) return;
    setSelected(idx);
    setAnswers(p => ({...p, [current]: idx}));
    setTimeout(() => nextQuestion(), 800);
  };

  const score = questions.reduce((a,q,i) => a + (answers[i] === q.correct ? 1 : 0), 0);
  const pct = Math.round((score / questions.length) * 100);
  const timeUsed = QUIZ_DURATION - timeLeft;
  const danger = timeLeft <= 20;
  const warning = timeLeft <= 45 && timeLeft > 20;

  const niveau = detectLevel(score, questions.length);

  let level = {};
  if (niveau === 'debutant') {
    level = { label: "Débutant 🌱", color: "#94a3b8", desc: "Vous débutez en cybersécurité. Continuez l'apprentissage." };
  } else if (niveau === 'intermediaire') {
    level = { label: "Intermédiaire ⚡", color: "#22d3ee", desc: "Bon niveau ! Continuez pour devenir expert." };
  } else {
    level = { label: "Expert 🔥", color: "#a78bfa", desc: "Excellent ! Vous avez un niveau avancé." };
  }

  const dashboardRoute = niveau === 'expert' ? '/DashboardProExpert'
                       : niveau === 'intermediaire' ? '/DashboardProIntermediare'
                       : '/DashboardProDebutant';

  // ── SAUVEGARDE EN BDD quand le quiz se termine ────────────────
  useEffect(() => {
    if (phase !== "result") return;

    // ✅ FIX: Move localStorage write out of render body to avoid setState-during-render warning
    localStorage.setItem('userLevel', niveau);

    const saveResultsToDB = async () => {
      const userId = getIdFromToken();
      if (!userId) {
        console.warn("Pas de userId dans le token, sauvegarde ignorée");
        return;
      }

      setSaving(true);

      // 1) Mise à jour du niveau en BDD
      const niveauEnum = niveau === 'expert' ? 'EXPERT'
                       : niveau === 'intermediaire' ? 'INTERMEDIAIRE'
                       : 'DEBUTANT';
      try {
        // ✅ positioning=true → bypass validation transition (quiz de positionnement)
        await updateUserLevel(niveauEnum, true);
      } catch (levelErr) {
        // ✅ FIX: Ne pas abandonner si le niveau échoue (ex: transition déjà faite)
        // On continue quand même pour sauvegarder score + réponses
        console.warn('⚠️ Niveau non mis à jour (peut-être déjà correct):', levelErr.message);
      }

      // 2) Enregistrement du score en BDD (table 'scores')
      await saveScore({
        userId,
        scoreValue: pct,
        datePassage: new Date().toISOString(),
        label: `Quiz Positionnement Professionnel`,
      });

      // 3) Enregistrement des réponses en BDD (table 'user_answers')
      // ✅ FIX: on inclut l'index comme référence (les questions pro sont hardcodées côté front)
      const answersToSave = questions.map((q, i) => ({
        selectedOption: answers[i] !== undefined ? q.options[answers[i]] : 'Non répondu',
        isCorrect:      answers[i] === q.correct,
        competenceType: 'cybersecurite-professionnel',
        // questionId non disponible (questions hardcodées), on passe sans pour ne pas bloquer
      }));
      await saveAnswers({ userId, answers: answersToSave });

      setSaving(false);
      setSaved(true);
      console.log('✅ Tout enregistré en BDD MySQL');
    };

    saveResultsToDB();
  }, [phase]);

  // Redirection automatique
  // ✅ FIX: navigate() must NOT be called inside a setState updater.
  // Move navigate() out of the updater into a separate effect.
  useEffect(() => {
    if (phase !== "result") return;
    const countdownInterval = setInterval(() => {
      setRedirectCountdown(prev => {
        if (prev <= 1) { clearInterval(countdownInterval); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(countdownInterval);
  }, [phase, dashboardRoute]);

  // Watch for countdown reaching 0, then navigate
  useEffect(() => {
    if (phase === "result" && redirectCountdown === 0) {
      navigate(dashboardRoute);
    }
  }, [redirectCountdown, phase, dashboardRoute, navigate]);

  const radius = 30, circ = 2 * Math.PI * radius;
  const dashOffset = circ * (1 - timeLeft / QUIZ_DURATION);

  // ── START ─────────────────────────────────────────────────────────────────
  if (phase === "start") return (
    <>
      <style>{G}</style>
      <div style={pageBg} className="grid-bg">
        <Blobs/>
        <div className="glass fu" style={{borderRadius:24,padding:"44px 40px",maxWidth:520,width:"100%",textAlign:"center"}}>
          <LogoBadge/>
          <div style={{fontSize:52,marginBottom:14}}>🛡️</div>
          <h1 className="orb" style={{color:"#f1f5f9",fontSize:25,fontWeight:900,marginBottom:10}}>
            Quiz <span className="gt">Cybersécurité</span>
          </h1>
          <p style={{color:"#64748b",fontSize:15,marginBottom:36}}>Teste tes connaissances en sécurité informatique</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:36}}>
            {[["📋","15 questions"],["⏱","3 minutes"],["🏆","Badge à gagner"]].map(([icon,label]) => (
              <div key={label} className="glass" style={{borderRadius:14,padding:"14px 10px",textAlign:"center"}}>
                <div style={{fontSize:24,marginBottom:6}}>{icon}</div>
                <div style={{color:"#94a3b8",fontSize:11,fontWeight:600}}>{label}</div>
              </div>
            ))}
          </div>
          <button className="cbtn" onClick={() => setPhase("quiz")} style={{padding:"15px 0",fontSize:16,width:"100%"}}>
            Commencer le Quiz →
          </button>
          <p style={{color:"#475569",fontSize:12,marginTop:14}}>Le chronomètre démarre dès que vous cliquez</p>
        </div>
      </div>
    </>
  );

  // ── QUIZ ──────────────────────────────────────────────────────────────────
  if (phase === "quiz") {
    const q = questions[current];
    const prog = (current / questions.length) * 100;
    return (
      <>
        <style>{G}</style>
        <div style={pageBg} className="grid-bg">
          <Blobs/>
          <div className="glass fu" style={{borderRadius:24,padding:"30px 34px",maxWidth:620,width:"100%"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:18}}>
              <LogoBadge small/>
              <div className={danger ? "sk" : ""} style={{position:"relative",width:76,height:76}}>
                <svg width="76" height="76" style={{transform:"rotate(-90deg)"}}>
                  <circle cx="38" cy="38" r={radius} fill="none" stroke="#1e293b" strokeWidth="5"/>
                  <circle cx="38" cy="38" r={radius} fill="none"
                    stroke={danger?"#ef4444":warning?"#f59e0b":"#22d3ee"}
                    strokeWidth="5" strokeDasharray={circ} strokeDashoffset={dashOffset}
                    strokeLinecap="round"
                    style={{transition:"stroke-dashoffset 1s linear,stroke 0.3s"}}
                  />
                </svg>
                <div className="orb" style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:danger?"#ef4444":warning?"#f59e0b":"#22d3ee"}}>
                  {formatTime(timeLeft)}
                </div>
              </div>
            </div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
              <div style={{flex:1,background:"#1e293b",borderRadius:4,height:5}}>
                <div style={{height:5,borderRadius:4,background:"linear-gradient(90deg,#3b82f6,#8b5cf6)",width:`${prog}%`,transition:"width 0.4s ease"}}/>
              </div>
              <span className="orb" style={{fontSize:11,color:"#64748b",whiteSpace:"nowrap",fontWeight:700}}>
                {current+1} / {questions.length}
              </span>
            </div>
            <h2 style={{color:"#f1f5f9",fontSize:18,fontWeight:700,lineHeight:1.55,marginBottom:20}}>{q.question}</h2>
            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {q.options.map((opt,idx) => {
                let cls = "opt";
                if (selected !== null) {
                  if (idx === q.correct) cls += " oc";
                  else if (idx === selected) cls += " ow";
                }
                return (
                  <button key={idx} className={cls} onClick={() => handleAnswer(idx)} disabled={selected !== null}>
                    <span className="orb" style={{
                      width:30,height:30,borderRadius:"50%",
                      border:`1.5px solid ${selected!==null&&idx===q.correct?"#22d3ee":selected===idx&&selected!==q.correct?"#ef4444":"rgba(255,255,255,0.15)"}`,
                      display:"flex",alignItems:"center",justifyContent:"center",
                      fontSize:11,fontWeight:700,flexShrink:0,
                      color:selected!==null&&idx===q.correct?"#22d3ee":selected===idx&&selected!==q.correct?"#ef4444":"#64748b",
                    }}>
                      {["A","B","C","D"][idx]}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
            {danger && (
              <div className="fu" style={{marginTop:16,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.35)",borderRadius:12,padding:"10px 16px",color:"#ef4444",fontSize:13,fontWeight:700,textAlign:"center"}}>
                ⚠️ Temps presque écoulé — passage automatique !
              </div>
            )}
          </div>
        </div>
      </>
    );
  }

  // ── RESULT ────────────────────────────────────────────────────────────────
  const levelRGB = level.color === "#22d3ee" ? "34,211,238" : level.color === "#a78bfa" ? "167,139,250" : "148,163,184";
  return (
    <>
      <style>{G}</style>
      <div style={{...pageBg,alignItems:"flex-start",paddingTop:40,paddingBottom:40}} className="grid-bg">
        <Blobs/>
        <div className="glass fu" style={{borderRadius:24,padding:"36px 40px",maxWidth:640,width:"100%",margin:"0 auto"}}>
          <LogoBadge/>

          {/* Indicateur sauvegarde BDD */}
          {saving && (
            <div style={{marginBottom:16,padding:"10px 16px",borderRadius:10,background:"rgba(59,130,246,0.1)",border:"1px solid rgba(59,130,246,0.3)",color:"#60a5fa",fontSize:13,textAlign:"center"}}>
              💾 Enregistrement en base de données MySQL...
            </div>
          )}
          {saved && !saving && (
            <div style={{marginBottom:16,padding:"10px 16px",borderRadius:10,background:"rgba(34,211,238,0.08)",border:"1px solid rgba(34,211,238,0.25)",color:"#22d3ee",fontSize:13,textAlign:"center"}}>
              ✅ Score et réponses enregistrés en BDD !
            </div>
          )}

          <div style={{textAlign:"center",marginBottom:26}}>
            <div className="pp" style={{fontSize:52,marginBottom:10}}>🎉</div>
            <h1 className="orb" style={{color:"#f1f5f9",fontSize:24,fontWeight:900,marginBottom:6}}>
              Quiz <span className="gt">Terminé !</span>
            </h1>
            <p style={{color:level.color,fontSize:15,fontWeight:600}}>{level.desc}</p>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:20}}>
            {[
              {label:"Score",value:`${score}/${questions.length}`,color:"#22d3ee",icon:"🎯"},
              {label:"Réussite",value:`${pct}%`,color:level.color,icon:"📊"},
              {label:"Temps utilisé",value:formatTime(timeUsed),color:"#a78bfa",icon:"⏱"},
            ].map(({label,value,color,icon}) => (
              <div key={label} className="glass" style={{borderRadius:16,padding:"16px 10px",textAlign:"center"}}>
                <div style={{fontSize:22,marginBottom:6}}>{icon}</div>
                <div className="orb" style={{color,fontSize:20,fontWeight:900}}>{value}</div>
                <div style={{color:"#475569",fontSize:11,marginTop:4,fontWeight:600}}>{label}</div>
              </div>
            ))}
          </div>

          <div style={{textAlign:"center",marginBottom:22,background:`rgba(${levelRGB},0.1)`,border:`1px solid rgba(${levelRGB},0.3)`,borderRadius:14,padding:"12px 20px"}}>
            <span className="orb" style={{color:level.color,fontSize:15,fontWeight:700}}>Votre Niveau : {level.label}</span>
          </div>

          <div style={{marginBottom:18,padding:"10px 14px",borderRadius:10,background:"rgba(255,255,255,0.03)",border:"1px solid rgba(255,255,255,0.08)",textAlign:"center"}}>
            <span style={{color:"#64748b",fontSize:12}}>Redirection vers votre dashboard dans </span>
            <span style={{color:"#22d3ee",fontWeight:700,fontSize:14}}>{redirectCountdown}s</span>
          </div>

          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <button
              className="cbtn"
              style={{flex:1,padding:"14px",fontSize:15,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}
              onClick={() => {
                const lvl = detectLevel(score, questions.length);
                localStorage.setItem("userLevel", lvl);
                navigate(dashboardRoute);
              }}
            >
              Continuer vers le Dashboard
              <ChevronRight style={{width:18,height:18}}/>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}


