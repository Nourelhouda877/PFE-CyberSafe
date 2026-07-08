import { useState, useEffect, useCallback, useRef } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  PieChart, Pie, Cell, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { useNavigate } from "react-router-dom";

const BASE = "http://localhost:8686";

// ── API HELPERS ──────────────────────────────────────────────────
function toArray(data) {
  if (Array.isArray(data)) return data;
  if (data == null) return [];
  if (Array.isArray(data.content)) return data.content;
  if (Array.isArray(data.data)) return data.data;
  if (Array.isArray(data.items)) return data.items;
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

function adminApiList(path, opts = {}) {
  return adminApi(path, opts).then(toArray);
}

// ── DESIGN TOKENS ────────────────────────────────────────────────
const T = {
  bg: "#080c14",
  sidebar: "#0d1421",
  card: "#0f1a2e",
  cardHover: "#131f36",
  border: "rgba(56,189,248,0.12)",
  borderStrong: "rgba(56,189,248,0.25)",
  text: "#e2e8f0",
  text2: "#64748b",
  text3: "#94a3b8",
  accent: "#38bdf8",
  accent2: "#0ea5e9",
  purple: "#a78bfa",
  pink: "#f472b6",
  green: "#34d399",
  yellow: "#fbbf24",
  danger: "#f87171",
  dangerBg: "rgba(248,113,113,0.1)",
  success: "#34d399",
  successBg: "rgba(52,211,153,0.1)",
  glow: "rgba(56,189,248,0.15)",
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#080c14;color:#e2e8f0;font-family:'Space Grotesk',sans-serif}
  ::-webkit-scrollbar{width:4px;height:4px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:rgba(56,189,248,0.2);border-radius:99px}
  ::-webkit-scrollbar-thumb:hover{background:rgba(56,189,248,0.4)}
  @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
  .shimmer{background:linear-gradient(90deg,transparent,rgba(56,189,248,0.1),transparent);background-size:200%;animation:shimmer 1.5s infinite}
  input,select,textarea{font-family:'Space Grotesk',sans-serif!important}
  input::placeholder{color:#475569}
  select option{background:#0d1421;color:#e2e8f0}
  button{font-family:'Space Grotesk',sans-serif!important}
  table{border-collapse:collapse}
`;

// ── SHARED STYLES ────────────────────────────────────────────────
const inp = (extra = {}) => ({
  width: "100%",
  padding: "10px 14px",
  borderRadius: 10,
  background: "rgba(15,26,46,0.8)",
  border: `1px solid ${T.border}`,
  color: T.text,
  fontSize: "0.875rem",
  outline: "none",
  transition: "border-color 0.2s",
  ...extra,
});

const btn = (bg = T.accent, extra = {}) => ({
  padding: "9px 18px",
  borderRadius: 10,
  border: "none",
  background: bg,
  color: bg === T.accent || bg === T.accent2 ? "#000" : "#fff",
  fontSize: "0.82rem",
  fontWeight: 700,
  cursor: "pointer",
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  transition: "all 0.15s",
  ...extra,
});

// ── BADGE ────────────────────────────────────────────────────────
function Badge({ val, size = "sm" }) {
  const map = {
    ENFANT: [T.pink, "rgba(244,114,182,0.12)"],
    PROFESSIONNEL: [T.yellow, "rgba(251,191,36,0.12)"],
    DEBUTANT: [T.green, "rgba(52,211,153,0.12)"],
    INTERMEDIAIRE: [T.accent, "rgba(56,189,248,0.12)"],
    EXPERT: [T.purple, "rgba(167,139,250,0.12)"],
    ADMIN: ["#c084fc", "rgba(192,132,252,0.12)"],
    video: [T.accent, "rgba(56,189,248,0.12)"],
    text: [T.green, "rgba(52,211,153,0.12)"],
    game: [T.yellow, "rgba(251,191,36,0.12)"],
    NORMAL: [T.purple, "rgba(167,139,250,0.12)"],
    FINAL: [T.danger, T.dangerBg],
    LOCAL: [T.text3, "rgba(148,163,184,0.1)"],
    GOOGLE: ["#ea4335", "rgba(234,67,53,0.12)"],
    GITHUB: [T.text, "rgba(226,232,240,0.1)"],
  };
  const [color, bg] = map[val] || [T.text2, "rgba(100,116,139,0.1)"];
  const fs = size === "xs" ? "0.65rem" : "0.72rem";
  return (
    <span style={{
      background: bg, color, padding: size === "xs" ? "1px 8px" : "3px 10px",
      borderRadius: 99, fontSize: fs, fontWeight: 700, letterSpacing: "0.02em",
      border: `1px solid ${color}22`, whiteSpace: "nowrap",
    }}>
      {val || "—"}
    </span>
  );
}

// ── MODAL ────────────────────────────────────────────────────────
function Modal({ title, onClose, children, wide = false }) {
  return (
    <div onClick={onClose} style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.8)", backdropFilter: "blur(6px)",
      zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: T.sidebar,
        border: `1px solid ${T.borderStrong}`,
        borderRadius: 20, padding: 28,
        width: "100%", maxWidth: wide ? 720 : 540,
        maxHeight: "88vh", overflowY: "auto",
        animation: "fadeUp 0.2s ease",
        boxShadow: `0 0 60px rgba(56,189,248,0.08)`,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <span style={{ fontWeight: 700, fontSize: "1rem", color: T.text }}>{title}</span>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.05)", border: `1px solid ${T.border}`,
            color: T.text2, fontSize: "0.9rem", cursor: "pointer",
            width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── CONFIRM MODAL ────────────────────────────────────────────────
// Remplace les confirm() natifs du navigateur par une modal stylée
function ConfirmModal({ message, icon = "🗑️", confirmLabel = "Confirmer", confirmColor = T.danger, confirmBg = "rgba(248,113,113,0.15)", onConfirm, onCancel }) {
  return (
    <div onClick={onCancel} style={{
      position: "fixed", inset: 0,
      background: "rgba(0,0,0,0.75)", backdropFilter: "blur(8px)",
      zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background: T.sidebar,
        border: `1px solid ${T.borderStrong}`,
        borderRadius: 20, padding: "32px 28px",
        width: "100%", maxWidth: 420,
        animation: "fadeUp 0.2s ease",
        boxShadow: `0 0 60px rgba(248,113,113,0.12)`,
        textAlign: "center",
      }}>
        {/* Icône */}
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: confirmBg, border: `1.5px solid ${confirmColor}33`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.6rem", margin: "0 auto 18px",
        }}>{icon}</div>

        {/* Message */}
        <p style={{
          color: T.text, fontSize: "0.92rem", fontWeight: 500,
          lineHeight: 1.6, marginBottom: 28,
        }}>{message}</p>

        {/* Boutons */}
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button
            onClick={onConfirm}
            style={{
              padding: "10px 24px", borderRadius: 10, border: `1px solid ${confirmColor}44`,
              background: confirmBg, color: confirmColor,
              fontSize: "0.88rem", fontWeight: 700, cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = confirmBg.replace("0.15", "0.28"); }}
            onMouseLeave={e => { e.currentTarget.style.background = confirmBg; }}
          >
            {confirmLabel}
          </button>
          <button
            onClick={onCancel}
            style={{
              padding: "10px 24px", borderRadius: 10, border: `1px solid ${T.border}`,
              background: "rgba(255,255,255,0.04)", color: T.text2,
              fontSize: "0.88rem", fontWeight: 600, cursor: "pointer",
              transition: "all 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

// ── FIELD ────────────────────────────────────────────────────────
function Field({ label, k, form, setForm, type = "text", opts, placeholder, required }) {
  const lbl = (
    <label style={{
      display: "block", color: T.text2, fontSize: "0.72rem",
      fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6,
    }}>
      {label}{required && <span style={{ color: T.danger, marginLeft: 3 }}>*</span>}
    </label>
  );
  return (
    <div style={{ marginBottom: 14 }}>
      {lbl}
      {opts ? (
        <select
          value={form[k] ?? ""}
          onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
          style={{ ...inp(), appearance: "none", backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2364748b' d='M6 8L1 3h10z'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center" }}
        >
          {opts.map(o => typeof o === "object"
            ? <option key={o.id} value={o.id}>{o.label}</option>
            : <option key={o} value={o}>{o}</option>)}
        </select>
      ) : type === "textarea" ? (
        <textarea
          value={form[k] ?? ""}
          placeholder={placeholder}
          onChange={e => setForm(f => ({ ...f, [k]: e.target.value }))}
          rows={3}
          style={{ ...inp(), resize: "vertical" }}
        />
      ) : (
        <input
          type={type}
          value={form[k] ?? ""}
          placeholder={placeholder}
          onChange={e => setForm(f => ({
            ...f,
            [k]: type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value,
          }))}
          style={inp()}
        />
      )}
    </div>
  );
}

// ── STAT CARD ────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, sub }) {
  return (
    <div style={{
      background: T.card,
      border: `1px solid ${T.border}`,
      borderRadius: 16, padding: "20px 22px",
      display: "flex", alignItems: "center", gap: 16,
      transition: "border-color 0.2s, transform 0.2s",
      cursor: "default",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = color + "44"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.transform = "none"; }}
    >
      <div style={{
        width: 50, height: 50, borderRadius: 14,
        background: color + "18", border: `1px solid ${color}30`,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: "1.4rem", flexShrink: 0,
      }}>{icon}</div>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: "1.9rem", fontWeight: 700, color: T.text, lineHeight: 1, fontFamily: "'JetBrains Mono', monospace" }}>
          {value ?? <span style={{ fontSize: "1.2rem", animation: "pulse 1.5s infinite" }}>...</span>}
        </div>
        <div style={{ fontSize: "0.75rem", color: T.text2, marginTop: 3 }}>{label}</div>
        {sub && <div style={{ fontSize: "0.68rem", color, marginTop: 2, fontWeight: 600 }}>{sub}</div>}
      </div>
    </div>
  );
}

// ── MINI BAR CHART ────────────────────────────────────────────────
function MiniBarChart({ data, labelKey, valueKey, color = T.accent, height = 120 }) {
  if (!data || !data.length) return <div style={{ textAlign: "center", padding: 24, color: T.text2, fontSize: "0.8rem" }}>Aucune donnée</div>;
  const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height, padding: "0 4px" }}>
      {data.map((d, i) => {
        const h = Math.max(4, ((d[valueKey] || 0) / max) * (height - 24));
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4, justifyContent: "flex-end" }}
            title={`${d[labelKey]}: ${d[valueKey]}`}>
            <div style={{ fontSize: "0.6rem", color, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{d[valueKey]}</div>
            <div style={{
              width: "100%", height: h, borderRadius: "4px 4px 2px 2px",
              background: `linear-gradient(to top, ${color}aa, ${color}44)`,
              border: `1px solid ${color}33`,
              transition: "height 0.4s ease",
            }} />
            <div style={{ fontSize: "0.55rem", color: T.text2, textAlign: "center", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%" }}>
              {String(d[labelKey]).replace(/^\d{4}-/, "")}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ── DATA TABLE ────────────────────────────────────────────────────
// deleteMode=true  → 🗑️ poubelle rouge  (Sessions, Cours, Quiz, Questions, Options)
// deleteMode=false → 🔒/🔓 cadenas       (Utilisateurs : block/unblock)
function DataTable({ cols, rows, onEdit, onDelete, onView, loading, deleteMode = false }) {
  if (loading) return (
    <div style={{ padding: "48px 0", display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <div style={{ width: 28, height: 28, borderRadius: "50%", border: `3px solid ${T.border}`, borderTopColor: T.accent, animation: "spin 0.8s linear infinite" }} />
      <span style={{ color: T.text2, fontSize: "0.8rem" }}>Chargement...</span>
    </div>
  );
  if (!rows.length) return (
    <div style={{ textAlign: "center", padding: "48px 0", color: T.text2, fontSize: "0.85rem" }}>
      <div style={{ fontSize: "2rem", marginBottom: 8 }}>📭</div>
      Aucune donnée
    </div>
  );
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.83rem" }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${T.border}` }}>
            {cols.map(c => (
              <th key={c.key} style={{
                padding: "10px 14px", textAlign: "left",
                color: T.text2, fontWeight: 600, fontSize: "0.68rem",
                textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap",
              }}>{c.label}</th>
            ))}
            <th style={{ padding: "10px 14px", color: T.text2, fontWeight: 600, fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.id ?? i}
              style={{ borderBottom: `1px solid rgba(56,189,248,0.05)`, transition: "background 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(56,189,248,0.04)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              {cols.map(c => (
                <td key={c.key} style={{
                  padding: "11px 14px", color: T.text,
                  maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {c.render ? c.render(row[c.key], row) : (
                    <span style={{ fontFamily: typeof row[c.key] === "number" ? "'JetBrains Mono', monospace" : "inherit" }}>
                      {String(row[c.key] ?? "—")}
                    </span>
                  )}
                </td>
              ))}
              <td style={{ padding: "11px 14px", whiteSpace: "nowrap", display: "flex", gap: 6, alignItems: "center" }}>
                {onView && (
                  <button onClick={() => onView(row)} style={btn("rgba(56,189,248,0.1)", { color: T.accent, padding: "5px 10px", fontSize: "0.75rem" })}>
                    👁
                  </button>
                )}
                {onEdit && (
                  <button onClick={() => onEdit(row)} style={btn("rgba(167,139,250,0.1)", { color: T.purple, padding: "5px 10px", fontSize: "0.75rem" })}>
                    ✏️
                  </button>
                )}
                {deleteMode ? (
                  /* ── POUBELLE : suppression contenu ── */
                  <button
                    onClick={() => onDelete(row)}
                    title="Supprimer définitivement"
                    style={btn(T.dangerBg, { color: T.danger, padding: "5px 10px", fontSize: "0.75rem", transition: "all 0.15s" })}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(248,113,113,0.25)"; e.currentTarget.style.transform = "scale(1.1)"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = T.dangerBg; e.currentTarget.style.transform = "scale(1)"; }}
                  >
                    🗑️
                  </button>
                ) : (
                  /* ── CADENAS : block/unblock utilisateur ── */
                  <button
                    onClick={() => onDelete(row)}
                    title={row.actif === false ? "Réactiver l'utilisateur" : "Désactiver l'utilisateur"}
                    style={btn(
                      row.actif === false ? "rgba(52,211,153,0.1)" : T.dangerBg,
                      { color: row.actif === false ? T.success : T.danger, padding: "5px 10px", fontSize: "0.75rem" }
                    )}
                  >
                    {row.actif === false ? "🔓" : "🔒"}
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── SEARCH + FILTER BAR ──────────────────────────────────────────
function SearchBar({ search, setSearch, filters, children }) {
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
      <div style={{ position: "relative", flex: "1 1 200px", minWidth: 180 }}>
        <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: T.text2, fontSize: "0.9rem" }}>🔍</span>
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Rechercher..."
          style={{ ...inp({ paddingLeft: 36 }) }}
        />
      </div>
      {filters}
      {children}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// SECTIONS
// ─────────────────────────────────────────────────────────────────


// ── TOAST NOTIFICATION SYSTEM ────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{
      position: "fixed", top: 24, right: 24, zIndex: 9999,
      display: "flex", flexDirection: "column", gap: 10,
      pointerEvents: "none",
    }}>
      {toasts.map(t => {
        const isSuccess = t.type === "success";
        const isError   = t.type === "error";
        const bg      = isSuccess ? "linear-gradient(135deg,#22c55e,#16a34a)"
                      : isError   ? "linear-gradient(135deg,#ef4444,#b91c1c)"
                      :             "linear-gradient(135deg,#38bdf8,#0ea5e9)";
        const icon    = isSuccess ? "✅" : isError ? "❌" : "ℹ️";
        return (
          <div key={t.id} style={{
            background: bg, color: "#fff",
            padding: "14px 22px", borderRadius: 14,
            boxShadow: isSuccess ? "0 8px 32px rgba(34,197,94,0.35)"
                     : isError   ? "0 8px 32px rgba(239,68,68,0.35)"
                     :             "0 8px 32px rgba(56,189,248,0.35)",
            fontWeight: 600, fontSize: "0.92rem",
            display: "flex", alignItems: "center", gap: 10,
            animation: "fadeUp 0.3s ease",
            pointerEvents: "auto",
            minWidth: 260, maxWidth: 380,
          }}>
            <span style={{ fontSize: "1.2rem" }}>{icon}</span>
            {t.message}
          </div>
        );
      })}
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = (message, type = "success", duration = 3200) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
  };
  const success = (msg) => show(msg, "success");
  const error   = (msg) => show(msg, "error");
  return { toasts, success, error, show };
}

// ── OVERVIEW ─────────────────────────────────────────────────────
function OverviewSection({ filters = {} }) {
  const [stats, setStats] = useState(null);
  const [byProfil, setByProfil] = useState([]);
  const [inscriptions, setInscriptions] = useState([]);
  const [scoresParMois, setScoresParMois] = useState([]);
  const [sessionsCompletion, setSessionsCompletion] = useState([]);
  const [scoresParNiveau, setScoresParNiveau] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  const { profil = "ALL", niveau = "ALL", periode = "ALL" } = filters;

  // Helper: filter users by profil + niveau
  const filterUsers = (users) => users.filter(u =>
    (profil === "ALL" || u.profil === profil) &&
    (niveau === "ALL" || u.niveau === niveau)
  );

  // Helper: filter by periode (date field)
  const filterByPeriode = (items, dateField = "label") => {
    if (periode === "ALL") return items;
    const now = new Date();
    const days = periode === "7d" ? 7 : periode === "30d" ? 30 : 90;
    const cutoff = new Date(now.getTime() - days * 86400000);
    return items.filter(item => {
      const d = new Date(item[dateField] || item.mois || "");
      return d >= cutoff;
    });
  };

  useEffect(() => {
    adminApi("/api/admin/stats/overview").then(setStats).catch(() => {});
    adminApiList("/api/admin/stats/users/by-profil").then(setByProfil).catch(() => {});
    adminApiList("/api/admin/stats/users/inscriptions-par-mois").then(d => setInscriptions(d.slice(-8))).catch(() => {});
    adminApiList("/api/admin/stats/quiz/scores-par-mois").then(d => setScoresParMois(d.slice(-8))).catch(() => {});
    adminApiList("/api/admin/stats/sessions/completion").then(d => setSessionsCompletion(d.slice(0, 6))).catch(() => {});
    adminApiList("/api/admin/stats/quiz/scores-par-niveau").then(setScoresParNiveau).catch(() => {});
    adminApiList("/api/admin/stats/users").then(setAllUsers).catch(() => {});
  }, []);

  // Filtered derived values
  const filteredUsers = filterUsers(allUsers);
  const filteredInscriptions = filterByPeriode(inscriptions);
  const filteredScoresParMois = filterByPeriode(scoresParMois);

  const avgScoreDisplay = stats?.avgScore != null
    ? `${parseFloat(stats.avgScore).toFixed(1)}%`
    : null;

  const KpiCard = ({ icon, label, value, color, trend, trendUp = true, sub }) => (
    <div style={{
      background: T.card, border: `1px solid ${T.border}`, borderRadius: 14,
      padding: "16px 18px", position: "relative", overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(to right, ${color}, ${color}44)`, borderRadius: "14px 14px 0 0" }} />
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <span style={{ fontSize: "0.62rem", fontWeight: 700, color: T.text2, textTransform: "uppercase", letterSpacing: "0.1em", lineHeight: 1.4, maxWidth: "70%" }}>{label}</span>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.95rem", flexShrink: 0 }}>{icon}</div>
      </div>
      <div style={{ fontSize: "1.9rem", fontWeight: 800, color: T.text, lineHeight: 1, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "-0.03em", marginBottom: 10 }}>
        {value ?? <span style={{ fontSize: "1rem", color: T.text2, animation: "pulse 1.5s infinite" }}>…</span>}
      </div>
      <div style={{ height: 1, background: T.border, marginBottom: 8 }} />
      {trend
        ? <span style={{ fontSize: "0.7rem", fontWeight: 700, color: trendUp ? T.green : T.danger, display: "flex", alignItems: "center", gap: 4 }}>
            {trendUp ? "↑" : "↓"} {trend}
          </span>
        : sub
          ? <span style={{ fontSize: "0.7rem", color: T.text2 }}>{sub}</span>
          : null}
    </div>
  );

  const chartCard = (title, icon, children) => (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "20px 22px" }}>
      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: T.text2, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
        <span>{icon}</span>{title}
      </div>
      {children}
    </div>
  );

  const totalUsers = stats?.totalUsers || 0;
  const enfants = stats?.enfants || 0;
  const pros = stats?.professionnels || 0;

  // filtered display values
  const displayUserCount = (profil !== "ALL" || niveau !== "ALL") && allUsers.length > 0
    ? filteredUsers.length
    : stats?.totalUsers;

  const filterLabel = [
    profil !== "ALL" ? (profil === "ENFANT" ? "👶 Enfants" : "💼 Pros") : null,
    niveau !== "ALL" ? ({ DEBUTANT: "🌱 Débutant", INTERMEDIAIRE: "⚡ Intermédiaire", EXPERT: "🔥 Expert" }[niveau]) : null,
    periode !== "ALL" ? ({ "7d": "7j", "30d": "30j", "90d": "3 mois" }[periode]) : null,
  ].filter(Boolean).join(" · ");

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      {/* Active filter banner */}
      {filterLabel && (
        <div style={{
          background: T.accent + "12", border: `1px solid ${T.accent}33`,
          borderRadius: 8, padding: "6px 14px", marginBottom: 14,
          fontSize: "0.75rem", color: T.accent, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 6,
        }}>
          <span>🔍</span> Filtre actif : {filterLabel}
          <span style={{ color: T.text2, fontWeight: 400 }}>— Les données affichées sont filtrées</span>
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 14 }}>
        <KpiCard icon="👥" label="Utilisateurs totaux" value={displayUserCount} color={T.accent}
          trend={stats?.newUsersToday ? `+${stats.newUsersToday} aujourd'hui` : null} trendUp={true}
          sub={filterLabel || "Tous profils"} />
        <KpiCard icon="📚" label="Sessions de cours" value={stats?.totalSessions} color={T.green}
          sub={stats?.totalCours ? `${stats.totalCours} cours publiés` : "Contenu disponible"} />
        <KpiCard icon="🎯" label="Quiz disponibles" value={stats?.totalQuizzes} color={T.purple}
          sub={stats?.totalQuestions ? `${stats.totalQuestions} questions` : "Évaluations"} />
        <KpiCard icon="📊" label="Score moyen global" value={avgScoreDisplay} color={T.yellow}
          sub="Moyenne de tous les quiz" trendUp={parseFloat(stats?.avgScore || 0) >= 50} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
        <KpiCard icon="👶" label="Apprenants enfants" value={enfants} color={T.pink}
          trend={totalUsers ? `${Math.round((enfants / totalUsers) * 100)}% des utilisateurs` : null} trendUp={true} />
        <KpiCard icon="💼" label="Apprenants professionnels" value={pros} color={T.yellow}
          trend={totalUsers ? `${Math.round((pros / totalUsers) * 100)}% des utilisateurs` : null} trendUp={true} />
        <KpiCard icon="📖" label="Cours publiés" value={stats?.totalCours} color={T.accent2}
          sub={stats?.totalSessions ? `Dans ${stats.totalSessions} sessions` : "Contenu"} />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 16, marginBottom: 16 }}>
        {chartCard("Inscriptions par mois", "📅",
          <MiniBarChart data={filteredInscriptions} labelKey="label" valueKey="count" color={T.accent} />
        )}
        {chartCard("Scores moyens par mois", "📈",
          <MiniBarChart data={filteredScoresParMois} labelKey="label" valueKey="scoreMoyen" color={T.green} />
        )}
        {chartCard("Répartition par profil", "🥧",
          byProfil.length ? (
            <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
              {byProfil.map(p => {
                const col = p.profil === "ENFANT" ? T.pink : T.yellow;
                const total = byProfil.reduce((a, b) => a + Number(b.count), 0);
                const pct = total ? Math.round(Number(p.count) / total * 100) : 0;
                return (
                  <div key={p.profil} style={{ flex: 1, textAlign: "center" }}>
                    <div style={{ fontSize: "2rem", fontWeight: 700, color: col, fontFamily: "'JetBrains Mono', monospace" }}>{pct}%</div>
                    <Badge val={p.profil} />
                    <div style={{ fontSize: "0.72rem", color: T.text2, marginTop: 4 }}>{p.count} users</div>
                  </div>
                );
              })}
            </div>
          ) : <div style={{ color: T.text2, fontSize: "0.8rem", textAlign: "center", padding: 16 }}>...</div>
        )}
        {chartCard("Scores par niveau", "🏆",
          scoresParNiveau.length ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {scoresParNiveau.map(n => {
                const col = n.niveau === "EXPERT" ? T.purple : n.niveau === "INTERMEDIAIRE" ? T.accent : T.green;
                const pct = Math.min(100, Math.round(n.scoreMoyen || 0));
                return (
                  <div key={n.niveau}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <Badge val={n.niveau} size="xs" />
                      <span style={{ fontSize: "0.72rem", color: col, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{parseFloat(n.scoreMoyen || 0).toFixed(1)}%</span>
                    </div>
                    <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.06)" }}>
                      <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: `linear-gradient(to right, ${col}88, ${col})`, transition: "width 0.6s ease" }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <div style={{ color: T.text2, fontSize: "0.8rem", textAlign: "center", padding: 16 }}>...</div>
        )}
      </div>

    </div>
  );
}

// ── USERS SECTION ─────────────────────────────────────────────────

function UsersSection() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterProfil, setFilterProfil] = useState("");
  const [filterNiveau, setFilterNiveau] = useState("");
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [viewUser, setViewUser] = useState(null);
  const [progression, setProgression] = useState([]);

  // ── Nouvel état pour la modal de blocage ──
  const [blockTarget, setBlockTarget] = useState(null); // user à bloquer
  const [blockDays, setBlockDays] = useState("");       // "" = indéfini

  // ── État pour la modal de confirmation réactivation ──
  const [reactivateTarget, setReactivateTarget] = useState(null);

  const { toasts, success: toastSuccess, error: toastError } = useToast();

  const EMPTY = { prenom: "", nom: "", email: "", password: "", age: "", profession: "", profil: "ENFANT", niveau: "DEBUTANT", role: "ENFANT" };

  const load = useCallback(() => {
    setLoading(true);
    adminApiList("/api/admin/stats/users").then(d => { setRows(d); setLoading(false); }).catch(() => setLoading(false));
    adminApiList("/api/admin/stats/progression").then(setProgression).catch(() => {});
  }, []);

  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    const matchQ = !q || [r.email, r.prenom, r.nom, r.profil, r.niveau, r.profession].some(v => String(v || "").toLowerCase().includes(q));
    const matchP = !filterProfil || r.profil === filterProfil;
    const matchN = !filterNiveau || r.niveau === filterNiveau;
    return matchQ && matchP && matchN;
  });

  const saveUser = async () => {
    try {
      if (creating) {
        await adminApi("/api/users/register", { method: "POST", body: JSON.stringify(form) });
      } else {
        await adminApi("/api/users", { method: "PUT", body: JSON.stringify({ id: form.id, prenom: form.prenom, nom: form.nom, email: form.email, age: form.age ? Number(form.age) : null, profession: form.profession, profil: form.profil || null, niveau: form.niveau || null, role: form.role }) });
      }
      setEditing(null); setCreating(false); load();
      toastSuccess(creating ? "✨ Utilisateur créé avec succès !" : "📝 Utilisateur mis à jour avec succès !");
    } catch (e) { toastError(creating ? "❌ Création échouée : " + e.message : "❌ Mise à jour échouée : " + e.message); }
  };

  // ── Ouvre la modal de blocage ou débloque directement ──
  const toggleUser = (row) => {
  if (row.actif === false) {
    setReactivateTarget(row);
  } else {
    setBlockDays("");
    setBlockTarget(row);
  }
};

  // ── Confirme le blocage avec la durée choisie ──
  const confirmBlock = async () => {
    if (!blockTarget) return;
    const days = blockDays.trim() === "" ? null : parseInt(blockDays);
    if (blockDays.trim() !== "" && (isNaN(days) || days <= 0)) {
      alert("Entrez un nombre de jours valide (ex: 7) ou laissez vide pour bloquer indéfiniment.");
      return;
    }
    try {
      const url = days != null
        ? `/api/admin/users/${blockTarget.id}/block?days=${days}`
        : `/api/admin/users/${blockTarget.id}/block`;
      await adminApi(url, { method: "PUT" });
      setBlockTarget(null);
      setBlockDays("");
      load();
      toastSuccess("🔒 Utilisateur bloqué avec succès !");
    } catch (e) {
      toastError("❌ Blocage échoué : " + e.message);
    }
  };

  const getUserProg = (userId) => progression.find(p => p.userId == userId);

  const cols = [
    { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>#{v}</span> },
    { key: "prenom", label: "Prénom" },
    { key: "nom", label: "Nom" },
    { key: "email", label: "Email", render: (v, row) => <span style={{ color: row.actif === false ? T.danger : T.accent, fontSize: "0.8rem", opacity: row.actif === false ? 0.6 : 1 }}>{v}</span> },
    { key: "profil", label: "Profil", render: v => <Badge val={v} /> },
    { key: "niveau", label: "Niveau", render: v => <Badge val={v} /> },
    { key: "provider", label: "Auth", render: v => <Badge val={v || "LOCAL"} size="xs" /> },
    { key: "dateCrea", label: "Inscrit le", render: v => v ? <span style={{ color: T.text2, fontSize: "0.75rem" }}>{new Date(v).toLocaleDateString("fr-FR")}</span> : "—" },
    {
      key: "actif", label: "Statut", render: (v, row) => (
        <span style={{
          background: v === false ? T.dangerBg : "rgba(52,211,153,0.1)",
          color: v === false ? T.danger : T.success,
          padding: "3px 10px", borderRadius: 99, fontSize: "0.7rem", fontWeight: 700,
          border: `1px solid ${v === false ? T.danger : T.success}22`,
          whiteSpace: "nowrap",
        }}>
          {v === false
            ? (row.blockedUntil ? `🔒 jusqu'au ${new Date(row.blockedUntil).toLocaleDateString("fr-FR")}` : "🔒 Bloqué")
            : "✓ Actif"}
        </span>
      )
    },
  ];

  const filterBar = (
    <>
      <select value={filterProfil} onChange={e => setFilterProfil(e.target.value)} style={{ ...inp({ width: 150 }), appearance: "none" }}>
        <option value="">Tous profils</option>
        <option value="ENFANT">Enfant</option>
        <option value="PROFESSIONNEL">Pro</option>
        <option value="ADMIN">Admin</option>
      </select>
      <select value={filterNiveau} onChange={e => setFilterNiveau(e.target.value)} style={{ ...inp({ width: 160 }), appearance: "none" }}>
        <option value="">Tous niveaux</option>
        <option value="DEBUTANT">Débutant</option>
        <option value="INTERMEDIAIRE">Intermédiaire</option>
        <option value="EXPERT">Expert</option>
      </select>
    </>
  );

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>

      <Toast toasts={toasts} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))", gap: 12, marginBottom: 20 }}>
        <StatCard icon="👥" label="Total" value={rows.length} color={T.accent} />
        <StatCard icon="👶" label="Enfants" value={rows.filter(r => r.profil === "ENFANT").length} color={T.pink} />
        <StatCard icon="💼" label="Pros" value={rows.filter(r => r.profil === "PROFESSIONNEL").length} color={T.yellow} />
        <StatCard icon="🛡️" label="Admins" value={rows.filter(r => r.role === "ADMIN").length} color={T.purple} />
        <StatCard icon="🔒" label="Bloqués" value={rows.filter(r => r.actif === false).length} color={T.danger} />
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <SearchBar search={search} setSearch={setSearch} filters={filterBar} />
      </div>

      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden", marginBottom: 8 }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: "0.72rem", color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {filtered.length} utilisateur{filtered.length !== 1 ? "s" : ""}
          </span>
          {(search || filterProfil || filterNiveau) && (
            <button onClick={() => { setSearch(""); setFilterProfil(""); setFilterNiveau(""); }}
              style={{ background: "none", border: "none", color: T.accent, fontSize: "0.75rem", cursor: "pointer" }}>
              Effacer filtres ✕
            </button>
          )}
        </div>
        <DataTable cols={cols} rows={filtered} loading={loading}
          onView={r => setViewUser(r)}
          onEdit={r => { setEditing(r); setForm({ ...r }); setCreating(false); }}
          onDelete={toggleUser}
        />
      </div>

      {/* ── MODAL BLOCAGE AVEC DURÉE ── */}
      {blockTarget && (
        <Modal title={`🔒 Bloquer — ${blockTarget.prenom || ""} ${blockTarget.nom || blockTarget.email}`} onClose={() => setBlockTarget(null)}>
          <p style={{ color: T.text3, fontSize: "0.85rem", marginBottom: 20, lineHeight: 1.6 }}>
            L'utilisateur ne pourra plus se connecter pendant la durée du blocage.
            Laissez le champ vide pour un blocage <strong style={{ color: T.danger }}>indéfini</strong>.
          </p>

          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 8 }}>
              Durée du blocage (en jours)
            </label>
            <input
              type="number"
              min="1"
              value={blockDays}
              onChange={e => setBlockDays(e.target.value)}
              placeholder="Ex: 7  —  laisser vide = indéfini"
              style={inp()}
            />
            {blockDays && !isNaN(parseInt(blockDays)) && parseInt(blockDays) > 0 && (
              <div style={{ marginTop: 8, fontSize: "0.78rem", color: T.yellow }}>
                📅 Débloqué automatiquement le {new Date(Date.now() + parseInt(blockDays) * 86400000).toLocaleDateString("fr-FR")}
              </div>
            )}
            {!blockDays && (
              <div style={{ marginTop: 8, fontSize: "0.78rem", color: T.danger }}>
                ⚠️ Blocage indéfini — l'admin devra manuellement réactiver le compte
              </div>
            )}
          </div>

          {/* Boutons rapides */}
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
            {[1, 3, 7, 14, 30].map(d => (
              <button key={d} onClick={() => setBlockDays(String(d))} style={{
                ...btn(blockDays === String(d) ? T.danger : "rgba(248,113,113,0.08)", {
                  color: T.danger, padding: "5px 14px", fontSize: "0.78rem",
                  border: `1px solid ${T.danger}33`,
                })
              }}>
                {d} jour{d > 1 ? "s" : ""}
              </button>
            ))}
            <button onClick={() => setBlockDays("")} style={{
              ...btn(blockDays === "" ? T.dangerBg : "rgba(255,255,255,0.04)", {
                color: blockDays === "" ? T.danger : T.text2, padding: "5px 14px", fontSize: "0.78rem",
                border: `1px solid ${blockDays === "" ? T.danger : T.border}`,
              })
            }}>
              Indéfini
            </button>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={confirmBlock} style={btn(T.dangerBg, { color: T.danger })}>
              🔒 Confirmer le blocage
            </button>
            <button onClick={() => setBlockTarget(null)} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>
              ✕ Annuler
            </button>
          </div>
        </Modal>
      )}

      {/* ── MODAL CONFIRMATION RÉACTIVATION ── */}
      {reactivateTarget && (
        <ConfirmModal
          icon="🔓"
          message={`Réactiver le compte de ${reactivateTarget.prenom || ""} ${reactivateTarget.nom || reactivateTarget.email} ?`}
          confirmLabel="🔓 Réactiver"
          confirmColor={T.success}
          confirmBg="rgba(52,211,153,0.15)"
          onConfirm={() => {
            adminApi(`/api/admin/users/${reactivateTarget.id}/unblock`, { method: "PUT" })
              .then(() => { load(); toastSuccess("🔓 Utilisateur réactivé avec succès !"); })
              .catch(e => toastError("❌ Réactivation échouée : " + e.message));
            setReactivateTarget(null);
          }}
          onCancel={() => setReactivateTarget(null)}
        />
      )}

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvel Utilisateur" : `✏️ Modifier — ${editing.email}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Prénom" k="prenom" form={form} setForm={setForm} required />
            <Field label="Nom" k="nom" form={form} setForm={setForm} />
          </div>
          <Field label="Email" k="email" form={form} setForm={setForm} type="email" required />
          {creating && <Field label="Mot de passe" k="password" form={form} setForm={setForm} type="password" required />}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Âge" k="age" form={form} setForm={setForm} type="number" />
            <Field label="Profession" k="profession" form={form} setForm={setForm} />
            <Field label="Profil" k="profil" form={form} setForm={setForm} opts={["ENFANT", "PROFESSIONNEL"]} />
            <Field label="Niveau" k="niveau" form={form} setForm={setForm} opts={["DEBUTANT", "INTERMEDIAIRE", "EXPERT"]} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={saveUser} style={btn(T.accent)}>💾 {creating ? "Créer" : "Modifier"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}

      {viewUser && (() => {
        const prog = getUserProg(viewUser.id);
        return (
          <Modal title={`👤 ${viewUser.prenom} ${viewUser.nom}`} onClose={() => setViewUser(null)}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                ["Email", viewUser.email],
                ["Profil", <Badge val={viewUser.profil} />],
                ["Niveau", <Badge val={viewUser.niveau} />],
                ["Âge", viewUser.age ?? "—"],
                ["Profession", viewUser.profession || "—"],
                ["Auth", <Badge val={viewUser.provider || "LOCAL"} size="xs" />],
                ["Inscrit le", viewUser.dateCrea ? new Date(viewUser.dateCrea).toLocaleDateString("fr-FR") : "—"],
                ["Statut", viewUser.actif === false
                  ? <span style={{ color: T.danger, fontWeight: 700 }}>
                      🔒 Bloqué{viewUser.blockedUntil ? ` jusqu'au ${new Date(viewUser.blockedUntil).toLocaleDateString("fr-FR")}` : " (indéfini)"}
                    </span>
                  : <span style={{ color: T.success, fontWeight: 700 }}>✓ Actif</span>
                ],
              ].map(([label, val]) => (
                <div key={label} style={{ background: "rgba(255,255,255,0.03)", borderRadius: 10, padding: "10px 14px", border: `1px solid ${T.border}` }}>
                  <div style={{ fontSize: "0.65rem", color: T.text2, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 4 }}>{label}</div>
                  <div style={{ fontSize: "0.85rem", color: T.text }}>{val}</div>
                </div>
              ))}
            </div>
            {prog && (
              <div style={{ background: "rgba(56,189,248,0.06)", border: `1px solid ${T.border}`, borderRadius: 12, padding: "14px 16px" }}>
                <div style={{ fontSize: "0.72rem", color: T.accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>📊 Progression</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: 700, color: T.accent, fontFamily: "'JetBrains Mono', monospace" }}>{prog.nbQuizzes}</div>
                    <div style={{ fontSize: "0.7rem", color: T.text2 }}>Quiz passés</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: 700, color: T.green, fontFamily: "'JetBrains Mono', monospace" }}>{prog.scoreMoyen}%</div>
                    <div style={{ fontSize: "0.7rem", color: T.text2 }}>Score moyen</div>
                  </div>
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "1.5rem", fontWeight: 700, color: T.yellow, fontFamily: "'JetBrains Mono', monospace" }}>{prog.meilleurScore}%</div>
                    <div style={{ fontSize: "0.7rem", color: T.text2 }}>Meilleur score</div>
                  </div>
                </div>
              </div>
            )}
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
              <button onClick={() => { setViewUser(null); setEditing(viewUser); setForm({ ...viewUser }); setCreating(false); }} style={btn(T.purple)}>
                ✏️ Modifier
              </button>
              <button onClick={() => { setViewUser(null); toggleUser(viewUser); }} style={btn(
                viewUser.actif === false ? "rgba(52,211,153,0.1)" : T.dangerBg,
                { color: viewUser.actif === false ? T.success : T.danger }
              )}>
                {viewUser.actif === false ? "🔓 Réactiver" : "🔒 Bloquer"}
              </button>
              <button onClick={() => setViewUser(null)} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>Fermer</button>
            </div>
          </Modal>
        );
      })()}
    </div>
  );
}

// ── SESSIONS SECTION ──────────────────────────────────────────────
function SessionsSection() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");
  const [filterNiveau, setFilterNiveau] = useState("");
  const [filterProfil, setFilterProfil] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null); // { row, message }
  const { toasts, success: toastSuccess, error: toastError } = useToast();
  const EMPTY = { title: "", description: "", niveau: "DEBUTANT", profil: "ENFANT", badge: "🥉", emoji: "📚", accentColor: "#38bdf8", tag: "", xp: 100, ordre: 0 };

  const load = useCallback(() => {
    setLoading(true);
    adminApiList("/api/admin/sessions").then(d => { setRows(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    return (!q || [r.title, r.tag, r.description].some(v => String(v || "").toLowerCase().includes(q)))
      && (!filterNiveau || r.niveau === filterNiveau)
      && (!filterProfil || r.profil === filterProfil);
  });

  const save = async () => {
    try {
      if (creating) await adminApi("/api/admin/sessions", { method: "POST", body: JSON.stringify(form) });
      else await adminApi("/api/admin/sessions", { method: "PUT", body: JSON.stringify({ ...form, id: editing.id }) });
      setEditing(null); setCreating(false); load();
      toastSuccess(creating ? "✨ Session ajoutée avec succès !" : "📝 Session mise à jour avec succès !");
    } catch (e) { toastError(creating ? "❌ Ajout échoué : " + e.message : "❌ Mise à jour échouée : " + e.message); }
  };

  const del = (row) => setConfirmTarget({ row, message: `Supprimer la session « ${row.title} » et tout son contenu ?` });
  const doDelete = async () => {
    try { await adminApi(`/api/admin/sessions/${confirmTarget.row.id}`, { method: "DELETE" }); load(); toastSuccess("🗑️ Session supprimée avec succès !"); }
    catch { toastError("❌ Suppression échouée."); }
    setConfirmTarget(null);
  };

  const cols = [
    { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>#{v}</span> },
    { key: "emoji", label: "", render: v => <span style={{ fontSize: "1.3rem" }}>{v}</span> },
    { key: "title", label: "Titre" },
    { key: "niveau", label: "Niveau", render: v => <Badge val={v} /> },
    { key: "profil", label: "Profil", render: v => <Badge val={v} /> },
    { key: "xp", label: "XP", render: v => <span style={{ color: T.yellow, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>⭐ {v}</span> },
    { key: "tag", label: "Tag", render: v => v ? <span style={{ color: T.text3, fontSize: "0.78rem" }}>#{v}</span> : "—" },
    { key: "ordre", label: "Ordre", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>{v}</span> },
  ];

  const filterBar = (
    <>
      <select value={filterNiveau} onChange={e => setFilterNiveau(e.target.value)} style={{ ...inp({ width: 150 }), appearance: "none" }}>
        <option value="">Tous niveaux</option>
        {["DEBUTANT", "INTERMEDIAIRE", "EXPERT"].map(n => <option key={n} value={n}>{n}</option>)}
      </select>
      <select value={filterProfil} onChange={e => setFilterProfil(e.target.value)} style={{ ...inp({ width: 140 }), appearance: "none" }}>
        <option value="">Tous profils</option>
        {["ENFANT", "PROFESSIONNEL"].map(p => <option key={p} value={p}>{p}</option>)}
      </select>
    </>
  );

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      <Toast toasts={toasts} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <SearchBar search={search} setSearch={setSearch} filters={filterBar} />
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btn(T.accent)}>
          ＋ Nouvelle session
        </button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontSize: "0.72rem", color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {filtered.length} session{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>
        <DataTable cols={cols} rows={filtered} loading={loading} deleteMode={true}
          onEdit={r => { setEditing(r); setForm({ ...r }); setCreating(false); }} onDelete={del} />
      </div>

      {confirmTarget && (
        <ConfirmModal
          icon="🗑️"
          message={confirmTarget.message}
          confirmLabel="🗑️ Supprimer"
          confirmColor={T.danger}
          confirmBg="rgba(248,113,113,0.15)"
          onConfirm={doDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Session" : `✏️ Session — ${editing.title}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <Field label="Titre" k="title" form={form} setForm={setForm} required />
          <Field label="Description" k="description" form={form} setForm={setForm} type="textarea" placeholder="Description de la session..." />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Niveau" k="niveau" form={form} setForm={setForm} opts={["DEBUTANT", "INTERMEDIAIRE", "EXPERT"]} />
            <Field label="Profil" k="profil" form={form} setForm={setForm} opts={["ENFANT", "PROFESSIONNEL"]} />
            <Field label="Emoji" k="emoji" form={form} setForm={setForm} placeholder="📚" />
            <Field label="Badge" k="badge" form={form} setForm={setForm} opts={["🥉", "🥈", "🥇", "⭐", "🏆"]} />
            <Field label="Tag compétence" k="tag" form={form} setForm={setForm} placeholder="ex: cybersécurité" />
            <Field label="Couleur hex" k="accentColor" form={form} setForm={setForm} placeholder="#38bdf8" />
            <Field label="XP" k="xp" form={form} setForm={setForm} type="number" />
            <Field label="Ordre d'affichage" k="ordre" form={form} setForm={setForm} type="number" />
          </div>
          {form.type === "text" && (
            <div style={{ marginTop: 12 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: ".06em", display: "block", marginBottom: 6 }}>Contenu (texte / HTML)</label>
              <textarea
                value={form.content || ""}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="Contenu du cours en texte ou HTML..."
                rows={8}
                style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: 8, color: "#e2e8f0", fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none" }}
              />
            </div>
          )}
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btn(T.accent)}>💾 {creating ? "Créer" : "Modifier"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── COURS SECTION ─────────────────────────────────────────────────
function CoursSection() {
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterSession, setFilterSession] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { toasts, success: toastSuccess, error: toastError } = useToast();
  const EMPTY = { title: "", type: "video", description: "", xp: 40, ordre: 0, duration: "5 min", videoUrl: "", content: "", sessionId: "" };

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      adminApiList("/api/admin/courses"),
      adminApiList("/api/admin/sessions"),
    ]).then(([c, s]) => { setRows(c); setSessions(s); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    return (!q || [r.title, r.description].some(v => String(v || "").toLowerCase().includes(q)))
      && (!filterType || r.type === filterType)
      && (!filterSession || String(r.session?.id) === filterSession);
  });

  const save = async () => {
    try {
      const payload = {
        ...form,
        session: form.sessionId ? { id: Number(form.sessionId) } : null,
        // Pour type "video"/"game" : videoUrl est dans form.videoUrl
        // Pour type "text" : content est dans form.content
        videoUrl: (form.type === "video" || form.type === "game") ? (form.videoUrl || "") : null,
        content:  form.type === "text" ? (form.content || "") : null,
      };
      if (creating) await adminApi("/api/admin/courses", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi("/api/admin/courses", { method: "PUT", body: JSON.stringify({ ...payload, id: editing.id }) });
      setEditing(null); setCreating(false); load();
      toastSuccess(creating ? "✨ Cours ajouté avec succès !" : "📝 Cours mis à jour avec succès !");
    } catch (e) { toastError(creating ? "❌ Ajout échoué : " + e.message : "❌ Mise à jour échouée : " + e.message); }
  };

  const del = (row) => setConfirmTarget({ row, message: `Supprimer le cours « ${row.title} » ?` });
  const doDelete = async () => {
    try { await adminApi(`/api/admin/courses/${confirmTarget.row.id}`, { method: "DELETE" }); load(); toastSuccess("🗑️ Cours supprimé avec succès !"); }
    catch { toastError("❌ Suppression échouée."); }
    setConfirmTarget(null);
  };

  const cols = [
    { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>#{v}</span> },
    { key: "title", label: "Titre" },
    { key: "type", label: "Type", render: v => <Badge val={v} /> },
    { key: "xp", label: "XP", render: v => <span style={{ color: T.yellow, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>⭐ {v}</span> },
    { key: "duration", label: "Durée", render: v => <span style={{ color: T.text2, fontSize: "0.8rem" }}>⏱ {v}</span> },
    { key: "session", label: "Session", render: v => v?.title ? <span style={{ color: T.purple }}>{v.title.substring(0, 22)}</span> : "—" },
    { key: "ordre", label: "Ordre", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>{v}</span> },
  ];

  const sessionOpts = [{ id: "", label: "— Choisir —" }, ...sessions.map(s => ({ id: s.id, label: `#${s.id} ${s.title?.substring(0, 24)}` }))];
  const sessionFilterOpts = sessions.map(s => ({ value: String(s.id), label: `${s.title?.substring(0, 20)}` }));

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      <Toast toasts={toasts} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <SearchBar search={search} setSearch={setSearch} filters={
          <>
            <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{ ...inp({ width: 130 }), appearance: "none" }}>
              <option value="">Tous types</option>
              <option value="video">Vidéo</option>
              <option value="text">Texte</option>
              <option value="game">Jeu</option>
            </select>
            <select value={filterSession} onChange={e => setFilterSession(e.target.value)} style={{ ...inp({ width: 180 }), appearance: "none" }}>
              <option value="">Toutes sessions</option>
              {sessionFilterOpts.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </>
        } />
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btn(T.accent)}>
          ＋ Nouveau cours
        </button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontSize: "0.72rem", color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {filtered.length} cours
          </span>
        </div>
        <DataTable cols={cols} rows={filtered} loading={loading} deleteMode={true}
          onEdit={r => { setEditing(r); setForm({ ...r, videoUrl: r.videoUrl || r.url || "", content: r.content || "", sessionId: r.session?.id || "" }); setCreating(false); }} onDelete={del} />
      </div>

      {confirmTarget && (
        <ConfirmModal
          icon="🗑️"
          message={confirmTarget.message}
          confirmLabel="🗑️ Supprimer"
          confirmColor={T.danger}
          confirmBg="rgba(248,113,113,0.15)"
          onConfirm={doDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouveau Cours" : `✏️ Cours — ${editing.title}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <Field label="Titre" k="title" form={form} setForm={setForm} required />
          <Field label="Description" k="description" form={form} setForm={setForm} type="textarea" />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Type" k="type" form={form} setForm={setForm} opts={["video", "text", "game"]} />
            <Field label="Session" k="sessionId" form={form} setForm={setForm} opts={sessionOpts} />
            <Field label="XP" k="xp" form={form} setForm={setForm} type="number" />
            <Field label="Ordre" k="ordre" form={form} setForm={setForm} type="number" />
            <Field label="Durée" k="duration" form={form} setForm={setForm} placeholder="ex: 10 min" />
            {(form.type === "video" || form.type === "game") && (
              <Field label="URL contenu" k="videoUrl" form={form} setForm={setForm} placeholder="https://..." />
            )}
          </div>
          {form.type === "text" && (
            <div style={{ marginTop: 12 }}>
              <label style={{ fontSize: 11, fontWeight: 600, color: "#64748b", textTransform: "uppercase", letterSpacing: ".06em", display: "block", marginBottom: 6 }}>Contenu (texte / HTML)</label>
              <textarea
                value={form.content || ""}
                onChange={e => setForm(f => ({ ...f, content: e.target.value }))}
                placeholder="Contenu du cours en texte ou HTML..."
                rows={8}
                style={{ width: "100%", padding: "10px 14px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.10)", borderRadius: 8, color: "#e2e8f0", fontSize: 13, fontFamily: "inherit", resize: "vertical", outline: "none" }}
              />
            </div>
          )}
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btn(T.accent)}>💾 {creating ? "Créer" : "Modifier"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── QUIZ SECTION ──────────────────────────────────────────────────
function QuizSection() {
  const [rows, setRows] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [scoresData, setScoresData] = useState([]);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { toasts, success: toastSuccess, error: toastError } = useToast();
  const EMPTY = { type: "NORMAL", ordre: 0, sessionId: "", coursId: "" };

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      adminApiList("/api/admin/quizzes"),
      adminApiList("/api/admin/sessions"),
      adminApiList("/api/admin/courses"),
      adminApiList("/api/admin/stats/quiz/scores-moyens"),
    ]).then(([q, s, c, sc]) => { setRows(q); setSessions(s); setCourses(c); setScoresData(sc); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, []);

  const save = async () => {
    try {
      const payload = {
        ...form,
        session: form.sessionId ? { id: Number(form.sessionId) } : null,
        cours: form.coursId ? { id: Number(form.coursId) } : null,
      };
      if (creating) await adminApi("/api/admin/quizzes", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi("/api/admin/quizzes", { method: "PUT", body: JSON.stringify({ ...payload, id: editing.id }) });
      setEditing(null); setCreating(false); load();
      toastSuccess(creating ? "✨ Quiz ajouté avec succès !" : "📝 Quiz mis à jour avec succès !");
    } catch (e) { toastError(creating ? "❌ Ajout échoué : " + e.message : "❌ Mise à jour échouée : " + e.message); }
  };

  const del = (row) => setConfirmTarget({ row, message: `Supprimer le quiz #${row.id} (${row.type}) ?` });
  const doDelete = async () => {
    try { await adminApi(`/api/admin/quizzes/${confirmTarget.row.id}`, { method: "DELETE" }); load(); toastSuccess("🗑️ Quiz supprimé avec succès !"); }
    catch { toastError("❌ Suppression échouée."); }
    setConfirmTarget(null);
  };

  const getScore = (quizId) => scoresData.find(s => s.quizId == quizId);

  const cols = [
    { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>#{v}</span> },
    { key: "type", label: "Type", render: v => <Badge val={v} /> },
    { key: "ordre", label: "Ordre", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>{v}</span> },
    { key: "session", label: "Session", render: v => v?.title ? <span style={{ color: T.green, fontSize: "0.8rem" }}>{v.title.substring(0, 22)}</span> : "—" },
    { key: "cours", label: "Cours", render: v => v?.title ? <span style={{ color: T.accent, fontSize: "0.8rem" }}>{v.title.substring(0, 22)}</span> : "—" },
    {
      key: "id", label: "Score moy.", render: (v) => {
        const sc = getScore(v);
        return sc ? <span style={{ color: T.green, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{sc.scoreMoyen}%</span> : <span style={{ color: T.text2 }}>—</span>;
      }
    },
  ];

  const sOpts = [{ id: "", label: "— Aucune —" }, ...sessions.map(s => ({ id: s.id, label: `#${s.id} ${s.title?.substring(0, 22)}` }))];
  const cOpts = [{ id: "", label: "— Aucun —" }, ...courses.map(c => ({ id: c.id, label: `#${c.id} ${c.title?.substring(0, 22)}` }))];

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      <Toast toasts={toasts} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12 }}>
        <h3 style={{ color: T.text2, fontSize: "0.85rem", fontWeight: 600 }}>
          <span style={{ color: T.text }}>{rows.length}</span> quiz au total
        </h3>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btn(T.accent)}>
          ＋ Nouveau quiz
        </button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <DataTable cols={cols} rows={rows} loading={loading} deleteMode={true}
          onEdit={r => { setEditing(r); setForm({ ...r, sessionId: r.session?.id || "", coursId: r.cours?.id || "" }); setCreating(false); }}
          onDelete={del}
        />
      </div>

      {confirmTarget && (
        <ConfirmModal
          icon="🗑️"
          message={confirmTarget.message}
          confirmLabel="🗑️ Supprimer"
          confirmColor={T.danger}
          confirmBg="rgba(248,113,113,0.15)"
          onConfirm={doDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouveau Quiz" : `✏️ Quiz #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Type" k="type" form={form} setForm={setForm} opts={["NORMAL", "FINAL"]} />
            <Field label="Ordre" k="ordre" form={form} setForm={setForm} type="number" />
          </div>
          <Field label="Session" k="sessionId" form={form} setForm={setForm} opts={sOpts} />
          <Field label="Cours (quiz de cours)" k="coursId" form={form} setForm={setForm} opts={cOpts} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btn(T.accent)}>💾 {creating ? "Créer" : "Modifier"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── QUESTIONS SECTION ─────────────────────────────────────────────
function QuestionsSection() {
  const [rows, setRows] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [search, setSearch] = useState("");
  const [filterQuiz, setFilterQuiz] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { toasts, success: toastSuccess, error: toastError } = useToast();
  const EMPTY = { questionText: "", competenceTag: "", ordre: 0, quizId: "" };

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      adminApiList("/api/admin/questions"),
      adminApiList("/api/admin/quizzes"),
    ]).then(([q, qz]) => { setRows(q); setQuizzes(qz); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r => {
    const q = search.toLowerCase();
    return (!q || String(r.questionText || "").toLowerCase().includes(q) || String(r.competenceTag || "").toLowerCase().includes(q))
      && (!filterQuiz || String(r.quiz?.id) === filterQuiz);
  });

  const save = async () => {
    try {
      const payload = { ...form, quiz: form.quizId ? { id: Number(form.quizId) } : null };
      if (creating) await adminApi("/api/admin/questions", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi(`/api/admin/questions/${editing.id}`, { method: "PUT", body: JSON.stringify(payload) });
      setEditing(null); setCreating(false); load();
      toastSuccess(creating ? "✨ Question ajoutée avec succès !" : "📝 Question mise à jour avec succès !");
    } catch (e) { toastError(creating ? "❌ Ajout échoué : " + e.message : "❌ Mise à jour échouée : " + e.message); }
  };

  const del = (row) => setConfirmTarget({ row, message: `Supprimer la question « ${String(row.questionText || "").substring(0, 60)}… » ?` });
  const doDelete = async () => {
    try { await adminApi(`/api/admin/questions/${confirmTarget.row.id}`, { method: "DELETE" }); load(); toastSuccess("🗑️ Question supprimée avec succès !"); }
    catch { toastError("❌ Suppression échouée."); }
    setConfirmTarget(null);
  };

  const cols = [
    { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>#{v}</span> },
    { key: "questionText", label: "Question", render: v => <span title={v}>{String(v || "").substring(0, 55)}{v?.length > 55 ? "…" : ""}</span> },
    { key: "competenceTag", label: "Tag", render: v => v ? <Badge val={v} size="xs" /> : "—" },
    { key: "ordre", label: "Ordre", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>{v}</span> },
    { key: "quiz", label: "Quiz", render: v => v ? <span style={{ color: T.purple }}>#{v.id} {v.type}</span> : "—" },
    { key: "options", label: "Options", render: v => <span style={{ color: T.accent, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>{v?.length ?? 0}</span> },
  ];

  const qOpts = [{ id: "", label: "— Choisir un quiz —" }, ...quizzes.map(q => ({ id: q.id, label: `#${q.id} ${q.type}${q.session ? " — " + q.session.title?.substring(0, 18) : ""}` }))];

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      <Toast toasts={toasts} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <SearchBar search={search} setSearch={setSearch} filters={
          <select value={filterQuiz} onChange={e => setFilterQuiz(e.target.value)} style={{ ...inp({ width: 200 }), appearance: "none" }}>
            <option value="">Tous les quiz</option>
            {quizzes.map(q => <option key={q.id} value={String(q.id)}>#{q.id} {q.type}</option>)}
          </select>
        } />
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btn(T.accent)}>
          ＋ Nouvelle question
        </button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontSize: "0.72rem", color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {filtered.length} question{filtered.length !== 1 ? "s" : ""}
          </span>
        </div>
        <DataTable cols={cols} rows={filtered} loading={loading} deleteMode={true}
          onEdit={r => { setEditing(r); setForm({ ...r, quizId: r.quiz?.id || "" }); setCreating(false); }}
          onDelete={del}
        />
      </div>

      {confirmTarget && (
        <ConfirmModal
          icon="🗑️"
          message={confirmTarget.message}
          confirmLabel="🗑️ Supprimer"
          confirmColor={T.danger}
          confirmBg="rgba(248,113,113,0.15)"
          onConfirm={doDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Question" : `✏️ Question #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
              Texte de la question <span style={{ color: T.danger }}>*</span>
            </label>
            <textarea value={form.questionText || ""} onChange={e => setForm(f => ({ ...f, questionText: e.target.value }))} rows={3} style={{ ...inp(), resize: "vertical" }} placeholder="Saisissez la question..." />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Tag compétence" k="competenceTag" form={form} setForm={setForm} placeholder="ex: phishing" />
            <Field label="Ordre" k="ordre" form={form} setForm={setForm} type="number" />
          </div>
          <Field label="Quiz associé" k="quizId" form={form} setForm={setForm} opts={qOpts} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btn(T.accent)}>💾 {creating ? "Créer" : "Modifier"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ── OPTIONS SECTION ────────────────────────────────────────────────
function OptionsSection() {
  const [rows, setRows] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({});
  const [filterQuestion, setFilterQuestion] = useState("");
  const [filterCorrect, setFilterCorrect] = useState("");
  const [confirmTarget, setConfirmTarget] = useState(null);
  const { toasts, success: toastSuccess, error: toastError } = useToast();
  const EMPTY = { optionText: "", isCorrect: false, ordre: 0, questionId: "" };

  const load = useCallback(() => {
    setLoading(true);
    Promise.all([
      adminApiList("/api/admin/options"),
      adminApiList("/api/admin/questions"),
    ]).then(([o, q]) => { setRows(o); setQuestions(q); setLoading(false); }).catch(() => setLoading(false));
  }, []);
  useEffect(() => { load(); }, []);

  const filtered = rows.filter(r =>
    (!filterQuestion || String(r.question?.id) === filterQuestion)
    && (!filterCorrect || String(r.isCorrect) === filterCorrect)
  );

  const save = async () => {
    try {
      const payload = {
        ...form,
        isCorrect: form.isCorrect === true || form.isCorrect === "true",
        question: form.questionId ? { id: Number(form.questionId) } : null,
      };
      if (creating) await adminApi("/api/admin/options", { method: "POST", body: JSON.stringify(payload) });
      else await adminApi("/api/admin/options", { method: "PUT", body: JSON.stringify({ ...payload, id: editing.id }) });
      setEditing(null); setCreating(false); load();
      toastSuccess(creating ? "✨ Option ajoutée avec succès !" : "📝 Option mise à jour avec succès !");
    } catch (e) { toastError(creating ? "❌ Ajout échoué : " + e.message : "❌ Mise à jour échouée : " + e.message); }
  };

  const del = (row) => setConfirmTarget({ row, message: `Supprimer l'option « ${String(row.optionText || "").substring(0, 60)} » ?` });
  const doDelete = async () => {
    try { await adminApi(`/api/admin/options/${confirmTarget.row.id}`, { method: "DELETE" }); load(); toastSuccess("🗑️ Option supprimée avec succès !"); }
    catch { toastError("❌ Suppression échouée."); }
    setConfirmTarget(null);
  };

  const cols = [
    { key: "id", label: "ID", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>#{v}</span> },
    { key: "optionText", label: "Option", render: v => <span title={v}>{String(v || "").substring(0, 55)}{v?.length > 55 ? "…" : ""}</span> },
    {
      key: "isCorrect", label: "Correcte", render: v => (
        <span style={{
          background: v ? T.successBg : T.dangerBg,
          color: v ? T.success : T.danger,
          padding: "3px 10px", borderRadius: 99, fontSize: "0.7rem", fontWeight: 700,
          border: `1px solid ${v ? T.success : T.danger}22`,
        }}>
          {v ? "✓ OUI" : "✗ NON"}
        </span>
      )
    },
    { key: "ordre", label: "Ordre", render: v => <span style={{ fontFamily: "'JetBrains Mono', monospace", color: T.text2 }}>{v}</span> },
    { key: "question", label: "Question", render: v => v ? <span style={{ color: T.yellow }}>#{v.id} <span style={{ color: T.text2, fontSize: "0.75rem" }}>{String(v.questionText || "").substring(0, 30)}</span></span> : "—" },
  ];

  const qOpts = [{ id: "", label: "— Choisir —" }, ...questions.map(q => ({ id: q.id, label: `#${q.id} ${String(q.questionText || "").substring(0, 38)}` }))];

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      <Toast toasts={toasts} />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, gap: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", gap: 10, flex: 1, flexWrap: "wrap" }}>
          <select value={filterQuestion} onChange={e => setFilterQuestion(e.target.value)} style={{ ...inp({ flex: "1 1 200px", minWidth: 160 }), appearance: "none" }}>
            <option value="">Toutes questions</option>
            {questions.map(q => <option key={q.id} value={String(q.id)}>#{q.id} {String(q.questionText || "").substring(0, 30)}</option>)}
          </select>
          <select value={filterCorrect} onChange={e => setFilterCorrect(e.target.value)} style={{ ...inp({ width: 140 }), appearance: "none" }}>
            <option value="">Toutes options</option>
            <option value="true">✓ Correctes</option>
            <option value="false">✗ Incorrectes</option>
          </select>
        </div>
        <button onClick={() => { setCreating(true); setEditing(null); setForm({ ...EMPTY }); }} style={btn(T.accent)}>
          ＋ Nouvelle option
        </button>
      </div>
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: `1px solid ${T.border}` }}>
          <span style={{ fontSize: "0.72rem", color: T.text2, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {filtered.length} option{filtered.length !== 1 ? "s" : ""}
            {" · "}
            <span style={{ color: T.green }}>{filtered.filter(r => r.isCorrect).length} correctes</span>
          </span>
        </div>
        <DataTable cols={cols} rows={filtered} loading={loading} deleteMode={true}
          onEdit={r => { setEditing(r); setForm({ ...r, questionId: r.question?.id || "" }); setCreating(false); }}
          onDelete={del}
        />
      </div>

      {confirmTarget && (
        <ConfirmModal
          icon="🗑️"
          message={confirmTarget.message}
          confirmLabel="🗑️ Supprimer"
          confirmColor={T.danger}
          confirmBg="rgba(248,113,113,0.15)"
          onConfirm={doDelete}
          onCancel={() => setConfirmTarget(null)}
        />
      )}

      {(editing || creating) && (
        <Modal title={creating ? "➕ Nouvelle Option" : `✏️ Option #${editing.id}`} onClose={() => { setEditing(null); setCreating(false); }}>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>
              Texte de l'option <span style={{ color: T.danger }}>*</span>
            </label>
            <input value={form.optionText || ""} onChange={e => setForm(f => ({ ...f, optionText: e.target.value }))} style={inp()} placeholder="Saisissez le texte..." />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: "block", color: T.text2, fontSize: "0.72rem", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 }}>Correcte ?</label>
              <select value={String(form.isCorrect)} onChange={e => setForm(f => ({ ...f, isCorrect: e.target.value === "true" }))} style={{ ...inp(), appearance: "none" }}>
                <option value="true">✓ OUI — Bonne réponse</option>
                <option value="false">✗ NON — Mauvaise réponse</option>
              </select>
            </div>
            <Field label="Ordre" k="ordre" form={form} setForm={setForm} type="number" />
          </div>
          <Field label="Question associée" k="questionId" form={form} setForm={setForm} opts={qOpts} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={save} style={btn(T.accent)}>💾 {creating ? "Créer" : "Modifier"}</button>
            <button onClick={() => { setEditing(null); setCreating(false); }} style={btn("rgba(255,255,255,0.06)", { color: T.text2 })}>✕ Annuler</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────
// MENU CONFIG
// ─────────────────────────────────────────────────────────────────
// ─────────────────────────────────────────────────────────────────
// FICHIER : AdminLogsSection.jsx  (nouveau composant à créer)
// OU coller directement dans AdminDashboard.jsx avant la ligne
// "const SECTIONS = { ..."
// ─────────────────────────────────────────────────────────────────

// ── ADMIN LOGS SECTION ────────────────────────────────────────────
function AdminLogsSection() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");   // ALL | SESSION | COURS | QUIZ | QUESTION | OPTION
  const [actionFilter, setActionFilter] = useState("ALL"); // ALL | CREATE | UPDATE | DELETE

  useEffect(() => {
    setLoading(true);
    adminApi("/api/admin/logs")
      .then((data) => setLogs(Array.isArray(data) ? data : []))
      .catch(() => setLogs([]))
      .finally(() => setLoading(false));
  }, []);

  const ACTION_CONFIG = {
    CREATE: { label: "Création",     color: "#34d399", bg: "rgba(52,211,153,0.12)",  icon: "✨" },
    UPDATE: { label: "Modification", color: "#fbbf24", bg: "rgba(251,191,36,0.12)",  icon: "✏️" },
    DELETE: { label: "Suppression",  color: "#f87171", bg: "rgba(248,113,113,0.12)", icon: "🗑️" },
  };

  const RESOURCE_CONFIG = {
    SESSION:  { label: "Session",  icon: "📚", color: "#a78bfa" },
    COURS:    { label: "Cours",    icon: "📖", color: "#38bdf8" },
    QUIZ:     { label: "Quiz",     icon: "🎯", color: "#f472b6" },
    QUESTION: { label: "Question", icon: "❓", color: "#fbbf24" },
    OPTION:   { label: "Option",   icon: "☑️", color: "#34d399" },
  };

  const filtered = logs.filter((l) => {
    const matchType   = filter === "ALL"       || l.resourceType === filter;
    const matchAction = actionFilter === "ALL" || l.action === actionFilter;
    return matchType && matchAction;
  });

  // Statistiques rapides
  const stats = {
    total:   logs.length,
    creates: logs.filter(l => l.action === "CREATE").length,
    updates: logs.filter(l => l.action === "UPDATE").length,
    deletes: logs.filter(l => l.action === "DELETE").length,
  };

  const formatDate = (iso) => {
    if (!iso) return "—";
    const d = new Date(iso);
    return d.toLocaleDateString("fr-FR", {
      day: "2-digit", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  };

  const pillBtn = (label, active, onClick, color = T.accent) => (
    <button
      key={label}
      onClick={onClick}
      style={{
        padding: "5px 14px",
        borderRadius: 20,
        border: `1px solid ${active ? color : T.border}`,
        background: active ? `${color}22` : "transparent",
        color: active ? color : T.text3,
        fontSize: "0.78rem",
        fontWeight: active ? 600 : 400,
        cursor: "pointer",
        transition: "all 0.15s",
      }}
    >
      {label}
    </button>
  );

  return (
    <div style={{ padding: "28px 32px", animation: "fadeUp 0.3s ease" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 700, color: T.text, marginBottom: 4 }}>
          📋 Journal des activités admin
        </h2>
        <p style={{ fontSize: "0.84rem", color: T.text3 }}>
          Historique complet des actions effectuées sur le contenu — chaque action notifie automatiquement tous les utilisateurs.
        </p>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
        {[
          { label: "Total actions",  value: stats.total,   color: T.accent,  icon: "📋" },
          { label: "Créations",      value: stats.creates, color: "#34d399", icon: "✨" },
          { label: "Modifications",  value: stats.updates, color: "#fbbf24", icon: "✏️" },
          { label: "Suppressions",   value: stats.deletes, color: "#f87171", icon: "🗑️" },
        ].map((s) => (
          <div
            key={s.label}
            style={{
              background: T.card,
              border: `1px solid ${T.border}`,
              borderRadius: 14,
              padding: "18px 20px",
              display: "flex",
              alignItems: "center",
              gap: 14,
            }}
          >
            <div style={{
              width: 44, height: 44, borderRadius: 12,
              background: `${s.color}18`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.3rem",
            }}>
              {s.icon}
            </div>
            <div>
              <div style={{ fontSize: "1.6rem", fontWeight: 700, color: s.color, lineHeight: 1 }}>
                {s.value}
              </div>
              <div style={{ fontSize: "0.75rem", color: T.text3, marginTop: 3 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filtres */}
      <div style={{
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: 14,
        padding: "16px 20px",
        marginBottom: 20,
        display: "flex",
        flexWrap: "wrap",
        gap: 12,
        alignItems: "center",
      }}>
        <span style={{ fontSize: "0.8rem", color: T.text3, fontWeight: 600, marginRight: 4 }}>
          Ressource :
        </span>
        {["ALL", "SESSION", "COURS", "QUIZ", "QUESTION", "OPTION"].map((t) =>
          pillBtn(
            t === "ALL" ? "Tout" : (RESOURCE_CONFIG[t]?.label || t),
            filter === t,
            () => setFilter(t),
            RESOURCE_CONFIG[t]?.color || T.accent
          )
        )}

        <div style={{ width: 1, height: 20, background: T.border, margin: "0 8px" }} />

        <span style={{ fontSize: "0.8rem", color: T.text3, fontWeight: 600, marginRight: 4 }}>
          Action :
        </span>
        {["ALL", "CREATE", "UPDATE", "DELETE"].map((a) =>
          pillBtn(
            a === "ALL" ? "Tout" : (ACTION_CONFIG[a]?.label || a),
            actionFilter === a,
            () => setActionFilter(a),
            ACTION_CONFIG[a]?.color || T.accent
          )
        )}

        <div style={{ marginLeft: "auto", fontSize: "0.78rem", color: T.text3 }}>
          {filtered.length} entrée{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Table */}
      <div style={{
        background: T.card,
        border: `1px solid ${T.border}`,
        borderRadius: 14,
        overflow: "hidden",
      }}>
        {loading ? (
          <div style={{ padding: "48px", textAlign: "center", color: T.text3 }}>
            <div style={{
              width: 32, height: 32, border: `3px solid ${T.border}`,
              borderTopColor: T.accent, borderRadius: "50%",
              animation: "spin 0.8s linear infinite", margin: "0 auto 12px",
            }} />
            Chargement des logs...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ padding: "48px", textAlign: "center", color: T.text3 }}>
            <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>📭</div>
            Aucune activité enregistrée
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${T.border}` }}>
                {["Action", "Type", "Titre / Ressource", "Admin", "Date & heure"].map((h) => (
                  <th key={h} style={{
                    padding: "12px 18px", textAlign: "left",
                    color: T.text3, fontWeight: 600, fontSize: "0.75rem",
                    textTransform: "uppercase", letterSpacing: "0.05em",
                  }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((log, i) => {
                const ac = ACTION_CONFIG[log.action]   || { label: log.action,       color: T.text3, bg: T.card, icon: "•" };
                const rc = RESOURCE_CONFIG[log.resourceType] || { label: log.resourceType, icon: "📄", color: T.text3 };
                return (
                  <tr
                    key={log.id}
                    style={{
                      borderBottom: i < filtered.length - 1 ? `1px solid ${T.border}` : "none",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = T.cardHover}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                  >
                    {/* Action badge */}
                    <td style={{ padding: "13px 18px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 10px", borderRadius: 20,
                        background: ac.bg, color: ac.color,
                        fontWeight: 600, fontSize: "0.78rem",
                        border: `1px solid ${ac.color}30`,
                      }}>
                        {ac.icon} {ac.label}
                      </span>
                    </td>

                    {/* Resource type */}
                    <td style={{ padding: "13px 18px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        color: rc.color, fontWeight: 500,
                      }}>
                        {rc.icon} {rc.label}
                      </span>
                    </td>

                    {/* Title */}
                    <td style={{ padding: "13px 18px", color: T.text, maxWidth: 280 }}>
                      <div style={{
                        overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        fontWeight: log.resourceTitle ? 500 : 400,
                        color: log.resourceTitle ? T.text : T.text3,
                      }}>
                        {log.resourceTitle || <em style={{ color: T.text3 }}>—</em>}
                      </div>
                      {log.notificationMessage && (
                        <div style={{
                          fontSize: "0.72rem", color: T.text3, marginTop: 2,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                        }}>
                          {log.notificationMessage}
                        </div>
                      )}
                    </td>

                    {/* Admin email */}
                    <td style={{ padding: "13px 18px" }}>
                      <span style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "2px 10px", borderRadius: 8,
                        background: "rgba(167,139,250,0.1)", color: T.purple,
                        fontSize: "0.78rem", fontWeight: 500,
                      }}>
                        👤 {log.adminEmail}
                      </span>
                    </td>

                    {/* Date */}
                    <td style={{ padding: "13px 18px", color: T.text3, fontFamily: "JetBrains Mono, monospace", fontSize: "0.76rem" }}>
                      {formatDate(log.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const MENU = [
{ id: "tableau-de-bord", icon: "📊", label: "Tableau de bord", group: "Tableau de bord" },
 { id: "users", icon: "👥", label: "Utilisateurs", group: "Gestion" },
 { id: "sessions", icon: "📚", label: "Sessions", group: "Contenu" },
 { id: "cours", icon: "📖", label: "Cours", group: "Contenu" },
{ id: "quiz", icon: "🎯", label: "Quiz", group: "Contenu" },
{ id: "questions",icon: "❓", label: "Questions", group: "Contenu" },
{ id: "options", icon: "☑️", label: "Options", group: "Contenu" },
{ id: "logs", icon: "📋", label: "Activité", group: "Activité" }, // ← NOUVEAU
]; 
// ── LIGHT THEME TOKENS (Analytics only) ──────────────────────────
const LA = {
  bg: "#f0f4ff",
  card: "#ffffff",
  cardBorder: "rgba(99,102,241,0.12)",
  cardShadow: "0 2px 16px rgba(99,102,241,0.08)",
  text: "#1e293b",
  text2: "#64748b",
  text3: "#94a3b8",
  blue: "#6366f1",
  blueLight: "rgba(99,102,241,0.1)",
  cyan: "#0ea5e9",
  cyanLight: "rgba(14,165,233,0.1)",
  green: "#10b981",
  greenLight: "rgba(16,185,129,0.1)",
  pink: "#ec4899",
  pinkLight: "rgba(236,72,153,0.1)",
  yellow: "#f59e0b",
  yellowLight: "rgba(245,158,11,0.1)",
  purple: "#8b5cf6",
  purpleLight: "rgba(139,92,246,0.1)",
  orange: "#f97316",
  orangeLight: "rgba(249,115,22,0.1)",
  grid: "rgba(99,102,241,0.07)",
  tooltip: "#1e293b",
};

function ChartTooltip({ active, payload, label, unit = "" }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#fff", border: `1px solid rgba(99,102,241,0.2)`,
      borderRadius: 12, padding: "10px 14px", fontSize: "0.8rem",
      boxShadow: "0 8px 24px rgba(99,102,241,0.15)",
    }}>
      <div style={{ color: LA.text2, marginBottom: 6, fontWeight: 600, fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontWeight: 700, fontFamily: "'JetBrains Mono', monospace", fontSize: "0.85rem" }}>
          {p.name}: <span style={{ color: LA.text }}>{p.value}{unit}</span>
        </div>
      ))}
    </div>
  );
}

// ── ANALYTICS SECTION ─────────────────────────────────────────────
function AnalyticsSection() {
  const [inscriptions, setInscriptions] = useState([]);
  const [scoresParMois, setScoresParMois] = useState([]);
  const [scoresParNiveau, setScoresParNiveau] = useState([]);
  const [sessionsCompletion, setSessionsCompletion] = useState([]);
  const [byProfil, setByProfil] = useState([]);
  const [scoresQuiz, setScoresQuiz] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tauxParProfilNiveau, setTauxParProfilNiveau] = useState({ ENFANT: [], PROFESSIONNEL: [], ALL: [] });
  const [activeReussiteProfile, setActiveReussiteProfile] = useState("ALL");
  const [activeEchecProfile, setActiveEchecProfile] = useState("ALL");
  const [sessionsPopulaires, setSessionsPopulaires] = useState([]);
  const [ageMoyenEnfants, setAgeMoyenEnfants] = useState(null);
  const [topProfessions, setTopProfessions] = useState([]);

  useEffect(() => {
    Promise.allSettled([
      adminApiList("/api/admin/stats/users/inscriptions-par-mois"),
      adminApiList("/api/admin/stats/quiz/scores-par-mois"),
      adminApiList("/api/admin/stats/quiz/scores-par-niveau"),
      adminApiList("/api/admin/stats/sessions/completion"),
      adminApiList("/api/admin/stats/users/by-profil"),
      adminApiList("/api/admin/stats/quiz/scores-moyens"),
      adminApi("/api/admin/stats/overview"),
      adminApiList("/api/admin/stats/progression"),
      adminApiList("/api/admin/stats/sessions/populaires"),
      adminApi("/api/admin/stats/users/age-moyen-enfants"),
      adminApiList("/api/admin/stats/users/top-professions"),
    ]).then((results) => {
      const val = (r, fallback) => r.status === "fulfilled" ? r.value : fallback;
      const [ins, spm, spn, sc, bp, sq, ov, progression, sessPop, ageMoyen, topProfs] = [
        val(results[0], []), val(results[1], []), val(results[2], []),
        val(results[3], []), val(results[4], []), val(results[5], []),
        val(results[6], {}), val(results[7], []), val(results[8], []),
        val(results[9], {}), val(results[10], []),
      ];
      setInscriptions(ins.slice(-12).map(d => ({ ...d, mois: String(d.label || d.mois || "").replace(/^\d{4}-/, "") })));
      setScoresParMois(spm.slice(-12).map(d => ({ ...d, mois: String(d.label || d.mois || "").replace(/^\d{4}-/, ""), score: d.scoreMoyen || d.score || 0 })));
      setScoresParNiveau(spn.map(d => ({ niveau: d.niveau, score: Math.round(d.scoreMoyen || 0) })));
      setSessionsCompletion(sc.slice(0, 10).map(d => ({ ...d, name: (d.titre || "Session").substring(0, 22), taux: d.tauxCompletion || 0 })));
      setByProfil(bp.map(d => ({ name: d.profil, value: Number(d.count) })));
      setScoresQuiz(sq.slice(0, 12).map(d => ({ quiz: `Q#${d.quizId}`, score: Math.round(d.scoreMoyen || 0) })));
      setOverview(ov);
      setSessionsPopulaires(sessPop.slice(0, 8));
      setAgeMoyenEnfants(ageMoyen?.ageMoyen ?? null);
      setTopProfessions(topProfs.slice(0, 8));

      const niveaux = ["DEBUTANT", "INTERMEDIAIRE", "EXPERT"];

      const computeTaux = (filterProfil) => niveaux.map(n => {
        const rows = progression.filter(p =>
          p.niveau === n &&
          (filterProfil === "ALL" || p.profil === filterProfil) &&
          p.nbQuizzes > 0
        );
        const count = progression.filter(p =>
          p.niveau === n &&
          (filterProfil === "ALL" || p.profil === filterProfil)
        ).length;
        if (!rows.length) return { niveau: n, count, tauxReussite: 0 };
        const avg = rows.reduce((acc, r) => acc + parseFloat(r.scoreMoyen || 0), 0) / rows.length;
        return { niveau: n, count, tauxReussite: Math.round(avg * 10) / 10 };
      });

      setTauxParProfilNiveau({
        ENFANT:         computeTaux("ENFANT"),
        PROFESSIONNEL:  computeTaux("PROFESSIONNEL"),
        ALL:            computeTaux("ALL"),
      });
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const PROFIL_COLORS = [LA.pink, LA.yellow, LA.blue, LA.purple];
  const NIVEAU_COLORS = { DEBUTANT: LA.green, INTERMEDIAIRE: LA.cyan, EXPERT: LA.purple };

  const totalUsers = overview?.totalUsers || 0;
  const totalSessions = overview?.totalSessions || 0;
  const totalCours = overview?.totalCours || 0;
  const totalQuizzes = overview?.totalQuizzes || 0;
  const avgScore = overview?.avgScore || 0;
  const enfants = overview?.enfants || 0;
  const pros = overview?.professionnels || 0;

  const progressMetrics = [
    { label: "Taux d'engagement", value: totalUsers ? Math.min(100, Math.round((totalSessions / totalUsers) * 20)) : 0, color: LA.blue, icon: "🎯" },
    { label: "Contenu publié", value: totalSessions ? Math.min(100, Math.round((totalCours / (totalSessions * 5)) * 100)) : 0, color: LA.green, icon: "📚" },
    { label: "Quiz complétés", value: totalQuizzes ? Math.min(100, Math.round((totalQuizzes / (totalCours || 1)) * 100)) : 0, color: LA.purple, icon: "🎓" },
    { label: "Score moyen global", value: Math.round(avgScore || 0), color: LA.orange, icon: "🏆" },
    { label: "Enfants actifs", value: totalUsers ? Math.round((enfants / totalUsers) * 100) : 0, color: LA.pink, icon: "👶" },
    { label: "Professionnels actifs", value: totalUsers ? Math.round((pros / totalUsers) * 100) : 0, color: LA.yellow, icon: "💼" },
  ];

  const combinedData = inscriptions.map((d, i) => ({
    mois: d.mois,
    inscriptions: d.count || 0,
    score: scoresParMois[i]?.score || 0,
  }));

  const axisStyle = { fill: LA.text2, fontSize: 11, fontFamily: "'JetBrains Mono', monospace" };
  const gridStyle = { stroke: LA.grid };

  const ChartCard = ({ title, icon, subtitle, children, span = 1, accent = LA.blue }) => (
    <div style={{
      background: LA.card,
      border: `1px solid ${LA.cardBorder}`,
      borderRadius: 20,
      padding: "22px 24px",
      boxShadow: LA.cardShadow,
      gridColumn: span === 2 ? "span 2" : "span 1",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{ position: "absolute", top: 0, left: 24, right: 24, height: 3, borderRadius: "0 0 4px 4px", background: `linear-gradient(to right, ${accent}, ${accent}44)` }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <div style={{ fontSize: "0.78rem", fontWeight: 700, color: LA.text, letterSpacing: "-0.01em", display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{
              width: 30, height: 30, borderRadius: 8, background: accent + "18",
              display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem",
            }}>{icon}</span>
            {title}
          </div>
          {subtitle && <div style={{ fontSize: "0.7rem", color: LA.text2, marginTop: 3, marginLeft: 38 }}>{subtitle}</div>}
        </div>
      </div>
      {loading
        ? <div style={{ height: 180, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <div style={{ width: 24, height: 24, borderRadius: "50%", border: `3px solid ${accent}30`, borderTopColor: accent, animation: "spin 0.8s linear infinite" }} />
          </div>
        : children}
    </div>
  );

  const ProgressBar = ({ label, value, color, icon }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            width: 26, height: 26, borderRadius: 7, background: color + "18",
            display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem",
          }}>{icon}</span>
          <span style={{ fontSize: "0.82rem", color: LA.text, fontWeight: 500 }}>{label}</span>
        </div>
        <span style={{ fontSize: "0.82rem", fontWeight: 700, color, fontFamily: "'JetBrains Mono', monospace" }}>{value}%</span>
      </div>
      <div style={{ height: 8, borderRadius: 99, background: color + "15", overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${value}%`, borderRadius: 99,
          background: `linear-gradient(to right, ${color}88, ${color})`,
          transition: "width 1s ease",
          boxShadow: `0 0 8px ${color}44`,
        }} />
      </div>
    </div>
  );

  return (
    <div style={{ animation: "fadeUp 0.3s ease", background: LA.bg, margin: "-28px -32px", padding: "28px 32px", minHeight: "100%" }}>

      {(() => {
        const newUsersToday = overview?.newUsersToday || 0;
        const kpis = [
          { label: "UTILISATEURS TOTAUX", value: totalUsers, icon: "👥", color: LA.blue, trend: newUsersToday > 0 ? `+${newUsersToday} aujourd'hui` : null, trendUp: true, sub: "Tous profils confondus" },
          { label: "ENFANTS", value: enfants, icon: "👶", color: LA.pink, trend: totalUsers ? `${Math.round((enfants / totalUsers) * 100)}% du total` : null, trendUp: true, sub: "Profil enfant" },
          { label: "PROFESSIONNELS", value: pros, icon: "💼", color: LA.yellow, trend: totalUsers ? `${Math.round((pros / totalUsers) * 100)}% du total` : null, trendUp: true, sub: "Profil pro" },
          { label: "SESSIONS DE COURS", value: totalSessions, icon: "📚", color: LA.green, trend: `${totalCours} cours au total`, trendUp: true, sub: "Contenu disponible" },
          { label: "QUIZ DISPONIBLES", value: totalQuizzes, icon: "🎯", color: LA.purple, trend: avgScore ? `Score moyen: ${avgScore}%` : null, trendUp: avgScore >= 50, sub: "Évaluations" },
        ];
        return (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14, marginBottom: 24 }}>
            {kpis.map(({ label, value, icon, color, trend, trendUp, sub }) => (
              <div key={label} style={{
                background: "#fff", borderRadius: 16, padding: "18px 20px",
                border: `1px solid ${LA.cardBorder}`, boxShadow: LA.cardShadow,
                position: "relative", overflow: "hidden",
              }}>
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(to right, ${color}, ${color}44)`, borderRadius: "16px 16px 0 0" }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                  <span style={{ fontSize: "0.62rem", fontWeight: 700, color: LA.text2, textTransform: "uppercase", letterSpacing: "0.1em", lineHeight: 1.3, maxWidth: "70%" }}>{label}</span>
                  <div style={{ width: 34, height: 34, borderRadius: 10, background: color + "15", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem", flexShrink: 0 }}>{icon}</div>
                </div>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: LA.text, lineHeight: 1, fontFamily: "'JetBrains Mono', monospace", letterSpacing: "-0.03em", marginBottom: 10 }}>
                  {loading ? <span style={{ fontSize: "1rem", color: LA.text3 }}>…</span> : value}
                </div>
                <div style={{ height: 1, background: LA.cardBorder, marginBottom: 10 }} />
                {trend && (
                  <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                    <span style={{ fontSize: "0.72rem", fontWeight: 700, color: trendUp ? LA.green : "#ef4444", display: "flex", alignItems: "center", gap: 3 }}>
                      {trendUp ? "↑" : "↓"} {trend}
                    </span>
                  </div>
                )}
                {sub && !trend && <span style={{ fontSize: "0.7rem", color: LA.text3 }}>{sub}</span>}
              </div>
            ))}
          </div>
        );
      })()}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16 }}>
        <ChartCard title="Inscriptions par mois" icon="📅" subtitle="Nouveaux apprenants inscrits" span={1} accent={LA.blue}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={combinedData} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gradBlue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={LA.blue} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={LA.blue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={LA.grid} />
              <XAxis dataKey="mois" tick={axisStyle} />
              <YAxis tick={axisStyle} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="inscriptions" name="Inscriptions" stroke={LA.blue} strokeWidth={2.5} fill="url(#gradBlue)" dot={{ fill: LA.blue, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Score moyen par mois" icon="📈" subtitle="Évolution des performances (0–100%)" span={1} accent={LA.green}>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={combinedData} margin={{ top: 4, right: 16, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="gradGreen" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={LA.green} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={LA.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={LA.grid} />
              <XAxis dataKey="mois" tick={axisStyle} />
              <YAxis tick={axisStyle} domain={[0, 100]} unit="%" />
              <Tooltip content={<ChartTooltip unit="%" />} />
              <Area type="monotone" dataKey="score" name="Score %" stroke={LA.green} strokeWidth={2.5} fill="url(#gradGreen)" dot={{ fill: LA.green, r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Avancement de la plateforme" icon="🚀" subtitle="Indicateurs clés de progression" accent={LA.purple}>
          {progressMetrics.map(m => <ProgressBar key={m.label} {...m} />)}
        </ChartCard>

        <ChartCard title="Répartition par profil" icon="👥" subtitle={`${totalUsers} utilisateurs au total`} accent={LA.pink}>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={byProfil} cx="50%" cy="50%" innerRadius={60} outerRadius={88} paddingAngle={5} dataKey="value" nameKey="name" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false}>
                {byProfil.map((_, i) => (
                  <Cell key={i} fill={PROFIL_COLORS[i % PROFIL_COLORS.length]} stroke="#fff" strokeWidth={2} />
                ))}
              </Pie>
              <Tooltip content={({ active, payload }) => active && payload?.length
                ? <div style={{ background: "#fff", border: `1px solid ${LA.cardBorder}`, borderRadius: 10, padding: "8px 12px", boxShadow: LA.cardShadow }}>
                    <span style={{ color: PROFIL_COLORS[byProfil.findIndex(d => d.name === payload[0].name) % PROFIL_COLORS.length], fontWeight: 700 }}>{payload[0].name}: {payload[0].value}</span>
                  </div>
                : null}
              />
              <Legend formatter={v => <span style={{ color: LA.text2, fontSize: "0.75rem", fontWeight: 500 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>



        <ChartCard title="Score moyen par niveau" icon="🏆" subtitle="Comparaison Enfants vs Professionnels" accent={LA.orange}>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={["DEBUTANT", "INTERMEDIAIRE", "EXPERT"].map(n => {
                const eRow = (tauxParProfilNiveau.ENFANT || []).find(r => r.niveau === n) || {};
                const pRow = (tauxParProfilNiveau.PROFESSIONNEL || []).find(r => r.niveau === n) || {};
                const eScore = parseFloat(eRow.tauxReussite ?? 0);
                const pScore = parseFloat(pRow.tauxReussite ?? 0);
                return {
                  niveau: n === "INTERMEDIAIRE" ? "INTERM." : n,
                  Enfants: eScore,
                  Pros: pScore,
                  // label custom pour tooltip
                  _eLabel: eScore.toFixed(1),
                  _pLabel: pScore.toFixed(1),
                };
              })}
              margin={{ top: 16, right: 16, left: -10, bottom: 0 }}
              barCategoryGap="30%"
              barGap={4}
            >
              <defs>
                <linearGradient id="gradEnfantBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LA.pink} stopOpacity={1} />
                  <stop offset="100%" stopColor={LA.pink} stopOpacity={0.5} />
                </linearGradient>
                <linearGradient id="gradProBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LA.yellow} stopOpacity={1} />
                  <stop offset="100%" stopColor={LA.yellow} stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={LA.grid} vertical={false} />
              <XAxis dataKey="niveau" tick={axisStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisStyle} domain={[0, 100]} unit="%" axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: "10px 14px", fontSize: "0.78rem", boxShadow: "0 4px 16px rgba(0,0,0,0.1)" }}>
                      <div style={{ fontWeight: 700, color: "#111", marginBottom: 6 }}>{label}</div>
                      {payload.map(p => (
                        <div key={p.name} style={{ display: "flex", alignItems: "center", gap: 6, color: p.color, fontWeight: 600 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: p.color }} />
                          {p.name} : {parseFloat(p.value).toFixed(1)}%
                        </div>
                      ))}
                    </div>
                  );
                }}
              />
              <Legend formatter={v => <span style={{ color: LA.text2, fontSize: "0.75rem" }}>{v}</span>} />
              <Bar dataKey="Enfants" fill="url(#gradEnfantBar)" radius={[6, 6, 0, 0]}
                label={{ position: "top", formatter: v => v > 0 ? `${parseFloat(v).toFixed(1)}%` : "", fill: LA.pink, fontSize: 10, fontWeight: 700 }}
              />
              <Bar dataKey="Pros" fill="url(#gradProBar)" radius={[6, 6, 0, 0]}
                label={{ position: "top", formatter: v => v > 0 ? `${parseFloat(v).toFixed(1)}%` : "", fill: LA.yellow, fontSize: 10, fontWeight: 700 }}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>



        {/* ── SESSIONS LES PLUS POPULAIRES ── */}
        <ChartCard title="Sessions les plus populaires" icon="🏅" subtitle="Classées par nombre d'inscrits" span={2} accent={LA.cyan}>
          {sessionsPopulaires.length === 0 ? (
            <div style={{ textAlign: "center", color: LA.text3, padding: "40px 0", fontSize: "0.8rem" }}>Aucune donnée</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {sessionsPopulaires.map((s, i) => {
                const max = sessionsPopulaires[0]?.nbInscrits || 1;
                const pct = Math.round((s.nbInscrits / max) * 100);
                const colors = [LA.cyan, LA.blue, LA.purple, LA.green, LA.pink, LA.yellow, LA.orange, LA.cyan];
                const color = colors[i % colors.length];
                const niveauMeta = { DEBUTANT: { icon: "🌱", color: LA.green }, INTERMEDIAIRE: { icon: "⚡", color: LA.cyan }, EXPERT: { icon: "🔥", color: LA.purple } };
                const nm = niveauMeta[s.niveau] || { icon: "📚", color: LA.blue };
                return (
                  <div key={s.sessionId} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    {/* Rank */}
                    <div style={{ width: 24, textAlign: "right", fontSize: "0.72rem", fontWeight: 700, color: i < 3 ? LA.yellow : LA.text3, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>
                      #{i + 1}
                    </div>
                    {/* Niveau icon */}
                    <div style={{ fontSize: "0.9rem", flexShrink: 0 }}>{nm.icon}</div>
                    {/* Title */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: "0.78rem", fontWeight: 600, color: LA.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {s.titre || `Session #${s.sessionId}`}
                      </div>
                      <div style={{ height: 5, borderRadius: 99, background: color + "18", marginTop: 4, overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: color, transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                    {/* Count */}
                    <div style={{ fontSize: "0.82rem", fontWeight: 800, color: color, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>
                      {s.nbInscrits} <span style={{ fontSize: "0.62rem", color: LA.text3, fontWeight: 400 }}>inscrits</span>
                    </div>
                    {/* Profil badge */}
                    <Badge val={s.profil || "—"} size="xs" />
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>

        {/* ── ÂGE MOYEN ENFANTS + TOP PROFESSIONS ── */}
        <ChartCard title="Âge moyen — Enfants" icon="👶" subtitle="Basé sur les profils enregistrés" span={1} accent={LA.pink}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "20px 0", gap: 12 }}>
            <div style={{
              width: 110, height: 110, borderRadius: "50%",
              background: `conic-gradient(${LA.pink} 0%, ${LA.pink}44 100%)`,
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: `0 0 30px ${LA.pink}33`,
              position: "relative",
            }}>
              <div style={{
                width: 82, height: 82, borderRadius: "50%",
                background: "#fff", display: "flex", flexDirection: "column",
                alignItems: "center", justifyContent: "center",
              }}>
                <div style={{ fontSize: "2rem", fontWeight: 800, color: LA.pink, lineHeight: 1, fontFamily: "'JetBrains Mono', monospace" }}>
                  {ageMoyenEnfants !== null ? ageMoyenEnfants.toFixed(1) : "—"}
                </div>
                <div style={{ fontSize: "0.62rem", color: LA.text3, fontWeight: 600 }}>ans</div>
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "0.75rem", color: LA.text2 }}>Âge moyen des apprenants enfants</div>
              <div style={{ fontSize: "0.65rem", color: LA.text3, marginTop: 4 }}>
                {overview?.enfants ?? "—"} enfants inscrits
              </div>
            </div>
            {/* Mini breakdown âge si dispo */}
            <div style={{ display: "flex", gap: 8, width: "100%" }}>
              {[
                { label: "< 10 ans",  icon: "🧒" },
                { label: "10–14 ans", icon: "👦" },
                { label: "> 14 ans",  icon: "🧑" },
              ].map(g => (
                <div key={g.label} style={{
                  flex: 1, background: LA.pink + "0f", border: `1px solid ${LA.pink}22`,
                  borderRadius: 8, padding: "6px 4px", textAlign: "center",
                }}>
                  <div style={{ fontSize: "1rem" }}>{g.icon}</div>
                  <div style={{ fontSize: "0.58rem", color: LA.text3, marginTop: 2 }}>{g.label}</div>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Top professions" icon="💼" subtitle="Métiers des apprenants professionnels" span={1} accent={LA.yellow}>
          {topProfessions.length === 0 ? (
            <div style={{ textAlign: "center", color: LA.text3, padding: "40px 0", fontSize: "0.8rem" }}>Aucune donnée</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {topProfessions.map((p, i) => {
                const total = topProfessions.reduce((acc, x) => acc + Number(x.count), 0);
                const pct = total > 0 ? Math.round((Number(p.count) / total) * 100) : 0;
                const colors = [LA.yellow, LA.orange, LA.pink, LA.purple, LA.cyan, LA.green, LA.blue, LA.yellow];
                const color = colors[i % colors.length];
                return (
                  <div key={p.profession} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <div style={{ width: 20, textAlign: "right", fontSize: "0.68rem", fontWeight: 700, color: i < 3 ? LA.yellow : LA.text3, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0 }}>
                      #{i + 1}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                        <span style={{ fontSize: "0.76rem", fontWeight: 600, color: LA.text, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: "70%" }}>
                          {p.profession}
                        </span>
                        <span style={{ fontSize: "0.72rem", fontWeight: 700, color: color, fontFamily: "'JetBrains Mono', monospace" }}>
                          {pct}%
                        </span>
                      </div>
                      <div style={{ height: 5, borderRadius: 99, background: color + "18", overflow: "hidden" }}>
                        <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: color, transition: "width 0.6s ease" }} />
                      </div>
                    </div>
                    <div style={{ fontSize: "0.72rem", color: LA.text3, flexShrink: 0 }}>{p.count}</div>
                  </div>
                );
              })}
            </div>
          )}
        </ChartCard>

        {/* ── TAUX DE RÉUSSITE PAR NIVEAU & PROFIL ── */}
        <ChartCard title="Taux de réussite — Enfants vs Professionnels" icon="🏆" subtitle="Performance par niveau (Débutant · Intermédiaire · Expert)" span={2} accent={LA.orange}>
          {/* Profile filter pills */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {[
              { key: "ALL",           icon: "🌐", label: "Tous",           color: LA.blue },
              { key: "ENFANT",        icon: "👶", label: "Enfants",        color: LA.pink },
              { key: "PROFESSIONNEL", icon: "💼", label: "Professionnels", color: LA.yellow },
            ].map(p => {
              const isActive = activeReussiteProfile === p.key;
              return (
                <button key={p.key} onClick={() => setActiveReussiteProfile(p.key)} style={{
                  padding: "6px 14px", borderRadius: 99,
                  border: `1px solid ${isActive ? p.color : LA.cardBorder}`,
                  background: isActive ? p.color + "18" : "transparent",
                  color: isActive ? p.color : LA.text2,
                  fontSize: "0.76rem", fontWeight: 700, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 5,
                  transition: "all 0.15s",
                }}>
                  <span>{p.icon}</span>{p.label}
                </button>
              );
            })}
          </div>

          {/* 3 level cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
            {[
              { niveau: "DEBUTANT",      icon: "🌱", color: LA.green,  label: "Débutant" },
              { niveau: "INTERMEDIAIRE", icon: "⚡", color: LA.cyan,   label: "Intermédiaire" },
              { niveau: "EXPERT",        icon: "🔥", color: LA.purple, label: "Expert" },
            ].map(({ niveau, icon, color, label }) => {
              const row = (tauxParProfilNiveau[activeReussiteProfile] || []).find(r => r.niveau === niveau) || {};
              const score = parseFloat(row.tauxReussite ?? row.scoreMoyen ?? 0);
              const pct = Math.min(100, Math.round(score));
              const scoreColor = score >= 75 ? LA.green : score >= 50 ? LA.yellow : score > 0 ? "#ef4444" : LA.text3;
              const scoreLabel = score >= 75 ? "Excellent" : score >= 50 ? "Correct" : score > 0 ? "À améliorer" : "Aucune donnée";

              // sub-breakdown enfant vs pro (visible quand ALL)
              const eRow = (tauxParProfilNiveau.ENFANT || []).find(r => r.niveau === niveau) || {};
              const pRow = (tauxParProfilNiveau.PROFESSIONNEL || []).find(r => r.niveau === niveau) || {};
              const eScore = parseFloat(eRow.tauxReussite ?? 0);
              const pScore = parseFloat(pRow.tauxReussite ?? 0);

              return (
                <div key={niveau} style={{
                  background: "#f8faff", border: `1px solid ${color}22`,
                  borderRadius: 16, padding: "18px 16px",
                  position: "relative", overflow: "hidden",
                  transition: "box-shadow 0.2s",
                }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = `0 4px 20px ${color}22`}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
                >
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(to right, ${color}88, ${color})` }} />
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>{icon}</div>
                    <div>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: LA.text, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
                      <div style={{ fontSize: "0.62rem", color: LA.text3 }}>{row.count ?? 0} apprenants</div>
                    </div>
                  </div>

                  <div style={{ textAlign: "center", marginBottom: 12 }}>
                    <div style={{ fontSize: "2.6rem", fontWeight: 800, lineHeight: 1, color: scoreColor, fontFamily: "'JetBrains Mono', monospace" }}>
                      {score > 0 ? `${score.toFixed(1)}%` : "—"}
                    </div>
                    <div style={{ fontSize: "0.68rem", color: scoreColor, fontWeight: 700, marginTop: 4 }}>{scoreLabel}</div>
                  </div>

                  <div style={{ height: 7, borderRadius: 99, background: color + "18", overflow: "hidden", marginBottom: 12 }}>
                    <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: `linear-gradient(to right, ${color}88, ${color})`, transition: "width 0.8s ease" }} />
                  </div>

                  {activeReussiteProfile === "ALL" && (
                    <div style={{ display: "flex", gap: 6 }}>
                      {[
                        { label: "Enfants", score: eScore, color: LA.pink, icon: "👶" },
                        { label: "Pros",    score: pScore, color: LA.yellow, icon: "💼" },
                      ].map(p => (
                        <div key={p.label} style={{
                          flex: 1, background: p.color + "0f", border: `1px solid ${p.color}22`,
                          borderRadius: 8, padding: "6px 8px", textAlign: "center",
                        }}>
                          <div style={{ fontSize: "0.6rem", color: LA.text3, marginBottom: 2 }}>{p.icon} {p.label}</div>
                          <div style={{ fontSize: "0.9rem", fontWeight: 800, color: p.color, fontFamily: "'JetBrains Mono', monospace" }}>
                            {p.score > 0 ? `${p.score.toFixed(1)}%` : "—"}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Comparison bar chart */}
          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              data={["DEBUTANT", "INTERMEDIAIRE", "EXPERT"].map(n => {
                const eRow = (tauxParProfilNiveau.ENFANT || []).find(r => r.niveau === n) || {};
                const pRow = (tauxParProfilNiveau.PROFESSIONNEL || []).find(r => r.niveau === n) || {};
                return {
                  niveau: n === "INTERMEDIAIRE" ? "INTERM." : n,
                  Enfants: parseFloat((eRow.tauxReussite ?? 0)).toFixed(1),
                  Pros: parseFloat((pRow.tauxReussite ?? 0)).toFixed(1),
                };
              })}
              margin={{ top: 4, right: 16, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradEnfant" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LA.pink} stopOpacity={1} />
                  <stop offset="100%" stopColor={LA.pink} stopOpacity={0.5} />
                </linearGradient>
                <linearGradient id="gradPro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LA.yellow} stopOpacity={1} />
                  <stop offset="100%" stopColor={LA.yellow} stopOpacity={0.5} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={LA.grid} />
              <XAxis dataKey="niveau" tick={axisStyle} />
              <YAxis tick={axisStyle} domain={[0, 100]} unit="%" />
              <Tooltip content={<ChartTooltip unit="%" />} />
              <Legend formatter={v => <span style={{ color: LA.text2, fontSize: "0.75rem" }}>{v}</span>} />
              <Bar dataKey="Enfants" fill="url(#gradEnfant)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Pros"    fill="url(#gradPro)"    radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* ── TAUX D'ÉCHEC PAR NIVEAU & PROFIL ── */}
        <ChartCard title="Taux d'échec — Enfants vs Professionnels" icon="⚠️" subtitle="Score < 50% · par niveau (Débutant · Intermédiaire · Expert)" span={2} accent="#ef4444">
          {/* Profile filter pills */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
            {[
              { key: "ALL",           icon: "🌐", label: "Tous",           color: LA.blue },
              { key: "ENFANT",        icon: "👶", label: "Enfants",        color: LA.pink },
              { key: "PROFESSIONNEL", icon: "💼", label: "Professionnels", color: LA.yellow },
            ].map(p => {
              const isActive = activeEchecProfile === p.key;
              return (
                <button key={p.key} onClick={() => setActiveEchecProfile(p.key)} style={{
                  padding: "6px 14px", borderRadius: 99,
                  border: `1px solid ${isActive ? p.color : LA.cardBorder}`,
                  background: isActive ? p.color + "18" : "transparent",
                  color: isActive ? p.color : LA.text2,
                  fontSize: "0.76rem", fontWeight: 700, cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 5,
                  transition: "all 0.15s",
                }}>
                  <span>{p.icon}</span>{p.label}
                </button>
              );
            })}
          </div>

          {/* 3 level cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
            {[
              { niveau: "DEBUTANT",      icon: "🌱", color: LA.green,  label: "Débutant" },
              { niveau: "INTERMEDIAIRE", icon: "⚡", color: LA.cyan,   label: "Intermédiaire" },
              { niveau: "EXPERT",        icon: "🔥", color: LA.purple, label: "Expert" },
            ].map(({ niveau, icon, color, label }) => {
              const row = (tauxParProfilNiveau[activeEchecProfile] || []).find(r => r.niveau === niveau) || {};
              const reussite = parseFloat(row.tauxReussite ?? 0);
              // Taux d'échec = 100 - taux de réussite (uniquement si données dispo)
              const echec = reussite > 0 ? Math.max(0, Math.round((100 - reussite) * 10) / 10) : 0;
              const pct = Math.min(100, echec);
              // Rouge grave si > 60%, orange si > 30%, vert si faible
              const echecColor = echec > 60 ? "#ef4444" : echec > 30 ? LA.orange : echec > 0 ? LA.green : LA.text3;
              const echecLabel = echec > 60 ? "Critique" : echec > 30 ? "Préoccupant" : echec > 0 ? "Acceptable" : "Aucune donnée";

              const eRow = (tauxParProfilNiveau.ENFANT || []).find(r => r.niveau === niveau) || {};
              const pRow = (tauxParProfilNiveau.PROFESSIONNEL || []).find(r => r.niveau === niveau) || {};
              const eEchec = parseFloat(eRow.tauxReussite ?? 0) > 0 ? Math.max(0, Math.round((100 - parseFloat(eRow.tauxReussite)) * 10) / 10) : 0;
              const pEchec = parseFloat(pRow.tauxReussite ?? 0) > 0 ? Math.max(0, Math.round((100 - parseFloat(pRow.tauxReussite)) * 10) / 10) : 0;

              return (
                <div key={niveau} style={{
                  background: "#fff8f8", border: `1px solid ${echecColor}22`,
                  borderRadius: 16, padding: "18px 16px",
                  position: "relative", overflow: "hidden",
                  transition: "box-shadow 0.2s",
                }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = `0 4px 20px ${echecColor}22`}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}
                >
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(to right, ${echecColor}88, ${echecColor})` }} />
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: color + "18", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.1rem" }}>{icon}</div>
                    <div>
                      <div style={{ fontSize: "0.72rem", fontWeight: 700, color: LA.text, textTransform: "uppercase", letterSpacing: "0.05em" }}>{label}</div>
                      <div style={{ fontSize: "0.62rem", color: LA.text3 }}>{row.count ?? 0} apprenants</div>
                    </div>
                  </div>

                  <div style={{ textAlign: "center", marginBottom: 12 }}>
                    <div style={{ fontSize: "2.6rem", fontWeight: 800, lineHeight: 1, color: echecColor, fontFamily: "'JetBrains Mono', monospace" }}>
                      {echec > 0 ? `${echec.toFixed(1)}%` : "—"}
                    </div>
                    <div style={{ fontSize: "0.68rem", color: echecColor, fontWeight: 700, marginTop: 4 }}>{echecLabel}</div>
                  </div>

                  {/* Progress bar — inversée visuellement (rouge = mauvais) */}
                  <div style={{ height: 7, borderRadius: 99, background: "#ef444415", overflow: "hidden", marginBottom: 12 }}>
                    <div style={{ height: "100%", width: `${pct}%`, borderRadius: 99, background: `linear-gradient(to right, ${echecColor}88, ${echecColor})`, transition: "width 0.8s ease" }} />
                  </div>

                  {activeEchecProfile === "ALL" && (
                    <div style={{ display: "flex", gap: 6 }}>
                      {[
                        { label: "Enfants", echec: eEchec, color: LA.pink,   icon: "👶" },
                        { label: "Pros",    echec: pEchec, color: LA.yellow, icon: "💼" },
                      ].map(p => (
                        <div key={p.label} style={{
                          flex: 1, background: p.color + "0f", border: `1px solid ${p.color}22`,
                          borderRadius: 8, padding: "6px 8px", textAlign: "center",
                        }}>
                          <div style={{ fontSize: "0.6rem", color: LA.text3, marginBottom: 2 }}>{p.icon} {p.label}</div>
                          <div style={{ fontSize: "0.9rem", fontWeight: 800, color: p.echec > 50 ? "#ef4444" : p.color, fontFamily: "'JetBrains Mono', monospace" }}>
                            {p.echec > 0 ? `${p.echec.toFixed(1)}%` : "—"}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Comparison bar chart — échec */}
          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              data={["DEBUTANT", "INTERMEDIAIRE", "EXPERT"].map(n => {
                const eRow = (tauxParProfilNiveau.ENFANT || []).find(r => r.niveau === n) || {};
                const pRow = (tauxParProfilNiveau.PROFESSIONNEL || []).find(r => r.niveau === n) || {};
                const eR = parseFloat(eRow.tauxReussite ?? 0);
                const pR = parseFloat(pRow.tauxReussite ?? 0);
                return {
                  niveau: n === "INTERMEDIAIRE" ? "INTERM." : n,
                  Enfants: eR > 0 ? parseFloat((100 - eR).toFixed(1)) : 0,
                  Pros:    pR > 0 ? parseFloat((100 - pR).toFixed(1)) : 0,
                };
              })}
              margin={{ top: 4, right: 16, left: -10, bottom: 0 }}
            >
              <defs>
                <linearGradient id="gradEchecEnfant" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.9} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0.4} />
                </linearGradient>
                <linearGradient id="gradEchecPro" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={LA.orange} stopOpacity={0.9} />
                  <stop offset="100%" stopColor={LA.orange} stopOpacity={0.4} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={LA.grid} />
              <XAxis dataKey="niveau" tick={axisStyle} />
              <YAxis tick={axisStyle} domain={[0, 100]} unit="%" />
              <Tooltip content={<ChartTooltip unit="%" />} />
              <Legend formatter={v => <span style={{ color: LA.text2, fontSize: "0.75rem" }}>{v}</span>} />
              <Bar dataKey="Enfants" fill="url(#gradEchecEnfant)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="Pros"    fill="url(#gradEchecPro)"    radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

      </div>
    </div>
  );
}

// ── TABLEAU DE BORD ───────────────────────────────────────────────
function TableauDeBordSection() {
  const [tab, setTab] = useState("overview");
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [refreshKey, setRefreshKey] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ profil: "ALL", niveau: "ALL", periode: "ALL" });
  const [appliedFilters, setAppliedFilters] = useState({ profil: "ALL", niveau: "ALL", periode: "ALL" });

  const activeFilterCount = Object.values(appliedFilters).filter(v => v !== "ALL").length;

  const refresh = () => { setLastUpdate(new Date()); setRefreshKey(k => k + 1); };

  const applyFilters = () => {
    setAppliedFilters({ ...filters });
    setShowFilters(false);
    setRefreshKey(k => k + 1);
  };

  const resetFilters = () => {
    const empty = { profil: "ALL", niveau: "ALL", periode: "ALL" };
    setFilters(empty);
    setAppliedFilters(empty);
    setRefreshKey(k => k + 1);
  };

  const tabs = [
    { id: "overview", label: "Vue d'ensemble" },
    { id: "analytics", label: "Analytics" },
    { id: "users", label: "Utilisateurs" },
  ];

  const tabContent = {
    overview: <OverviewSection key={`ov-${refreshKey}`} filters={appliedFilters} />,
    analytics: <AnalyticsSection key={`an-${refreshKey}`} filters={appliedFilters} />,
    users: <UsersSection key={`us-${refreshKey}`} filters={appliedFilters} />,
  };

  return (
    <div style={{ animation: "fadeUp 0.3s ease" }}>
      {/* Header */}
      <div style={{ marginBottom: 0 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 6 }}>
          <div>
            <h2 style={{ display: "flex", alignItems: "center", gap: 10, fontSize: "1.3rem", fontWeight: 700, color: T.text, letterSpacing: "-0.02em" }}>
              <span style={{ fontSize: "1.1rem" }}>📊</span> Tableau de bord
            </h2>
            <p style={{ fontSize: "0.7rem", color: T.text2, marginTop: 3 }}>
              Dernière mise à jour : {lastUpdate.toLocaleDateString("fr-FR")} {lastUpdate.toLocaleTimeString("fr-FR")}
            </p>
          </div>
          <button onClick={refresh} style={{
            display: "flex", alignItems: "center", gap: 7,
            padding: "8px 16px", borderRadius: 8, border: `1px solid ${T.border}`,
            background: "rgba(56,189,248,0.06)", color: T.text2,
            fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
            transition: "all 0.15s",
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.color = T.accent; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.text2; }}
          >
            <span style={{ fontSize: "0.85rem" }}>↻</span> Actualiser
          </button>
        </div>

        {/* ── FILTERS BAR ── */}
        <div style={{ marginBottom: 0 }}>
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "6px 14px",
            background: "rgba(56,189,248,0.04)",
            border: `1px solid ${showFilters ? T.accent + "66" : T.border}`,
            borderRadius: showFilters ? "8px 8px 0 0" : 8,
            transition: "all 0.2s",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: T.text2, fontSize: "0.72rem", fontWeight: 600 }}>
              <span>▼</span> Filtres
              {activeFilterCount > 0 && (
                <div style={{ background: T.accent, color: "#000", borderRadius: 99, padding: "1px 7px", fontSize: "0.65rem", fontWeight: 800 }}>
                  {activeFilterCount} actif{activeFilterCount > 1 ? "s" : ""}
                </div>
              )}
              {activeFilterCount > 0 && (
                <button onClick={resetFilters} style={{ background: "none", border: "none", color: T.danger, fontSize: "0.68rem", cursor: "pointer", fontWeight: 600, padding: 0 }}>
                  Effacer ✕
                </button>
              )}
            </div>
            <button onClick={() => setShowFilters(v => !v)} style={{
              background: showFilters ? T.accent + "18" : "none",
              border: `1px solid ${showFilters ? T.accent + "44" : "transparent"}`,
              borderRadius: 6, color: T.accent, fontSize: "0.7rem",
              cursor: "pointer", fontWeight: 600, padding: "3px 10px",
              transition: "all 0.15s",
            }}>
              {showFilters ? "▲ Masquer" : "▼ Afficher les filtres"}
            </button>
          </div>

          {/* Panneau de filtres déroulant */}
          {showFilters && (
            <div style={{
              border: `1px solid ${T.accent + "44"}`, borderTop: "none",
              borderRadius: "0 0 8px 8px",
              background: "rgba(56,189,248,0.03)",
              padding: "16px 18px",
              display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16,
              animation: "fadeUp 0.15s ease",
            }}>
              {/* Profil */}
              <div>
                <div style={{ fontSize: "0.65rem", fontWeight: 700, color: T.text2, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                  👤 Profil
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {[
                    { val: "ALL", label: "🌐 Tous les profils" },
                    { val: "ENFANT", label: "👶 Enfants" },
                    { val: "PROFESSIONNEL", label: "💼 Professionnels" },
                  ].map(opt => (
                    <label key={opt.val} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.78rem", color: filters.profil === opt.val ? T.accent : T.text }}>
                      <input type="radio" name="profil" value={opt.val}
                        checked={filters.profil === opt.val}
                        onChange={() => setFilters(f => ({ ...f, profil: opt.val }))}
                        style={{ accentColor: T.accent }}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Niveau */}
              <div>
                <div style={{ fontSize: "0.65rem", fontWeight: 700, color: T.text2, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                  🏅 Niveau
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {[
                    { val: "ALL",           label: "🌐 Tous les niveaux" },
                    { val: "DEBUTANT",      label: "🌱 Débutant" },
                    { val: "INTERMEDIAIRE", label: "⚡ Intermédiaire" },
                    { val: "EXPERT",        label: "🔥 Expert" },
                  ].map(opt => (
                    <label key={opt.val} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.78rem", color: filters.niveau === opt.val ? T.accent : T.text }}>
                      <input type="radio" name="niveau" value={opt.val}
                        checked={filters.niveau === opt.val}
                        onChange={() => setFilters(f => ({ ...f, niveau: opt.val }))}
                        style={{ accentColor: T.accent }}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Période */}
              <div>
                <div style={{ fontSize: "0.65rem", fontWeight: 700, color: T.text2, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 8 }}>
                  📅 Période
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  {[
                    { val: "ALL",   label: "📆 Toute la période" },
                    { val: "7d",    label: "🕐 7 derniers jours" },
                    { val: "30d",   label: "🗓️ 30 derniers jours" },
                    { val: "90d",   label: "📊 3 derniers mois" },
                  ].map(opt => (
                    <label key={opt.val} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: "0.78rem", color: filters.periode === opt.val ? T.accent : T.text }}>
                      <input type="radio" name="periode" value={opt.val}
                        checked={filters.periode === opt.val}
                        onChange={() => setFilters(f => ({ ...f, periode: opt.val }))}
                        style={{ accentColor: T.accent }}
                      />
                      {opt.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Boutons action */}
              <div style={{ gridColumn: "1 / -1", display: "flex", justifyContent: "flex-end", gap: 10, paddingTop: 10, borderTop: `1px solid ${T.border}` }}>
                <button onClick={resetFilters} style={{
                  padding: "7px 16px", borderRadius: 7, border: `1px solid ${T.border}`,
                  background: "transparent", color: T.text2, fontSize: "0.78rem", fontWeight: 600, cursor: "pointer",
                }}>
                  Réinitialiser
                </button>
                <button onClick={applyFilters} style={{
                  padding: "7px 20px", borderRadius: 7, border: "none",
                  background: T.accent, color: "#000", fontSize: "0.78rem", fontWeight: 700, cursor: "pointer",
                }}>
                  ✓ Appliquer
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0, borderBottom: `2px solid ${T.border}`, marginTop: 20, marginBottom: 24 }}>
          {tabs.map(t => {
            const isActive = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)} style={{
                background: "none", border: "none",
                padding: "10px 20px",
                fontSize: "0.85rem", fontWeight: isActive ? 700 : 500,
                color: isActive ? T.accent : T.text2,
                cursor: "pointer",
                borderBottom: isActive ? `2px solid ${T.accent}` : "2px solid transparent",
                marginBottom: -2,
                transition: "all 0.15s",
                letterSpacing: "-0.01em",
              }}>
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tabContent[tab]}
    </div>
  );
}

  const SECTIONS = {
"tableau-de-bord": TableauDeBordSection,
users: UsersSection,
sessions: SessionsSection,
cours: CoursSection,
 quiz: QuizSection,
questions: QuestionsSection,
 options: OptionsSection,
 logs: AdminLogsSection, // ← NOUVEAU
};  

// ─────────────────────────────────────────────────────────────────
// MAIN DASHBOARD
// ─────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const navigate = useNavigate();
  const [section, setSection] = useState(() => sessionStorage.getItem("adminSection") || "tableau-de-bord");
  const [collapsed, setCollapsed] = useState(false);
  const email = localStorage.getItem("adminEmail") || "Admin";

  const goTo = (id) => { sessionStorage.setItem("adminSection", id); setSection(id); };

  const logout = () => {
    ["adminToken", "adminEmail", "accessToken"].forEach(k => localStorage.removeItem(k));
    sessionStorage.removeItem("adminSection");
    navigate("/");
    //navigate("/admin/login");
  };

  const active = MENU.find(m => m.id === section) || MENU[0];
  const ActiveSection = SECTIONS[section] || OverviewSection;

  const groups = {};
  MENU.forEach(m => { if (!groups[m.group]) groups[m.group] = []; groups[m.group].push(m); });

  const sideW = collapsed ? 68 : 240;

  return (
    <>
      <style>{css}</style>
      <div style={{ display: "flex", minHeight: "100vh", background: T.bg }}>

        {/* SIDEBAR */}
        <aside style={{
          width: sideW, background: T.sidebar,
          borderRight: `1px solid ${T.border}`,
          display: "flex", flexDirection: "column", flexShrink: 0,
          position: "sticky", top: 0, height: "100vh",
          transition: "width 0.25s ease", overflow: "hidden",
        }}>
          {/* Logo — "CyberSafe" */}
          <div style={{ padding: "20px 16px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 12, justifyContent: collapsed ? "center" : "flex-start" }}>
            <div style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: `linear-gradient(135deg, ${T.accent}, ${T.purple})`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1rem",
              boxShadow: `0 0 20px ${T.accent}40`,
            }}>🛡️</div>
            {!collapsed && (
              <div>
                <div style={{ fontSize: "0.88rem", fontWeight: 700, color: T.text, letterSpacing: "-0.01em" }}>CyberSafe</div>
                <div style={{ fontSize: "0.62rem", color: T.accent, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.1em" }}>Admin Panel</div>
              </div>
            )}
            <button onClick={() => setCollapsed(c => !c)} style={{
              marginLeft: "auto", background: "none", border: "none",
              color: T.text2, cursor: "pointer", fontSize: "0.9rem", padding: 4,
              display: "flex", alignItems: "center",
            }}>
              {collapsed ? "→" : "←"}
            </button>
          </div>

          {/* Nav */}
          <nav style={{ flex: 1, padding: "12px 10px", overflowY: "auto", overflowX: "hidden" }}>
            {Object.entries(groups).map(([grpLabel, items]) => (
              <div key={grpLabel} style={{ marginBottom: 8 }}>
                {!collapsed && (
                  <div style={{
                    fontSize: "0.6rem", color: T.text2, fontWeight: 700,
                    textTransform: "uppercase", letterSpacing: "0.12em",
                    padding: "10px 12px 6px",
                  }}>{grpLabel}</div>
                )}
                {items.map(m => {
                  const isActive = section === m.id;
                  return (
                    <button key={m.id} onClick={() => goTo(m.id)} title={collapsed ? m.label : undefined} style={{
                      width: "100%", display: "flex", alignItems: "center",
                      gap: 10, padding: "9px 12px",
                      borderRadius: 10, border: "none",
                      background: isActive ? `rgba(56,189,248,0.12)` : "transparent",
                      color: isActive ? T.text : T.text2,
                      fontSize: "0.858rem", fontWeight: isActive ? 600 : 500,
                      cursor: "pointer", marginBottom: 2,
                      borderLeft: isActive ? `2px solid ${T.accent}` : "2px solid transparent",
                      transition: "all 0.15s",
                      justifyContent: collapsed ? "center" : "flex-start",
                    }}
                      onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
                      onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = "transparent"; }}
                    >
                      <span style={{ fontSize: "1rem", flexShrink: 0 }}>{m.icon}</span>
                      {!collapsed && <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{m.label}</span>}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* User footer */}
          <div style={{ padding: "14px 12px", borderTop: `1px solid ${T.border}` }}>
            {!collapsed && (
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10, overflow: "hidden" }}>
                <div style={{
                  width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                  background: `linear-gradient(135deg, ${T.accent}, ${T.purple})`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.8rem", fontWeight: 700, color: "#000",
                }}>
                  {email[0]?.toUpperCase()}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: "0.78rem", fontWeight: 600, color: T.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</div>
                  <div style={{ fontSize: "0.63rem", color: T.green, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ width: 6, height: 6, borderRadius: "50%", background: T.green, display: "inline-block" }} />
                    Administrateur
                  </div>
                </div>
              </div>
            )}
            <button onClick={logout} style={{
              ...btn(T.dangerBg, { color: T.danger, width: "100%", justifyContent: "center", padding: "8px 14px" }),
            }}>
              {collapsed ? "⏻" : <><span>⏻</span> Déconnexion</>}
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main style={{ flex: 1, padding: "28px 32px", overflowY: "auto", minWidth: 0 }}>
          {section !== "tableau-de-bord" && (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
              <div>
                <h1 style={{ fontSize: "1.45rem", fontWeight: 700, color: T.text, letterSpacing: "-0.02em", display: "flex", alignItems: "center", gap: 10 }}>
                  <span>{active.icon}</span>
                  <span>{active.label}</span>
                </h1>
                <p style={{ color: T.text2, fontSize: "0.78rem", marginTop: 2 }}>
                  CyberSafe Academy — Administration
                </p>
              </div>
              <div style={{
                fontSize: "0.75rem", color: T.text2,
                background: "rgba(56,189,248,0.06)",
                padding: "8px 16px", borderRadius: 99,
                border: `1px solid ${T.border}`,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                {new Date().toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long", year: "numeric" })}
              </div>
            </div>
          )}

          <ActiveSection key={section} />
        </main>
      </div>
    </>
  );
}