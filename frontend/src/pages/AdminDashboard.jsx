import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:8686";

function toArray(data) {
  if (Array.isArray(data)) return data;
  if (data == null) return [];
  // Spring Page: { content: [...] }
  if (Array.isArray(data.content)) return data.content;
  // Spring wrapper: { data: [...] }
  if (Array.isArray(data.data)) return data.data;
  // Spring wrapper: { items: [...] }
  if (Array.isArray(data.items)) return data.items;
  // Single object returned instead of list
  if (typeof data === "object" && data.id !== undefined) return [data];
  return [];
}

function adminApi(path, opts = {}) {
  const token = localStorage.getItem("adminToken") || localStorage.getItem("accessToken");
  return fetch(BASE + path, {
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
    ...opts,
  }).then((r) => {
    if (!r.ok) throw new Error(r.status);
    return r.json().catch(() => ({}));
  });
}

// Version qui retourne toujours un tableau (pour setRows, setSessions, setCourses...)
function adminApiList(path, opts = {}) {
  return adminApi(path, opts).then(toArray);
}

const T = {
  bg: "#0f172a", sidebar: "#1e293b", card: "#1e293b",
  border: "rgba(99,102,241,0.18)", text: "#e2e8f0", text2: "#94a3b8",
  accent: "#6366f1", accent2: "#8b5cf6", danger: "#ef4444",
  success: "#10b981", warn: "#f59e0b",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0f172a;color:#e2e8f0;font-family:'Inter',sans-serif}
  ::-webkit-scrollbar{width:5px} ::-webkit-scrollbar-thumb{background:rgba(99,102,241,0.3);border-radius:99px}
  @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
`;

const inp = (extra = {}) => ({
  width: "100%", padding: "10px 14px", borderRadius: 10,
  background: "rgba(15,23,42,0.7)", border: `1px solid ${T.border}`,
  color: T.text, fontSize: "0.875rem", outline: "none", ...extra,
});

const btnStyle = (bg = T.accent, extra = {}) => ({
  padding: "9px 18px", borderRadius: 10, border: "none", background: bg,
  color: "#fff", fontSize: "0.82rem", fontWeight: 700, cursor: "pointer",
  display: "inline-flex", alignItems: "center", gap: 6, ...extra,
});

// ── MODAL ────────────────────────────────────────────────────────
function Modal({ title, onClose, children }) {
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(4px)", zIndex: 999, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div onClick={e => e.stopPropagation()} style={{ background: T.sidebar, border: `1px solid ${T.border}`, borderRadius: 20, padding: 28, width: "100%", maxWidth: 520, maxHeight: "85vh", overflowY: "auto", animation: "fadeUp 0.2s ease" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 22 }}>
          <span style={{ fontWeight: 800, fontSize: "1rem", color: T.text }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", color: T.text2, fontSize: "1.3rem", cursor: "pointer" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── FIELD ────────────────────────────────────────────────────────
function Field({ label, k, form, setForm, type = "text", opts }) {
  const lbl = <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>{label}</label>;
  return (
    <div style={{ marginBottom: 14 }}>
      {lbl}
      {opts ? (
        <select value={form[k] ?? ""} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} style={{ ...inp(), appearance: "none" }}>
          {opts.map(o => typeof o === "object" ? <option key={o.id} value={o.id}>{o.label}</option> : <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea value={form[k] ?? ""} onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))} rows={3} style={{ ...inp(), resize: "vertical" }} />
      ) : (
        <input type={type} value={form[k] ?? ""} onChange={e => setForm(f => ({ ...f, [k]: type === "number" ? Number(e.target.value) : e.target.value }))} style={inp()} />
      )}
    </div>
  );
}

// ── STAT CARD ────────────────────────────────────────────────────
function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "20px 22px", display: "flex", alignItems: "center", gap: 16 }}>
      <div style={{ width: 48, height: 48, borderRadius: 14, background: `${color}22`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.4rem", flexShrink: 0 }}>{icon}</div>
      <div>
        <div style={{ fontSize: "1.7rem", fontWeight: 800, color: T.text, lineHeight: 1 }}>{value ?? "—"}</div>
        <div style={{ fontSize: "0.75rem", color: T.text2, marginTop: 3 }}>{label}</div>
      </div>
    </div>
  );
}

// ── TABLE ────────────────────────────────────────────────────────
function DataTable({ cols, rows, onEdit, onDelete }) {
  if (!rows.length) return <div style={{ textAlign: "center", padding: "48px 0", color: T.text2 }}>Aucune donnée</div>;
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.82rem" }}>
        <thead>
          <tr>
            {cols.map(c => <th key={c.key} style={{ padding: "10px 14px", textAlign: "left", color: T.text2, fontWeight: 600, fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", borderBottom: `1px solid ${T.border}`, whiteSpace: "nowrap" }}>{c.label}</th>)}
            <th style={{ padding: "10px 14px", borderBottom: `1px solid ${T.border}` }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i} onMouseEnter={e => e.currentTarget.style.background = "rgba(99,102,241,0.05)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"} style={{ borderBottom: `1px solid rgba(99,102,241,0.06)` }}>
              {cols.map(c => (
                <td key={c.key} style={{ padding: "12px 14px", color: T.text, maxWidth: 220, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {c.render ? c.render(row[c.key], row) : String(row[c.key] ?? "—")}
                </td>
              ))}
              <td style={{ padding: "12px 14px", whiteSpace: "nowrap" }}>
                {onEdit && <button onClick={() => onEdit(row)} style={btnStyle("rgba(99,102,241,0.15)", { color: T.accent, padding: "6px 12px", marginRight: 6 })}>✏️</button>}
                <button onClick={() => onDelete(row.id)} style={btnStyle("rgba(239,68,68,0.12)", { color: T.danger, padding: "6px 12px" })}>🗑</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── BADGE ────────────────────────────────────────────────────────
function Badge({ val }) {
  const map = { ENFANT: "#ec4899", PROFESSIONNEL: "#f59e0b", DEBUTANT: "#10b981", INTERMEDIAIRE: "#3b82f6", EXPERT: "#8b5cf6", ADMIN: "#6366f1", video: "#3b82f6", text: "#10b981", game: "#f59e0b", NORMAL: "#6366f1", FINAL: "#ef4444" };
  const c = map[val] || "#64748b";
  return <span style={{ background: `${c}22`, color: c, padding: "2px 10px", borderRadius: 99, fontSize: "0.7rem", fontWeight: 700 }}>{val || "—"}</span>;
}

// ─────────────────────────────────────────────────────────────────
// SECTIONS
// ─────────────────────────────────────────────────────────────────

function OverviewSection() {
  const [stats, setStats] = useState(null);
  useEffect(() => { adminApi("/api/admin/stats/overview").then(setStats).catch(() => {}); }, []);
  const cards = [
    { icon: "👥", label: "Utilisateurs",  value: stats?.totalUsers,     color: "#6366f1" },
    { icon: "👶", label: "Enfants",        value: stats?.enfants,        color: "#ec4899" },
    { icon: "💼", label: "Professionnels", value: stats?.professionnels, color: "#f59e0b" },
    { icon: "📚", label: "Sessions",       value: stats?.totalSessions,  color: "#10b981" },
    { icon: "📖", label: "Cours",          value: stats?.totalCours,     color: "#3b82f6" },
    { icon: "🎯", label: "Quiz",           value: stats?.totalQuizzes,   color: "#8b5cf6" },
    { icon: "❓", label: "Questions",      value: stats?.totalQuestions, color: "#06b6d4" },
    { icon: "📊", label: "Scores",         value: stats?.totalScores,    color: "#f97316" },
  ];
  return (
    <div>
      <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text, marginBottom: 20 }}>📊 Vue d'ensemble</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 14 }}>
        {cards.map(c => <StatCard key={c.label} {...c} />)}
      </div>
    </div>
  );
}

function UsersSection() {
  const [rows, setRows] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({});

  const load = useCallback(() => { adminApiList("/api/admin/users").then(setRows).catch(() => {}); }, []);
  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const matchQ = !q || [r.email, r.prenom, r.nom, r.profil, r.niveau].some(v => String(v || "").toLowerCase().includes(q));
    const matchF = !filter || r.profil === filter || r.role === filter;
    return matchQ && matchF;
  });

  const saveUser = async () => {
    try {
      await adminApi("/api/users", { method: "PUT", body: JSON.stringify({ id: form.id, prenom: form.prenom, nom: form.nom, email: form.email, age: form.age ? Number(form.age) : null, profession: form.profession, profil: form.profil, niveau: form.niveau, role: form.role }) });
      setEditing(null); load();
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const deleteUser = async id => {
    if (!confirm("Supprimer cet utilisateur ?")) return;
    try { await adminApi(`/api/users/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const cols = [
    { key: "id",     label: "ID" },
    { key: "prenom", label: "Prénom" },
    { key: "nom",    label: "Nom" },
    { key: "email",  label: "Email" },
    { key: "profil", label: "Profil",  render: v => <Badge val={v} /> },
    { key: "niveau", label: "Niveau",  render: v => <Badge val={v} /> },
    { key: "role",   label: "Rôle",    render: v => <Badge val={v} /> },
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20, gap: 12, flexWrap: "wrap" }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text }}>👥 Utilisateurs</h2>
        <div style={{ display: "flex", gap: 10 }}>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Rechercher..." style={{ ...inp({ width: 200 }) }} />
          <select value={filter} onChange={e => setFilter(e.target.value)} style={{ ...inp({ width: 160 }), appearance: "none" }}>
            <option value="">Tous</option>
            <option value="ENFANT">Enfant</option>
            <option value="PROFESSIONNEL">Professionnel</option>
            <option value="ADMIN">Admin</option>
          </select>
        </div>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={filtered} onEdit={r => { setEditing(r); setForm({ ...r }); }} onDelete={deleteUser} />
      </div>
      {editing && (
        <Modal title={`✏️ Modifier — ${editing.email}`} onClose={() => setEditing(null)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Prénom"     k="prenom"     form={form} setForm={setForm} />
            <Field label="Nom"        k="nom"        form={form} setForm={setForm} />
          </div>
          <Field label="Email"        k="email"      form={form} setForm={setForm} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Âge"        k="age"        form={form} setForm={setForm} type="number" />
            <Field label="Profession" k="profession" form={form} setForm={setForm} />
            <Field label="Profil"     k="profil"     form={form} setForm={setForm} opts={["ENFANT","PROFESSIONNEL"]} />
            <Field label="Niveau"     k="niveau"     form={form} setForm={setForm} opts={["DEBUTANT","INTERMEDIAIRE","EXPERT"]} />
            <Field label="Rôle"       k="role"       form={form} setForm={setForm} opts={["ENFANT","PROFESSIONNEL","ADMIN"]} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={saveUser} style={btnStyle(T.accent)}>💾 Sauvegarder</button>
            <button onClick={() => setEditing(null)} style={btnStyle("rgba(255,255,255,0.08)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SessionsSection() {
  const [rows, setRows] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { title: "", description: "", niveau: "DEBUTANT", profil: "ENFANT", badge: "🥉", emoji: "📚", accentColor: "#6366f1", tag: "", xp: 100, ordre: 0 };

  const load = useCallback(() => { adminApiList("/api/admin/sessions").then(setRows).catch(() => {}); }, []);
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      if (creating) await adminApi("/api/admin/sessions", { method: "POST", body: JSON.stringify(form) });
      else await adminApi("/api/admin/sessions", { method: "PUT", body: JSON.stringify({ ...form, id: editing.id }) });
      setEditing(null); setCreating(false); load();
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer cette session ?")) return;
    try { await adminApi(`/api/admin/sessions/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const nivC = { DEBUTANT: "#10b981", INTERMEDIAIRE: "#3b82f6", EXPERT: "#8b5cf6" };
  const cols = [
    { key: "id",     label: "ID" },
    { key: "emoji",  label: "",      render: v => <span style={{ fontSize: "1.2rem" }}>{v}</span> },
    { key: "title",  label: "Titre" },
    { key: "niveau", label: "Niveau", render: v => { const c = nivC[v]||"#64748b"; return <span style={{ background:`${c}22`,color:c,padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v}</span>; }},
    { key: "profil", label: "Profil", render: v => <Badge val={v} /> },
    { key: "xp",     label: "XP",    render: v => <span style={{ color: T.warn, fontWeight: 700 }}>⭐ {v}</span> },
    { key: "tag",    label: "Tag" },
  ];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text }}>📚 Sessions</h2>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btnStyle(T.accent)}>＋ Nouvelle</button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={rows} onEdit={r => { setEditing(r); setForm({ ...r }); setCreating(false); }} onDelete={del} />
      </div>
      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Session" : `✏️ Session #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <Field label="Titre"       k="title"       form={form} setForm={setForm} />
          <Field label="Description" k="description" form={form} setForm={setForm} type="textarea" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Niveau"      k="niveau"      form={form} setForm={setForm} opts={["DEBUTANT","INTERMEDIAIRE","EXPERT"]} />
            <Field label="Profil"      k="profil"      form={form} setForm={setForm} opts={["ENFANT","PROFESSIONNEL"]} />
            <Field label="Emoji"       k="emoji"       form={form} setForm={setForm} />
            <Field label="Badge"       k="badge"       form={form} setForm={setForm} opts={["🥉","🥈","🥇","⭐"]} />
            <Field label="Tag"         k="tag"         form={form} setForm={setForm} />
            <Field label="Couleur hex" k="accentColor" form={form} setForm={setForm} />
            <Field label="XP"          k="xp"          form={form} setForm={setForm} type="number" />
            <Field label="Ordre"       k="ordre"       form={form} setForm={setForm} type="number" />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btnStyle(T.accent)}>💾 {creating ? "Créer" : "Sauvegarder"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btnStyle("rgba(255,255,255,0.08)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function CoursSection() {
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { title: "", type: "video", description: "", xp: 40, ordre: 0, duration: "5 min", sessionId: "" };

  const load = useCallback(() => {
    adminApiList("/api/admin/courses").then(setRows).catch(() => {});
    adminApiList("/api/admin/sessions").then(setSessions).catch(() => {});
  }, []);
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      const payload = { ...form, session: form.sessionId ? { id: Number(form.sessionId) } : null };
      if (creating) await adminApi("/api/admin/courses", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi("/api/admin/courses", { method: "PUT", body: JSON.stringify({ ...payload, id: editing.id }) });
      setEditing(null); setCreating(false); load();
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer ce cours ?")) return;
    try { await adminApi(`/api/admin/courses/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const tC = { video: "#3b82f6", text: "#10b981", game: "#f59e0b" };
  const cols = [
    { key: "id",       label: "ID" },
    { key: "title",    label: "Titre" },
    { key: "type",     label: "Type",    render: v => <span style={{ background:`${tC[v]||"#64748b"}22`,color:tC[v]||"#64748b",padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v}</span> },
    { key: "xp",       label: "XP",      render: v => <span style={{ color: T.warn, fontWeight: 700 }}>⭐ {v}</span> },
    { key: "duration", label: "Durée" },
    { key: "session",  label: "Session", render: v => v?.title ? <span style={{ color: T.accent }}>{v.title.substring(0, 25)}</span> : "—" },
  ];
  const sOpts = [{ id: "", label: "— Choisir —" }, ...sessions.map(s => ({ id: s.id, label: `#${s.id} ${s.title?.substring(0,22)}` }))];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text }}>📖 Cours</h2>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btnStyle(T.accent)}>＋ Nouveau</button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={rows} onEdit={r => { setEditing(r); setForm({ ...r, sessionId: r.session?.id || "" }); setCreating(false); }} onDelete={del} />
      </div>
      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouveau Cours" : `✏️ Cours #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <Field label="Titre"       k="title"       form={form} setForm={setForm} />
          <Field label="Description" k="description" form={form} setForm={setForm} type="textarea" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Type"    k="type"      form={form} setForm={setForm} opts={["video","text","game"]} />
            <Field label="Session" k="sessionId" form={form} setForm={setForm} opts={sOpts} />
            <Field label="XP"      k="xp"        form={form} setForm={setForm} type="number" />
            <Field label="Ordre"   k="ordre"     form={form} setForm={setForm} type="number" />
            <Field label="Durée"   k="duration"  form={form} setForm={setForm} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btnStyle(T.accent)}>💾 {creating ? "Créer" : "Sauvegarder"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btnStyle("rgba(255,255,255,0.08)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function QuizSection() {
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { type: "NORMAL", ordre: 0, sessionId: "", coursId: "" };

  const load = useCallback(() => {
    adminApiList("/api/admin/quizzes").then(setRows).catch(() => {});
    adminApiList("/api/admin/sessions").then(setSessions).catch(() => {});
    adminApiList("/api/admin/courses").then(setCourses).catch(() => {});
  }, []);
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      const payload = { ...form, session: form.sessionId ? { id: Number(form.sessionId) } : null, cours: form.coursId ? { id: Number(form.coursId) } : null };
      if (creating) await adminApi("/api/admin/quizzes", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi("/api/admin/quizzes", { method: "PUT", body: JSON.stringify({ ...payload, id: editing.id }) });
      setEditing(null); setCreating(false); load();
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer ce quiz ?")) return;
    try { await adminApi(`/api/admin/quizzes/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const cols = [
    { key: "id",      label: "ID" },
    { key: "type",    label: "Type",    render: v => <Badge val={v} /> },
    { key: "ordre",   label: "Ordre" },
    { key: "session", label: "Session", render: v => v?.title ? <span style={{ color: "#10b981" }}>{v.title.substring(0,25)}</span> : "—" },
    { key: "cours",   label: "Cours",   render: v => v?.title ? <span style={{ color: "#3b82f6" }}>{v.title.substring(0,25)}</span> : "—" },
  ];
  const sOpts = [{ id: "", label: "— Aucune —" }, ...sessions.map(s => ({ id: s.id, label: `#${s.id} ${s.title?.substring(0,22)}` }))];
  const cOpts = [{ id: "", label: "— Aucun —" },  ...courses.map( c => ({ id: c.id, label: `#${c.id} ${c.title?.substring(0,22)}` }))];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text }}>🎯 Quiz</h2>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btnStyle(T.accent)}>＋ Nouveau</button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={rows} onEdit={r => { setEditing(r); setForm({ ...r, sessionId: r.session?.id || "", coursId: r.cours?.id || "" }); setCreating(false); }} onDelete={del} />
      </div>
      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouveau Quiz" : `✏️ Quiz #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <Field label="Type"    k="type"      form={form} setForm={setForm} opts={["NORMAL","FINAL"]} />
          <Field label="Ordre"   k="ordre"     form={form} setForm={setForm} type="number" />
          <Field label="Session" k="sessionId" form={form} setForm={setForm} opts={sOpts} />
          <Field label="Cours"   k="coursId"   form={form} setForm={setForm} opts={cOpts} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btnStyle(T.accent)}>💾 {creating ? "Créer" : "Sauvegarder"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btnStyle("rgba(255,255,255,0.08)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function QuestionsSection() {
  const [rows, setRows] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { questionText: "", competenceTag: "", ordre: 0, quizId: "" };

  const load = useCallback(() => {
    adminApiList("/api/admin/questions").then(setRows).catch(() => {});
    adminApiList("/api/admin/quizzes").then(setQuizzes).catch(() => {});
  }, []);
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      const payload = { ...form, quiz: form.quizId ? { id: Number(form.quizId) } : null };
      if (creating) await adminApi("/api/admin/questions", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi(`/api/admin/questions/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
      setEditing(null); setCreating(false); load();
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer cette question ?")) return;
    try { await adminApi(`/api/admin/questions/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const cols = [
    { key: "id",            label: "ID" },
    { key: "questionText",  label: "Question",    render: v => <span title={v}>{String(v||"").substring(0,50)}{v?.length>50?"…":""}</span> },
    { key: "competenceTag", label: "Tag",         render: v => <Badge val={v} /> },
    { key: "ordre",         label: "Ordre" },
    { key: "quiz",          label: "Quiz",        render: v => v ? <span style={{ color: "#8b5cf6" }}>#{v.id} {v.type}</span> : "—" },
    { key: "options",       label: "Options",     render: v => <span style={{ color: T.text2 }}>{v?.length ?? 0}</span> },
  ];
  const qOpts = [{ id: "", label: "— Choisir un quiz —" }, ...quizzes.map(q => ({ id: q.id, label: `#${q.id} ${q.type}${q.session?" — "+q.session.title?.substring(0,18):""}` }))];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text }}>❓ Questions</h2>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btnStyle(T.accent)}>＋ Nouvelle</button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={rows} onEdit={r => { setEditing(r); setForm({ ...r, quizId: r.quiz?.id || "" }); setCreating(false); }} onDelete={del} />
      </div>
      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Question" : `✏️ Question #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Question</label>
            <textarea value={form.questionText || ""} onChange={e => setForm(f => ({ ...f, questionText: e.target.value }))} rows={3} style={{ ...inp(), resize: "vertical" }} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Tag compétence</label>
              <input value={form.competenceTag || ""} onChange={e => setForm(f => ({ ...f, competenceTag: e.target.value }))} style={inp()} />
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Ordre</label>
              <input type="number" value={form.ordre || 0} onChange={e => setForm(f => ({ ...f, ordre: Number(e.target.value) }))} style={inp()} />
            </div>
          </div>
          <Field label="Quiz" k="quizId" form={form} setForm={setForm} opts={qOpts} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btnStyle(T.accent)}>💾 {creating ? "Créer" : "Sauvegarder"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btnStyle("rgba(255,255,255,0.08)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function OptionsSection() {
  const [rows, setRows] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const EMPTY = { optionText: "", isCorrect: false, ordre: 0, questionId: "" };

  const load = useCallback(() => {
    adminApiList("/api/admin/options").then(setRows).catch(() => {});
    adminApiList("/api/admin/questions").then(setQuestions).catch(() => {});
  }, []);
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      const payload = { ...form, isCorrect: form.isCorrect === true || form.isCorrect === "true", question: form.questionId ? { id: Number(form.questionId) } : null };
      if (creating) await adminApi("/api/admin/options", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi("/api/admin/options", { method: "PUT", body: JSON.stringify({ ...payload, id: editing.id }) });
      setEditing(null); setCreating(false); load();
    } catch (e) { alert("Erreur: " + e.message); }
  };

  const del = async id => {
    if (!confirm("Supprimer cette option ?")) return;
    try { await adminApi(`/api/admin/options/${id}`, { method: "DELETE" }); load(); } catch {}
  };

  const cols = [
    { key: "id",         label: "ID" },
    { key: "optionText", label: "Option",    render: v => <span title={v}>{String(v||"").substring(0,50)}{v?.length>50?"…":""}</span> },
    { key: "isCorrect",  label: "Correcte", render: v => <span style={{ background:v?"rgba(16,185,129,0.15)":"rgba(239,68,68,0.12)",color:v?T.success:T.danger,padding:"2px 10px",borderRadius:99,fontSize:"0.7rem",fontWeight:700}}>{v?"✓ OUI":"✗ NON"}</span> },
    { key: "ordre",      label: "Ordre" },
    { key: "question",   label: "Question", render: v => v ? <span style={{ color: "#f59e0b" }}>#{v.id}</span> : "—" },
  ];
  const qOpts = [{ id: "", label: "— Choisir —" }, ...questions.map(q => ({ id: q.id, label: `#${q.id} ${String(q.questionText||"").substring(0,38)}` }))];

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: T.text }}>☑️ Options</h2>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btnStyle(T.accent)}>＋ Nouvelle</button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={rows} onEdit={r => { setEditing(r); setForm({ ...r, questionId: r.question?.id || "" }); setCreating(false); }} onDelete={del} />
      </div>
      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Option" : `✏️ Option #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Texte</label>
            <input value={form.optionText || ""} onChange={e => setForm(f => ({ ...f, optionText: e.target.value }))} style={inp()} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Correcte ?</label>
              <select value={String(form.isCorrect)} onChange={e => setForm(f => ({ ...f, isCorrect: e.target.value === "true" }))} style={{ ...inp(), appearance: "none" }}>
                <option value="true">✓ OUI</option>
                <option value="false">✗ NON</option>
              </select>
            </div>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Ordre</label>
              <input type="number" value={form.ordre || 0} onChange={e => setForm(f => ({ ...f, ordre: Number(e.target.value) }))} style={inp()} />
            </div>
          </div>
          <Field label="Question associée" k="questionId" form={form} setForm={setForm} opts={qOpts} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btnStyle(T.accent)}>💾 {creating ? "Créer" : "Sauvegarder"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btnStyle("rgba(255,255,255,0.08)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// MENU CONFIG — défini hors du composant, jamais recréé
// ─────────────────────────────────────────────────────────────────
const MENU = [
  { id: "overview",  icon: "📊", label: "Vue d'ensemble", Section: OverviewSection  },
  { id: "users",     icon: "👥", label: "Utilisateurs",   Section: UsersSection     },
  { id: "sessions",  icon: "📚", label: "Sessions",       Section: SessionsSection  },
  { id: "cours",     icon: "📖", label: "Cours",          Section: CoursSection     },
  { id: "quiz",      icon: "🎯", label: "Quiz",           Section: QuizSection      },
  { id: "questions", icon: "❓", label: "Questions",      Section: QuestionsSection },
  { id: "options",   icon: "☑️", label: "Options",        Section: OptionsSection   },
];

// ─────────────────────────────────────────────────────────────────
// MAIN DASHBOARD
// ─────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  // Persiste dans sessionStorage — survit aux remounts
  const [section, setSection] = useState(() => sessionStorage.getItem("adminSection") || "overview");
  const email = localStorage.getItem("adminEmail") || "Admin";

  const goTo = (id) => { sessionStorage.setItem("adminSection", id); setSection(id); };

  const logout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminEmail");
    localStorage.removeItem("accessToken");
    sessionStorage.removeItem("adminSection");
    navigate("/admin/login");
  };

  const active = MENU.find(m => m.id === section) || MENU[0];

  return (
    <>
      <style>{css}</style>
      <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>

        {/* SIDEBAR */}
        <aside style={{ width: 240, background: T.sidebar, borderRight: `1px solid ${T.border}`, display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
          <div style={{ padding: "24px 20px 20px", borderBottom: `1px solid ${T.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 38, height: 38, borderRadius: 12, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>🛡️</div>
              <div>
                <div style={{ fontSize: "0.9rem", fontWeight: 800, color: T.text }}>CyberKids</div>
                <div style={{ fontSize: "0.68rem", color: T.accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>Admin Panel</div>
              </div>
            </div>
          </div>

          <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto" }}>
            {MENU.map(m => (
              <button
                key={m.id}
                onClick={() => goTo(m.id)}
                style={{
                  width: "100%", display: "flex", alignItems: "center", gap: 10,
                  padding: "10px 12px", borderRadius: 10, border: "none",
                  background: section === m.id ? "rgba(99,102,241,0.15)" : "transparent",
                  color: section === m.id ? T.text : T.text2,
                  fontSize: "0.875rem", fontWeight: section === m.id ? 700 : 500,
                  cursor: "pointer", marginBottom: 2,
                  borderLeft: section === m.id ? `3px solid ${T.accent}` : "3px solid transparent",
                }}
              >
                <span>{m.icon}</span>
                <span>{m.label}</span>
              </button>
            ))}
          </nav>

          <div style={{ padding: "16px 12px", borderTop: `1px solid ${T.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>A</div>
              <div style={{ flex: 1, overflow: "hidden" }}>
                <div style={{ fontSize: "0.78rem", fontWeight: 700, color: T.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</div>
                <div style={{ fontSize: "0.65rem", color: T.success, fontWeight: 600 }}>● Admin</div>
              </div>
            </div>
            <button onClick={logout} style={btnStyle("rgba(239,68,68,0.12)", { color: T.danger, width: "100%", justifyContent: "center" })}>
              ⏻ Déconnexion
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
            <div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 800, color: T.text }}>{active.icon} {active.label}</h1>
              <p style={{ color: T.text2, fontSize: "0.8rem", marginTop: 2 }}>CyberKids Academy — Administration</p>
            </div>
            <div style={{ fontSize: "0.78rem", color: T.text2, background: "rgba(99,102,241,0.1)", padding: "6px 14px", borderRadius: 99, border: `1px solid ${T.border}` }}>
              {new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}
            </div>
          </div>

          {/* Rendu stable — évite le remount au changement de section */}
          {section === "overview"  && <OverviewSection />}
          {section === "users"     && <UsersSection />}
          {section === "sessions"  && <SessionsSection />}
          {section === "cours"     && <CoursSection />}
          {section === "quiz"      && <QuizSection />}
          {section === "questions" && <QuestionsSection />}
          {section === "options"   && <OptionsSection />}
        </main>

      </div>
    </>
  );
}