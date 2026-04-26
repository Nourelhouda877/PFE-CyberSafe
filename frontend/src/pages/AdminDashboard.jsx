import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:8686";

function adminApi(path, opts = {}) {
  // Support both adminToken (from /auth/admin/login) and accessToken (from /auth/login with ADMIN role)
  const token = localStorage.getItem("adminToken") || localStorage.getItem("accessToken");
  return fetch(BASE + path, {
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    ...opts,
  }).then(r => { if (!r.ok) throw new Error(r.status); return r.json().catch(() => ({})); });
}

// ── ICONS ────────────────────────────────────────────────────────
const IC = {
  dash:    "⊞",
  users:   "👥",
  session: "📚",
  cours:   "📖",
  quiz:    "🎯",
  quest:   "❓",
  opt:     "☑️",
  logout:  "⏻",
  edit:    "✏️",
  del:     "🗑",
  add:     "＋",
  save:    "💾",
  cancel:  "✕",
  search:  "🔍",
  back:    "←",
};

// ── THEME ────────────────────────────────────────────────────────
const T = {
  bg:      "#0f172a",
  sidebar: "#1e293b",
  card:    "#1e293b",
  border:  "rgba(99,102,241,0.18)",
  text:    "#e2e8f0",
  text2:   "#94a3b8",
  accent:  "#6366f1",
  accent2: "#8b5cf6",
  danger:  "#ef4444",
  success: "#10b981",
  warn:    "#f59e0b",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${T.bg};color:${T.text};font-family:'Inter',sans-serif}
  ::-webkit-scrollbar{width:5px;height:5px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:rgba(99,102,241,0.3);border-radius:99px}
  input,select,textarea{font-family:'Inter',sans-serif}
  @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes spin{to{transform:rotate(360deg)}}
`;

const inp = (extra={}) => ({
  width:"100%", padding:"10px 14px", borderRadius:10,
  background:"rgba(15,23,42,0.7)", border:`1px solid ${T.border}`,
  color:T.text, fontSize:"0.875rem", outline:"none",
  transition:"border-color 0.2s", ...extra
});
const btn = (bg=T.accent, extra={}) => ({
  padding:"9px 18px", borderRadius:10, border:"none",
  background:bg, color:"#fff", fontSize:"0.82rem", fontWeight:700,
  cursor:"pointer", display:"inline-flex", alignItems:"center", gap:6,
  transition:"opacity 0.15s", ...extra
});

// ── MODAL ────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", backdropFilter:"blur(6px)", zIndex:999, display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}
      onClick={onClose}>
      <div onClick={e=>e.stopPropagation()} style={{ background:T.sidebar, border:`1px solid ${T.border}`, borderRadius:20, padding:28, width:"100%", maxWidth:520, maxHeight:"85vh", overflowY:"auto", animation:"fadeUp 0.25s ease" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
          <span style={{ fontSize:"1.05rem", fontWeight:800, color:T.text }}>{title}</span>
          <button onClick={onClose} style={{ background:"transparent", border:"none", color:T.text2, fontSize:"1.2rem", cursor:"pointer" }}>{IC.cancel}</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── STAT CARD ────────────────────────────────────────────────────
function StatCard({ icon, label, value, color="#6366f1" }) {
  return (
    <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, padding:"20px 22px", display:"flex", alignItems:"center", gap:16, animation:"fadeUp 0.35s ease" }}>
      <div style={{ width:48, height:48, borderRadius:14, background:`${color}22`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.4rem", flexShrink:0 }}>{icon}</div>
      <div>
        <div style={{ fontSize:"1.7rem", fontWeight:800, color:T.text, lineHeight:1 }}>{value ?? "—"}</div>
        <div style={{ fontSize:"0.75rem", color:T.text2, fontWeight:500, marginTop:3 }}>{label}</div>
      </div>
    </div>
  );
}

// ── DATA TABLE ───────────────────────────────────────────────────
function Table({ cols, rows, onEdit, onDelete }) {
  if (!rows.length) return (
    <div style={{ textAlign:"center", padding:"48px 0", color:T.text2, fontSize:"0.875rem" }}>
      Aucune donnée disponible
    </div>
  );
  return (
    <div style={{ overflowX:"auto" }}>
      <table style={{ width:"100%", borderCollapse:"collapse", fontSize:"0.82rem" }}>
        <thead>
          <tr>
            {cols.map(c => (
              <th key={c.key} style={{ padding:"10px 14px", textAlign:"left", color:T.text2, fontWeight:600, fontSize:"0.72rem", textTransform:"uppercase", letterSpacing:"0.07em", borderBottom:`1px solid ${T.border}`, whiteSpace:"nowrap" }}>
                {c.label}
              </th>
            ))}
            <th style={{ padding:"10px 14px", borderBottom:`1px solid ${T.border}` }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} style={{ borderBottom:`1px solid rgba(99,102,241,0.06)`, transition:"background 0.15s" }}
              onMouseEnter={e=>e.currentTarget.style.background="rgba(99,102,241,0.05)"}
              onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
              {cols.map(c => (
                <td key={c.key} style={{ padding:"12px 14px", color:c.mono ? "#a5f3fc" : T.text, fontFamily:c.mono?"JetBrains Mono, monospace":"inherit", maxWidth:220, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                  {c.render ? c.render(row[c.key], row) : String(row[c.key] ?? "—")}
                </td>
              ))}
              <td style={{ padding:"12px 14px", whiteSpace:"nowrap" }}>
                <button onClick={()=>onEdit(row)} style={{ ...btn("rgba(99,102,241,0.15)", { color:T.accent, padding:"6px 12px", marginRight:6 }) }}>{IC.edit}</button>
                <button onClick={()=>onDelete(row.id)} style={{ ...btn("rgba(239,68,68,0.12)", { color:T.danger, padding:"6px 12px" }) }}>{IC.del}</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: OVERVIEW DASHBOARD
// ─────────────────────────────────────────────────────────────────
function OverviewSection() {
  const [stats, setStats] = useState(null);
  useEffect(() => {
    adminApi("/api/admin/stats").then(data => {
  setStats({
    totalUsers:     data.totalUsers,
    enfants:        data.totalEnfants,
    professionnels: data.totalPros,
    totalSessions:  data.totalSessions,
    totalQuizzes:   data.totalQuizzes,
    totalScores:    data.totalQuizzes,
  });
}).catch(() => {});
  }, []);
  const cards = [
    { icon:"👥", label:"Utilisateurs", value:stats?.totalUsers, color:"#6366f1" },
    { icon:"👶", label:"Enfants", value:stats?.enfants, color:"#ec4899" },
    { icon:"💼", label:"Professionnels", value:stats?.professionnels, color:"#f59e0b" },
    { icon:"📚", label:"Sessions", value:stats?.totalSessions, color:"#10b981" },
    { icon:"📖", label:"Cours", value:stats?.totalCours, color:"#3b82f6" },
    { icon:"🎯", label:"Quiz", value:stats?.totalQuizzes, color:"#8b5cf6" },
    { icon:"❓", label:"Questions", value:stats?.totalQuestions, color:"#06b6d4" },
    { icon:"📊", label:"Scores", value:stats?.totalScores, color:"#f97316" },
  ];
  return (
    <div>
      <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text, marginBottom:20 }}>📊 Vue d'ensemble</h2>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:14 }}>
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: USERS
// ─────────────────────────────────────────────────────────────────
function UsersSection() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const load = useCallback(() => {
    adminApi("/api/admin/users").then(setRows).catch(()=>{});
  }, []);
  useEffect(load, [load]);

  const filtered = rows.filter(r =>
    [r.email, r.prenom, r.nom, r.profil, r.niveau].some(v => String(v||"").toLowerCase().includes(search.toLowerCase()))
  );

  const openEdit = (row) => { setEditing(row); setForm({ ...row }); };

  const saveUser = async () => {
    try {
      await adminApi(`/api/users/${form.id}`, {
        method:"PUT", body: JSON.stringify({ prenom:form.prenom, nom:form.nom, email:form.email, age:form.age, profession:form.profession })
      });
      setEditing(null); load();
    } catch {}
  };

  const deleteUser = async (id) => {
    if (!confirm("Supprimer cet utilisateur ?")) return;
    try { await adminApi(`/api/users/${id}`, { method:"DELETE" }); load(); } catch {}
  };

  const badge = (val, colors) => {
    const map = { ENFANT:"#ec4899", PROFESSIONNEL:"#f59e0b", DEBUTANT:"#10b981", INTERMEDIAIRE:"#3b82f6", EXPERT:"#8b5cf6" };
    const c = map[val] || "#64748b";
    return <span style={{ background:`${c}22`, color:c, padding:"2px 10px", borderRadius:99, fontSize:"0.7rem", fontWeight:700 }}>{val || "—"}</span>;
  };

  const cols = [
    { key:"id", label:"ID", mono:true },
    { key:"prenom", label:"Prénom" },
    { key:"nom", label:"Nom" },
    { key:"email", label:"Email" },
    { key:"profil", label:"Profil", render: v => badge(v) },
    { key:"niveau", label:"Niveau", render: v => badge(v) },
    { key:"role", label:"Rôle", render: v => badge(v) },
  ];

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20, gap:12, flexWrap:"wrap" }}>
        <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text }}>👥 Gestion Utilisateurs</h2>
        <div style={{ position:"relative" }}>
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:T.text2 }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher..." style={{ ...inp({ paddingLeft:36, width:220 }) }} />
        </div>
      </div>
      <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
        <Table cols={cols} rows={filtered} onEdit={openEdit} onDelete={deleteUser} />
      </div>

      {editing && (
        <Modal title={`✏️ Modifier — ${editing.email}`} onClose={()=>setEditing(null)}>
          {[["Prénom","prenom"],["Nom","nom"],["Email","email"],["Âge","age"],["Profession","profession"]].map(([label,key]) => (
            <div key={key} style={{ marginBottom:14 }}>
              <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>{label}</label>
              <input value={form[key]||""} onChange={e=>setForm(f=>({...f,[key]:e.target.value}))} style={inp()} />
            </div>
          ))}
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button onClick={saveUser} style={btn(T.accent)}>{IC.save} Sauvegarder</button>
            <button onClick={()=>setEditing(null)} style={btn("rgba(255,255,255,0.08)", { color:T.text2 })}>{IC.cancel} Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: SESSIONS
// ─────────────────────────────────────────────────────────────────
function SessionsSection() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});

  const EMPTY = { title:"", description:"", niveau:"DEBUTANT", profil:"ENFANT", badge:"🥉", emoji:"📚", accentColor:"#6366f1", tag:"", xp:100, ordre:0 };

  const load = useCallback(() => {
    adminApi("/api/admin/sessions").then(setRows).catch(()=>{});
  }, []);
  useEffect(load, [load]);

  const openEdit = (row) => { setEditing(row); setForm({...row}); setCreating(false); };
  const openCreate = () => { setCreating(true); setEditing(null); setForm({...EMPTY}); };

  const save = async () => {
    try {
      if (creating) {
        await adminApi("/api/admin/sessions", { method:"POST", body:JSON.stringify(form) });
      } else {
        await adminApi("/api/admin/sessions", { method:"PUT", body:JSON.stringify({...form, id:editing.id}) });
      }
      setEditing(null); setCreating(false); load();
    } catch(e) { alert("Erreur: " + e.message); }
  };

  const del = async (id) => {
    if (!confirm("Supprimer cette session et tous ses cours/quiz ?")) return;
    try { await adminApi(`/api/admin/sessions/${id}`, { method:"DELETE" }); load(); } catch {}
  };

  const niv = v => { const c={DEBUTANT:"#10b981",INTERMEDIAIRE:"#3b82f6",EXPERT:"#8b5cf6"}; const col=c[v]||"#64748b"; return <span style={{background:`${col}22`,color:col,padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v||"—"}</span>; };

  const cols = [
    { key:"id", label:"ID", mono:true },
    { key:"emoji", label:"", render:v=><span style={{fontSize:"1.2rem"}}>{v}</span> },
    { key:"title", label:"Titre" },
    { key:"niveau", label:"Niveau", render:niv },
    { key:"profil", label:"Profil", render:v=><span style={{background:"rgba(99,102,241,0.2)",color:T.accent,padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v}</span> },
    { key:"xp", label:"XP", render:v=><span style={{color:T.warn,fontWeight:700}}>⭐ {v}</span> },
    { key:"tag", label:"Tag" },
  ];

  const F = ({ label, k, type="text", opts }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>{label}</label>
      {opts ? (
        <select value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} style={{ ...inp(), appearance:"none" }}>
          {opts.map(o=><option key={o} value={o}>{o}</option>)}
        </select>
      ) : type==="textarea" ? (
        <textarea value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} rows={3} style={{ ...inp(), resize:"vertical" }} />
      ) : (
        <input type={type} value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:type==="number"?Number(e.target.value):e.target.value}))} style={inp()} />
      )}
    </div>
  );

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text }}>📚 Gestion Sessions</h2>
        <button onClick={openCreate} style={btn(T.accent)}>{IC.add} Nouvelle Session</button>
      </div>
      <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
        <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} />
      </div>

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Session" : `✏️ Session #${editing.id}`} onClose={()=>{setEditing(null);setCreating(false);}}>
          <F label="Titre" k="title" />
          <F label="Description" k="description" type="textarea" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <F label="Niveau" k="niveau" opts={["DEBUTANT","INTERMEDIAIRE","EXPERT"]} />
            <F label="Profil" k="profil" opts={["ENFANT","PROFESSIONNEL"]} />
            <F label="Emoji" k="emoji" />
            <F label="Badge" k="badge" />
            <F label="Tag" k="tag" />
            <F label="Couleur (hex)" k="accentColor" />
            <F label="XP" k="xp" type="number" />
            <F label="Ordre" k="ordre" type="number" />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button onClick={save} style={btn(T.accent)}>{IC.save} {creating?"Créer":"Sauvegarder"}</button>
            <button onClick={()=>{setEditing(null);setCreating(false);}} style={btn("rgba(255,255,255,0.08)",{color:T.text2})}>{IC.cancel} Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: COURS
// ─────────────────────────────────────────────────────────────────
function CoursSection() {
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { title:"", type:"video", description:"", xp:40, ordre:0, duration:"5 min", sessionId:"" };

  const load = useCallback(() => {
    adminApi("/api/admin/courses").then(setRows).catch(()=>{});
    adminApi("/api/admin/sessions").then(setSessions).catch(()=>{});
  }, []);
  useEffect(load, [load]);

  const openEdit = (row) => { setEditing(row); setForm({ ...row, sessionId: row.session?.id || row.sessionId || "" }); setCreating(false); };
  const openCreate = () => { setCreating(true); setEditing(null); setForm({...EMPTY}); };

  const save = async () => {
    try {
      const payload = { ...form, session: form.sessionId ? { id: Number(form.sessionId) } : null };
      if (creating) {
        await adminApi("/api/admin/courses", { method:"POST", body:JSON.stringify(payload) });
      } else {
        await adminApi("/api/admin/courses", { method:"PUT", body:JSON.stringify({...payload, id:editing.id}) });
      }
      setEditing(null); setCreating(false); load();
    } catch(e) { alert("Erreur: " + e.message); }
  };

  const del = async (id) => {
    if (!confirm("Supprimer ce cours ?")) return;
    try { await adminApi(`/api/admin/courses/${id}`, { method:"DELETE" }); load(); } catch {}
  };

  const typeColor = { video:"#3b82f6", text:"#10b981", game:"#f59e0b" };
  const cols = [
    { key:"id", label:"ID", mono:true },
    { key:"title", label:"Titre" },
    { key:"type", label:"Type", render:v=><span style={{background:`${typeColor[v]||"#64748b"}22`,color:typeColor[v]||"#64748b",padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v}</span> },
    { key:"xp", label:"XP", render:v=><span style={{color:T.warn,fontWeight:700}}>⭐ {v}</span> },
    { key:"duration", label:"Durée" },
    { key:"session", label:"Session", render:v=>v?.title ? <span style={{color:T.accent}}>{v.title.substring(0,20)}</span> : "—" },
  ];

  const F = ({ label, k, type="text", opts }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>{label}</label>
      {opts ? (
        <select value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} style={{...inp(),appearance:"none"}}>
          {opts.map(o => typeof o === "object"
            ? <option key={o.id} value={o.id}>{o.label}</option>
            : <option key={o} value={o}>{o}</option>
          )}
        </select>
      ) : type==="textarea" ? (
        <textarea value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} rows={3} style={{...inp(),resize:"vertical"}} />
      ) : (
        <input type={type} value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:type==="number"?Number(e.target.value):e.target.value}))} style={inp()} />
      )}
    </div>
  );

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text }}>📖 Gestion Cours</h2>
        <button onClick={openCreate} style={btn(T.accent)}>{IC.add} Nouveau Cours</button>
      </div>
      <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
        <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} />
      </div>

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouveau Cours" : `✏️ Cours #${editing.id}`} onClose={()=>{setEditing(null);setCreating(false);}}>
          <F label="Titre" k="title" />
          <F label="Description" k="description" type="textarea" />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <F label="Type" k="type" opts={["video","text","game"]} />
            <F label="Session" k="sessionId" opts={[{id:"",label:"— Choisir —"}, ...sessions.map(s=>({id:s.id,label:`#${s.id} ${s.title?.substring(0,20)}`}))]} />
            <F label="XP" k="xp" type="number" />
            <F label="Ordre" k="ordre" type="number" />
            <F label="Durée" k="duration" />
          </div>
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button onClick={save} style={btn(T.accent)}>{IC.save} {creating?"Créer":"Sauvegarder"}</button>
            <button onClick={()=>{setEditing(null);setCreating(false);}} style={btn("rgba(255,255,255,0.08)",{color:T.text2})}>{IC.cancel} Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: QUIZ
// ─────────────────────────────────────────────────────────────────
function QuizSection() {
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { type:"NORMAL", ordre:0, sessionId:"", coursId:"" };

  const load = useCallback(() => {
    adminApi("/api/admin/quizzes").then(setRows).catch(()=>{});
    adminApi("/api/admin/sessions").then(setSessions).catch(()=>{});
    adminApi("/api/admin/courses").then(setCourses).catch(()=>{});
  }, []);
  useEffect(load, [load]);

  const openEdit = r => { setEditing(r); setForm({...r, sessionId:r.session?.id||"", coursId:r.cours?.id||""}); setCreating(false); };
  const openCreate = () => { setCreating(true); setEditing(null); setForm({...EMPTY}); };

  const save = async () => {
    try {
      const payload = {
        ...form,
        session: form.sessionId ? {id:Number(form.sessionId)} : null,
        cours: form.coursId ? {id:Number(form.coursId)} : null,
      };
      if (creating) {
        await adminApi("/api/admin/quizzes", { method:"POST", body:JSON.stringify(payload) });
      } else {
        await adminApi("/api/admin/quizzes", { method:"PUT", body:JSON.stringify({...payload,id:editing.id}) });
      }
      setEditing(null); setCreating(false); load();
    } catch(e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer ce quiz ?")) return;
    try { await adminApi(`/api/admin/quizzes/${id}`, {method:"DELETE"}); load(); } catch {}
  };

  const cols = [
    { key:"id", label:"ID", mono:true },
    { key:"type", label:"Type", render:v=><span style={{background:v==="FINAL"?"rgba(239,68,68,0.15)":"rgba(99,102,241,0.15)",color:v==="FINAL"?T.danger:T.accent,padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v}</span> },
    { key:"ordre", label:"Ordre" },
    { key:"session", label:"Session", render:v=>v?.title?<span style={{color:"#10b981"}}>{v.title.substring(0,20)}</span>:"—" },
    { key:"cours", label:"Cours", render:v=>v?.title?<span style={{color:"#3b82f6"}}>{v.title.substring(0,20)}</span>:"—" },
  ];

  const F = ({ label, k, opts }) => (
    <div style={{ marginBottom:14 }}>
      <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>{label}</label>
      <select value={form[k]||""} onChange={e=>setForm(f=>({...f,[k]:e.target.value}))} style={{...inp(),appearance:"none"}}>
        {opts.map(o => typeof o==="object"
          ? <option key={o.id} value={o.id}>{o.label}</option>
          : <option key={o} value={o}>{o}</option>
        )}
      </select>
    </div>
  );

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text }}>🎯 Gestion Quiz</h2>
        <button onClick={openCreate} style={btn(T.accent)}>{IC.add} Nouveau Quiz</button>
      </div>
      <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
        <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} />
      </div>

      {(editing || creating) && (
        <Modal title={creating?"➕ Nouveau Quiz":`✏️ Quiz #${editing.id}`} onClose={()=>{setEditing(null);setCreating(false);}}>
          <F label="Type" k="type" opts={["NORMAL","FINAL"]} />
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Ordre</label>
            <input type="number" value={form.ordre||0} onChange={e=>setForm(f=>({...f,ordre:Number(e.target.value)}))} style={inp()} />
          </div>
          <F label="Session" k="sessionId" opts={[{id:"",label:"— Aucune —"}, ...sessions.map(s=>({id:s.id,label:`#${s.id} ${s.title?.substring(0,25)}`}))]} />
          <F label="Cours" k="coursId" opts={[{id:"",label:"— Aucun —"}, ...courses.map(c=>({id:c.id,label:`#${c.id} ${c.title?.substring(0,25)}`}))]} />
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button onClick={save} style={btn(T.accent)}>{IC.save} {creating?"Créer":"Sauvegarder"}</button>
            <button onClick={()=>{setEditing(null);setCreating(false);}} style={btn("rgba(255,255,255,0.08)",{color:T.text2})}>{IC.cancel} Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: QUESTIONS
// ─────────────────────────────────────────────────────────────────
function QuestionsSection() {
  const [rows, setRows] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { questionText:"", competenceTag:"", ordre:0, quizId:"" };

  const load = useCallback(() => {
    adminApi("/api/admin/questions").then(setRows).catch(()=>{});
    adminApi("/api/admin/quizzes").then(setQuizzes).catch(()=>{});
  }, []);
  useEffect(load, [load]);

  const openEdit = r => { setEditing(r); setForm({...r, quizId:r.quiz?.id||""}); setCreating(false); };
  const openCreate = () => { setCreating(true); setEditing(null); setForm({...EMPTY}); };

  const save = async () => {
    try {
      const payload = { ...form, quiz: form.quizId ? {id:Number(form.quizId)} : null };
      if (creating) {
        await adminApi("/api/admin/questions", { method:"POST", body:JSON.stringify(payload) });
      } else {
        await adminApi(`/api/admin/questions/${editing.id}`, { method:"PUT", body:JSON.stringify(payload) });
      }
      setEditing(null); setCreating(false); load();
    } catch(e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer cette question et ses options ?")) return;
    try { await adminApi(`/api/admin/questions/${id}`, {method:"DELETE"}); load(); } catch {}
  };

  const cols = [
    { key:"id", label:"ID", mono:true },
    { key:"questionText", label:"Question", render:v=><span title={v}>{String(v||"").substring(0,50)}{v?.length>50?"…":""}</span> },
    { key:"competenceTag", label:"Tag", render:v=><span style={{background:"rgba(99,102,241,0.15)",color:T.accent,padding:"2px 8px",borderRadius:99,fontSize:"0.7rem"}}>{v||"—"}</span> },
    { key:"ordre", label:"Ordre" },
    { key:"quiz", label:"Quiz", render:v=>v?<span style={{color:"#8b5cf6",fontFamily:"JetBrains Mono, monospace",fontSize:"0.78rem"}}>#{v.id} {v.type}</span>:"—" },
  ];

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text }}>❓ Gestion Questions</h2>
        <button onClick={openCreate} style={btn(T.accent)}>{IC.add} Nouvelle Question</button>
      </div>
      <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
        <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} />
      </div>

      {(editing || creating) && (
        <Modal title={creating?"➕ Nouvelle Question":`✏️ Question #${editing.id}`} onClose={()=>{setEditing(null);setCreating(false);}}>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Texte de la question</label>
            <textarea value={form.questionText||""} onChange={e=>setForm(f=>({...f,questionText:e.target.value}))} rows={3} style={{...inp(),resize:"vertical"}} />
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Tag compétence</label>
              <input value={form.competenceTag||""} onChange={e=>setForm(f=>({...f,competenceTag:e.target.value}))} style={inp()} />
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Ordre</label>
              <input type="number" value={form.ordre||0} onChange={e=>setForm(f=>({...f,ordre:Number(e.target.value)}))} style={inp()} />
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Quiz</label>
            <select value={form.quizId||""} onChange={e=>setForm(f=>({...f,quizId:e.target.value}))} style={{...inp(),appearance:"none"}}>
              <option value="">— Choisir un quiz —</option>
              {quizzes.map(q=><option key={q.id} value={q.id}>#{q.id} {q.type}</option>)}
            </select>
          </div>
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button onClick={save} style={btn(T.accent)}>{IC.save} {creating?"Créer":"Sauvegarder"}</button>
            <button onClick={()=>{setEditing(null);setCreating(false);}} style={btn("rgba(255,255,255,0.08)",{color:T.text2})}>{IC.cancel} Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTION: OPTIONS
// ─────────────────────────────────────────────────────────────────
function OptionsSection() {
  const [rows, setRows] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { optionText:"", isCorrect:false, ordre:0, questionId:"" };

  const load = useCallback(() => {
    adminApi("/api/admin/options").then(setRows).catch(()=>{});
    adminApi("/api/admin/questions").then(setQuestions).catch(()=>{});
  }, []);
  useEffect(load, [load]);

  const openEdit = r => { setEditing(r); setForm({...r, questionId:r.question?.id||""}); setCreating(false); };
  const openCreate = () => { setCreating(true); setEditing(null); setForm({...EMPTY}); };

  const save = async () => {
    try {
      const payload = { ...form, question: form.questionId ? {id:Number(form.questionId)} : null };
      if (creating) {
        await adminApi("/api/admin/options", { method:"POST", body:JSON.stringify(payload) });
      } else {
        await adminApi("/api/admin/options", { method:"PUT", body:JSON.stringify({...payload,id:editing.id}) });
      }
      setEditing(null); setCreating(false); load();
    } catch(e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer cette option ?")) return;
    try { await adminApi(`/api/admin/options/${id}`, {method:"DELETE"}); load(); } catch {}
  };

  const cols = [
    { key:"id", label:"ID", mono:true },
    { key:"optionText", label:"Option", render:v=><span title={v}>{String(v||"").substring(0,50)}{v?.length>50?"…":""}</span> },
    { key:"isCorrect", label:"Correcte", render:v=><span style={{background:v?"rgba(16,185,129,0.15)":"rgba(239,68,68,0.12)",color:v?T.success:T.danger,padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v?"✓ OUI":"✗ NON"}</span> },
    { key:"ordre", label:"Ordre" },
    { key:"question", label:"Question", render:v=>v?<span style={{color:"#f59e0b",fontSize:"0.78rem"}}>#{v.id}</span>:"—" },
  ];

  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
        <h2 style={{ fontSize:"1.2rem", fontWeight:800, color:T.text }}>☑️ Gestion Options</h2>
        <button onClick={openCreate} style={btn(T.accent)}>{IC.add} Nouvelle Option</button>
      </div>
      <div style={{ background:T.card, border:`1px solid ${T.border}`, borderRadius:16, overflow:"hidden" }}>
        <Table cols={cols} rows={rows} onEdit={openEdit} onDelete={del} />
      </div>

      {(editing || creating) && (
        <Modal title={creating?"➕ Nouvelle Option":`✏️ Option #${editing.id}`} onClose={()=>{setEditing(null);setCreating(false);}}>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Texte de l'option</label>
            <input value={form.optionText||""} onChange={e=>setForm(f=>({...f,optionText:e.target.value}))} style={inp()} />
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Correcte ?</label>
              <select value={String(form.isCorrect)} onChange={e=>setForm(f=>({...f,isCorrect:e.target.value==="true"}))} style={{...inp(),appearance:"none"}}>
                <option value="true">✓ OUI — Réponse correcte</option>
                <option value="false">✗ NON — Réponse incorrecte</option>
              </select>
            </div>
            <div style={{ marginBottom:14 }}>
              <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Ordre</label>
              <input type="number" value={form.ordre||0} onChange={e=>setForm(f=>({...f,ordre:Number(e.target.value)}))} style={inp()} />
            </div>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:"block", color:T.text2, fontSize:"0.72rem", fontWeight:600, textTransform:"uppercase", letterSpacing:"0.07em", marginBottom:6 }}>Question associée</label>
            <select value={form.questionId||""} onChange={e=>setForm(f=>({...f,questionId:e.target.value}))} style={{...inp(),appearance:"none"}}>
              <option value="">— Choisir —</option>
              {questions.map(q=><option key={q.id} value={q.id}>#{q.id} {String(q.questionText||"").substring(0,40)}</option>)}
            </select>
          </div>
          <div style={{ display:"flex", gap:10, marginTop:8 }}>
            <button onClick={save} style={btn(T.accent)}>{IC.save} {creating?"Créer":"Sauvegarder"}</button>
            <button onClick={()=>{setEditing(null);setCreating(false);}} style={btn("rgba(255,255,255,0.08)",{color:T.text2})}>{IC.cancel} Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// MAIN: ADMIN DASHBOARD
// ─────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [section, setSection] = useState("overview");
  const email = localStorage.getItem("adminEmail") || "Admin";

  // Auth guard — accepte adminToken OU accessToken avec role ADMIN
  useEffect(() => {
    const adminToken = localStorage.getItem("adminToken");
    const accessToken = localStorage.getItem("accessToken");
    
    if (!adminToken && !accessToken) {
      navigate("/admin/login");
      return;
    }
    
    // Si seulement accessToken, vérifier que c'est bien un admin
    if (!adminToken && accessToken) {
      try {
        const payload = JSON.parse(atob(accessToken.split('.')[1]));
        if (payload.role !== 'ADMIN') {
          navigate("/admin/login");
        }
      } catch {
        navigate("/admin/login");
      }
    }
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminEmail");
    navigate("/admin/login");
  };

  const MENU = [
    { id:"overview",  icon:"📊", label:"Vue d'ensemble" },
    { id:"users",     icon:"👥", label:"Utilisateurs" },
    { id:"sessions",  icon:"📚", label:"Sessions" },
    { id:"cours",     icon:"📖", label:"Cours" },
    { id:"quiz",      icon:"🎯", label:"Quiz" },
    { id:"questions", icon:"❓", label:"Questions" },
    { id:"options",   icon:"☑️", label:"Options" },
  ];

  const SECTIONS = {
    overview:  <OverviewSection />,
    users:     <UsersSection />,
    sessions:  <SessionsSection />,
    cours:     <CoursSection />,
    quiz:      <QuizSection />,
    questions: <QuestionsSection />,
    options:   <OptionsSection />,
  };

  return (
    <>
      <style>{css}</style>
      <div style={{ display:"flex", minHeight:"100vh", background:T.bg }}>
        {/* ── SIDEBAR ── */}
        <aside style={{
          width:240, background:T.sidebar, borderRight:`1px solid ${T.border}`,
          display:"flex", flexDirection:"column", flexShrink:0, position:"sticky", top:0, height:"100vh"
        }}>
          {/* Logo */}
          <div style={{ padding:"24px 20px 20px", borderBottom:`1px solid ${T.border}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:38, height:38, borderRadius:12, background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"1.1rem", boxShadow:"0 4px 12px rgba(99,102,241,0.4)" }}>🛡️</div>
              <div>
                <div style={{ fontSize:"0.9rem", fontWeight:800, color:T.text, letterSpacing:"-0.02em" }}>CyberKids</div>
                <div style={{ fontSize:"0.68rem", color:T.accent, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.08em" }}>Admin Panel</div>
              </div>
            </div>
          </div>

          {/* Nav */}
          <nav style={{ flex:1, padding:"12px 10px", overflowY:"auto" }}>
            {MENU.map(m => (
              <button key={m.id} onClick={()=>setSection(m.id)} style={{
                width:"100%", display:"flex", alignItems:"center", gap:10,
                padding:"10px 12px", borderRadius:10, border:"none",
                background: section===m.id ? "linear-gradient(135deg,rgba(99,102,241,0.2),rgba(139,92,246,0.1))" : "transparent",
                color: section===m.id ? T.text : T.text2,
                fontSize:"0.875rem", fontWeight: section===m.id ? 700 : 500,
                cursor:"pointer", marginBottom:2, transition:"all 0.15s",
                borderLeft: section===m.id ? `3px solid ${T.accent}` : "3px solid transparent"
              }}>
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </nav>

          {/* User info + logout */}
          <div style={{ padding:"16px 12px", borderTop:`1px solid ${T.border}` }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{ width:32, height:32, borderRadius:"50%", background:"linear-gradient(135deg,#6366f1,#8b5cf6)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.9rem" }}>A</div>
              <div style={{ flex:1, overflow:"hidden" }}>
                <div style={{ fontSize:"0.78rem", fontWeight:700, color:T.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{email}</div>
                <div style={{ fontSize:"0.65rem", color:T.success, fontWeight:600 }}>● Admin</div>
              </div>
            </div>
            <button onClick={logout} style={{ ...btn("rgba(239,68,68,0.12)", { color:T.danger, width:"100%", justifyContent:"center" }) }}>
              ⏻ Déconnexion
            </button>
          </div>
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main style={{ flex:1, padding:"28px 32px", overflowY:"auto", minHeight:"100vh" }}>
          {/* Topbar */}
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
            <div>
              <h1 style={{ fontSize:"1.5rem", fontWeight:800, color:T.text, letterSpacing:"-0.03em" }}>
                {MENU.find(m=>m.id===section)?.icon} {MENU.find(m=>m.id===section)?.label}
              </h1>
              <p style={{ color:T.text2, fontSize:"0.8rem", marginTop:2 }}>
                CyberKids Academy — Administration
              </p>
            </div>
            <div style={{ fontSize:"0.78rem", color:T.text2, background:"rgba(99,102,241,0.1)", padding:"6px 14px", borderRadius:99, border:`1px solid ${T.border}` }}>
              {new Date().toLocaleDateString("fr-FR", { weekday:"long", day:"numeric", month:"long" })}
            </div>
          </div>

          {/* Section content */}
          <div style={{ animation:"fadeUp 0.3s ease" }}>
            {SECTIONS[section]}
          </div>
        </main>
      </div>
    </>
  );
}