// ProLevelSelect.jsx
// Page de sélection de niveaux pour les professionnels
// Fallback si le utilisateur n'a pas de niveau défini

import { useNavigate } from "react-router-dom";

export default function ProLevelSelect() {
  const navigate = useNavigate();

  const levels = [
    {
      id: "debutant",
      label: "Débutant",
      emoji: "🌱",
      color: "#22d3ee",
      route: "/DashboardProDebutant",
      desc: "Commencez par les fondamentaux"
    },
    {
      id: "intermediaire",
      label: "Intermédiaire",
      emoji: "⚡",
      color: "#a78bfa",
      route: "/DashboardProIntermediare",
      desc: "Techniques avancées de défense"
    },
    {
      id: "expert",
      label: "Expert",
      emoji: "🔥",
      color: "#f87171",
      route: "/DashboardProExpert",
      desc: "Maîtrise totale de la cybersécurité"
    },
  ];

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg,#f0f4ff 0%,#faf5ff 50%,#f0fdf4 100%)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
      fontFamily: "'Plus Jakarta Sans', sans-serif"
    }}>
      <button
        onClick={() => navigate(-1)}
        style={{
          position: "absolute",
          top: 20,
          left: 20,
          padding: "8px 16px",
          background: "#f3f4f6",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          cursor: "pointer",
          fontSize: "14px",
          fontWeight: 600,
        }}
      >
        ← Retour
      </button>

      <div style={{ textAlign: "center", marginBottom: 40 }}>
        <h1 style={{ fontSize: "2.5rem", marginBottom: 10, color: "#1e293b", fontWeight: 800 }}>
          Choisissez votre niveau 🛡️
        </h1>
        <p style={{ fontSize: "1rem", color: "#64748b", maxWidth: 500 }}>
          Sélectionnez le niveau qui correspond à votre expertise en cybersécurité
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 24,
        maxWidth: 1000,
        width: "100%"
      }}>
        {levels.map(level => (
          <div
            key={level.id}
            onClick={() => navigate(level.route)}
            style={{
              padding: 40,
              borderRadius: 20,
              background: "white",
              border: `2px solid ${level.color}44`,
              cursor: "pointer",
              transition: "all 0.3s ease",
              textAlign: "center",
              boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = "translateY(-8px) scale(1.02)";
              e.currentTarget.style.boxShadow = `0 16px 48px ${level.color}33`;
              e.currentTarget.style.borderColor = level.color;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = "translateY(0) scale(1)";
              e.currentTarget.style.boxShadow = "0 4px 24px rgba(0,0,0,0.08)";
              e.currentTarget.style.borderColor = `${level.color}44`;
            }}
          >
            <div style={{ fontSize: "4rem", marginBottom: 20 }}>{level.emoji}</div>
            <h3 style={{ fontSize: "1.6rem", fontWeight: 800, color: level.color, marginBottom: 12 }}>
              {level.label}
            </h3>
            <p style={{ fontSize: "0.95rem", color: "#64748b", marginBottom: 24 }}>
              {level.desc}
            </p>
            <button
              style={{
                padding: "12px 28px",
                background: level.color,
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontSize: "15px",
                fontWeight: 700,
                transition: "all 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.9";
                e.currentTarget.style.transform = "scale(1.05)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              Sélectionner →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
