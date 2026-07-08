// src/components/AttestationButton.jsx
// Attestation professionnelle — style formel avec logo ANCS (Agence Nationale de la Cybersécurité)

import React, { useState } from 'react';

function buildAttestationHTML({ userName, profil, reference, dateStr }) {
  const isEnfant = profil === 'ENFANT';
  const profilLabel = isEnfant
    ? 'Cyberhéros Junior — Parcours Enfant Expert'
    : 'Professionnel·le en Cybersécurité — Parcours Expert';

  const descriptionText = isEnfant
    ? `a participé et complété avec succès l'intégralité du parcours <strong>Expert Cybersécurité Junior</strong>
       de la plateforme <strong>SafeCyber Academy</strong>, en partenariat avec l'<strong>Agence Nationale
       de la Cybersécurité (ANCS)</strong> de la République Tunisienne.<br/>
       L'ensemble des modules pédagogiques, sessions de formation et quiz finaux ont été validés avec succès,
       attestant d'une maîtrise solide des fondamentaux de la cybersécurité.`
    : `a participé et complété avec succès l'intégralité du parcours <strong>Expert en Cybersécurité</strong>
       de la plateforme <strong>SafeCyber Academy</strong>, en partenariat avec l'<strong>Agence Nationale
       de la Cybersécurité (ANCS)</strong> de la République Tunisienne.<br/>
       L'ensemble des modules, sessions de formation et quiz finaux ont été validés avec succès,
       attestant d'une maîtrise complète des compétences en cybersécurité de <strong>niveau Expert</strong>.`;

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8"/>
<title>Attestation de Participation — SafeCyber Academy</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Cinzel:wght@400;600;700&display=swap');

  *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

  @page { size: A4 landscape; margin: 0; }

  html, body {
    width: 297mm;
    height: 210mm;
    background: #fff;
  }

  .page {
    width: 297mm;
    height: 210mm;
    background: #ffffff;
    position: relative;
    overflow: hidden;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: 'EB Garamond', Georgia, serif;
  }

  /* ── Fond navy sur les bords (coins) ── */
  .corner-tl, .corner-tr, .corner-bl, .corner-br {
    position: absolute;
    width: 38mm;
    height: 38mm;
    background: #0f2051;
    z-index: 0;
  }
  .corner-tl { top: 0; left: 0; clip-path: polygon(0 0, 100% 0, 0 100%); }
  .corner-tr { top: 0; right: 0; clip-path: polygon(0 0, 100% 0, 100% 100%); }
  .corner-bl { bottom: 0; left: 0; clip-path: polygon(0 0, 0 100%, 100% 100%); }
  .corner-br { bottom: 0; right: 0; clip-path: polygon(100% 0, 0 100%, 100% 100%); }

  /* ── Ornements dorés aux coins ── */
  .ornament {
    position: absolute;
    width: 18mm;
    height: 18mm;
    z-index: 2;
  }
  .ornament svg { width: 100%; height: 100%; }
  .orn-tl { top: 5mm; left: 5mm; }
  .orn-tr { top: 5mm; right: 5mm; transform: scaleX(-1); }
  .orn-bl { bottom: 5mm; left: 5mm; transform: scaleY(-1); }
  .orn-br { bottom: 5mm; right: 5mm; transform: scale(-1); }

  /* ── Bordures ── */
  .border-outer {
    position: absolute;
    inset: 8mm;
    border: 2.5px solid #0f2051;
    z-index: 1;
    pointer-events: none;
  }
  .border-inner {
    position: absolute;
    inset: 11mm;
    border: 1px solid #c9a84c;
    z-index: 1;
    pointer-events: none;
  }

  /* ── Contenu ── */
  .content {
    position: relative;
    z-index: 3;
    width: 100%;
    padding: 16mm 26mm 12mm;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0;
  }

  /* Header : ANCS logo + titre + SafeCyber logo */
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    margin-bottom: 5mm;
  }

  /* ANCS bloc logo */
  .ancs-logo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 5px 10px;
    border: 1.5px solid #0f2051;
    border-radius: 4px;
    min-width: 40mm;
  }
  .ancs-shield {
    width: 32px;
    height: 32px;
  }
  .ancs-name {
    font-family: 'Cinzel', serif;
    font-size: 5.2px;
    font-weight: 600;
    color: #0f2051;
    letter-spacing: 0.04em;
    text-align: center;
    line-height: 1.5;
    text-transform: uppercase;
  }
  .ancs-sub {
    font-size: 5px;
    color: #666;
    letter-spacing: 0.03em;
    text-align: center;
  }

  /* Titre central */
  .title-block {
    text-align: center;
    flex: 1;
    padding: 0 8mm;
  }
  .title-main {
    font-family: 'Cinzel', serif;
    font-size: 22px;
    font-weight: 700;
    color: #0f2051;
    letter-spacing: 0.04em;
    line-height: 1.1;
  }
  .title-sub {
    font-family: 'Cinzel', serif;
    font-size: 9px;
    font-weight: 400;
    color: #c9a84c;
    letter-spacing: 0.25em;
    text-transform: uppercase;
    margin-top: 3px;
  }

  /* SafeCyber logo bloc */
  .safecyber-logo {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 3px;
    min-width: 40mm;
  }
  .sc-icon {
    width: 36px;
    height: 36px;
  }
  .sc-name {
    font-family: 'Cinzel', serif;
    font-size: 7px;
    font-weight: 700;
    color: #0f2051;
    letter-spacing: 0.1em;
  }

  /* Séparateur doré */
  .divider {
    width: 100%;
    display: flex;
    align-items: center;
    gap: 4mm;
    margin: 4mm 0;
  }
  .divider-line {
    flex: 1;
    height: 1px;
    background: linear-gradient(90deg, transparent, #c9a84c 30%, #c9a84c 70%, transparent);
  }
  .divider-diamond {
    width: 7px;
    height: 7px;
    background: #c9a84c;
    transform: rotate(45deg);
    flex-shrink: 0;
  }

  /* Certifie que */
  .certify-text {
    font-size: 10px;
    color: #444;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    text-align: center;
    margin-bottom: 2mm;
    font-style: italic;
  }

  /* Nom */
  .name {
    font-family: 'Cormorant Garamond', 'EB Garamond', Georgia, serif;
    font-size: 38px;
    font-weight: 600;
    font-style: italic;
    color: #0f2051;
    text-align: center;
    line-height: 1;
    margin-bottom: 1.5mm;
  }

  /* Sous-titre profil */
  .profil-label {
    font-size: 8.5px;
    color: #c9a84c;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    text-align: center;
    font-family: 'Cinzel', serif;
    margin-bottom: 4mm;
  }

  /* Description */
  .description {
    font-size: 9.5px;
    color: #3a3a3a;
    line-height: 1.75;
    text-align: center;
    max-width: 200mm;
    margin: 0 auto;
  }
  .description strong {
    color: #0f2051;
    font-weight: 600;
  }

  /* Footer */
  .footer {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    width: 100%;
    margin-top: 5mm;
  }

  /* Bloc signature gauche */
  .sig-block {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    min-width: 44mm;
  }
  .sig-line {
    width: 36mm;
    height: 1px;
    background: #0f2051;
    margin-bottom: 2px;
  }
  .sig-name {
    font-size: 7.5px;
    font-weight: 700;
    color: #0f2051;
    letter-spacing: 0.05em;
    text-align: center;
    font-family: 'Cinzel', serif;
  }
  .sig-title {
    font-size: 6.5px;
    color: #666;
    letter-spacing: 0.04em;
    text-align: center;
  }

  /* Tampon central */
  .stamp {
    width: 28mm;
    height: 28mm;
    border-radius: 50%;
    border: 2px solid #c9a84c;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 2px;
    position: relative;
  }
  .stamp::before {
    content: '';
    position: absolute;
    inset: 3px;
    border-radius: 50%;
    border: 1px dashed #c9a84c;
    opacity: 0.6;
  }
  .stamp-stars {
    font-size: 8px;
    letter-spacing: 2px;
    color: #c9a84c;
  }
  .stamp-year {
    font-family: 'Cinzel', serif;
    font-size: 14px;
    font-weight: 700;
    color: #0f2051;
    line-height: 1;
  }
  .stamp-label {
    font-size: 5px;
    color: #0f2051;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-family: 'Cinzel', serif;
    text-align: center;
    line-height: 1.4;
  }

  /* Infos bas droite */
  .info-block {
    text-align: right;
    min-width: 44mm;
  }
  .info-label {
    font-size: 6.5px;
    color: #999;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    margin-bottom: 1px;
  }
  .info-value {
    font-size: 8.5px;
    font-weight: 600;
    color: #0f2051;
    margin-bottom: 3mm;
    font-family: 'Cinzel', serif;
  }
  .ref-badge {
    display: inline-block;
    font-size: 6.5px;
    font-family: 'Courier New', monospace;
    color: #777;
    border: 1px solid #ddd;
    border-radius: 3px;
    padding: 1px 7px;
  }
</style>
</head>
<body>
<div class="page">

  <!-- Coins navy -->
  <div class="corner-tl"></div>
  <div class="corner-tr"></div>
  <div class="corner-bl"></div>
  <div class="corner-br"></div>

  <!-- Ornements dorés -->
  <div class="ornament orn-tl">
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 2 L30 2 L2 30 Z" fill="#c9a84c" opacity="0.9"/>
      <path d="M8 2 L14 2 L2 14 L2 8 Z" fill="#fff" opacity="0.5"/>
      <rect x="2" y="2" width="56" height="1.5" fill="#c9a84c"/>
      <rect x="2" y="2" width="1.5" height="56" fill="#c9a84c"/>
      <rect x="8" y="8" width="20" height="1" fill="#c9a84c" opacity="0.5"/>
      <rect x="8" y="8" width="1" height="20" fill="#c9a84c" opacity="0.5"/>
    </svg>
  </div>
  <div class="ornament orn-tr">
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 2 L30 2 L2 30 Z" fill="#c9a84c" opacity="0.9"/>
      <path d="M8 2 L14 2 L2 14 L2 8 Z" fill="#fff" opacity="0.5"/>
      <rect x="2" y="2" width="56" height="1.5" fill="#c9a84c"/>
      <rect x="2" y="2" width="1.5" height="56" fill="#c9a84c"/>
      <rect x="8" y="8" width="20" height="1" fill="#c9a84c" opacity="0.5"/>
      <rect x="8" y="8" width="1" height="20" fill="#c9a84c" opacity="0.5"/>
    </svg>
  </div>
  <div class="ornament orn-bl">
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 2 L30 2 L2 30 Z" fill="#c9a84c" opacity="0.9"/>
      <path d="M8 2 L14 2 L2 14 L2 8 Z" fill="#fff" opacity="0.5"/>
      <rect x="2" y="2" width="56" height="1.5" fill="#c9a84c"/>
      <rect x="2" y="2" width="1.5" height="56" fill="#c9a84c"/>
      <rect x="8" y="8" width="20" height="1" fill="#c9a84c" opacity="0.5"/>
      <rect x="8" y="8" width="1" height="20" fill="#c9a84c" opacity="0.5"/>
    </svg>
  </div>
  <div class="ornament orn-br">
    <svg viewBox="0 0 60 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 2 L30 2 L2 30 Z" fill="#c9a84c" opacity="0.9"/>
      <path d="M8 2 L14 2 L2 14 L2 8 Z" fill="#fff" opacity="0.5"/>
      <rect x="2" y="2" width="56" height="1.5" fill="#c9a84c"/>
      <rect x="2" y="2" width="1.5" height="56" fill="#c9a84c"/>
      <rect x="8" y="8" width="20" height="1" fill="#c9a84c" opacity="0.5"/>
      <rect x="8" y="8" width="1" height="20" fill="#c9a84c" opacity="0.5"/>
    </svg>
  </div>

  <!-- Bordures -->
  <div class="border-outer"></div>
  <div class="border-inner"></div>

  <!-- Contenu principal -->
  <div class="content">

    <!-- HEADER -->
    <div class="header">
      <!-- Logo ANCS -->
      <div class="ancs-logo">
        <!-- ANCS Shield SVG officiel stylisé -->
        <svg class="ancs-shield" viewBox="0 0 80 90" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M40 3 L75 18 L75 45 C75 65 60 80 40 88 C20 80 5 65 5 45 L5 18 Z" fill="#0f2051"/>
          <path d="M40 10 L68 23 L68 45 C68 62 55 75 40 82 C25 75 12 62 12 45 L12 23 Z" fill="#1a3a7a"/>
          <path d="M40 18 L62 29 L62 45 C62 59 52 70 40 76 C28 70 18 59 18 45 L18 29 Z" fill="#0f2051"/>
          <!-- Verrou symbole -->
          <rect x="28" y="44" width="24" height="18" rx="3" fill="#c9a84c"/>
          <path d="M32 44 L32 38 C32 32 48 32 48 38 L48 44" stroke="#c9a84c" stroke-width="4" fill="none" stroke-linecap="round"/>
          <circle cx="40" cy="53" r="3" fill="#0f2051"/>
        </svg>
        <div class="ancs-name">Agence Nationale<br/>de la Cybersécurité</div>
        <div class="ancs-sub">République Tunisienne</div>
      </div>

      <!-- Titre -->
      <div class="title-block">
        <div class="title-sub">Nous certifions par la présente que</div>
        <div style="height:3px"></div>
        <div class="title-main">Attestation de Participation</div>
      </div>

      <!-- SafeCyber Logo -->
      <div class="safecyber-logo">
        <svg class="sc-icon" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M40 4 L72 20 L72 44 C72 62 58 74 40 80 C22 74 8 62 8 44 L8 20 Z" fill="url(#scGrad)"/>
          <defs>
            <linearGradient id="scGrad" x1="8" y1="4" x2="72" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stop-color="#3b82f6"/>
              <stop offset="100%" stop-color="#1d4ed8"/>
            </linearGradient>
          </defs>
          <path d="M27 38 L36 47 L53 30" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>
        <div class="sc-name">SAFECYBER</div>
      </div>
    </div>

    <!-- Divider -->
    <div class="divider">
      <div class="divider-line"></div>
      <div class="divider-diamond"></div>
      <div class="divider-line"></div>
    </div>

    <!-- Nom -->
    <div class="name">${userName}</div>
    <div class="profil-label">${profilLabel}</div>

    <!-- Description -->
    <div class="description">
      ${descriptionText}
    </div>

    <!-- Divider bas -->
    <div class="divider" style="margin-top:4mm;">
      <div class="divider-line"></div>
      <div class="divider-diamond"></div>
      <div class="divider-line"></div>
    </div>

    <!-- Footer : signatures + tampon + infos -->
    <div class="footer">

      <!-- Signature gauche : Directeur ANCS -->
      <div class="sig-block">
        <div style="height:10mm;display:flex;align-items:flex-end;padding-bottom:3px;">
          <svg width="70" height="28" viewBox="0 0 70 28" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M5 22 C15 18 20 8 30 12 C38 15 35 22 45 18 C52 15 58 10 65 14" stroke="#0f2051" stroke-width="1.8" stroke-linecap="round" fill="none"/>
            <path d="M42 18 C44 14 48 20 46 22" stroke="#0f2051" stroke-width="1.5" stroke-linecap="round" fill="none"/>
          </svg>
        </div>
        <div class="sig-line"></div>
        <div class="sig-name">Directeur Général</div>
        <div class="sig-title">Agence Nationale de la Cybersécurité</div>
      </div>

      <!-- Tampon central -->
      <div class="stamp">
        <div class="stamp-stars">★ ★ ★</div>
        <div class="stamp-year">${new Date().getFullYear()}</div>
        <div class="stamp-label">SafeCyber<br/>Academy</div>
      </div>

      <!-- Infos bas droite -->
      <div class="info-block">
        <div>
          <div class="info-label">Identifiant</div>
          <div class="ref-badge">${reference}</div>
        </div>
        <div style="margin-top:4mm;">
          <div class="info-label">Date de délivrance</div>
          <div class="info-value">${dateStr}</div>
        </div>
      </div>

    </div>
  </div>

</div>
</body>
</html>`;
}

function makeRef() {
  return 'ANCS-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 90000) + 10000);
}

export default function AttestationButton({ userId, userName, profil, style = {} }) {
  const [status, setStatus] = useState('idle');

  const handleDownload = async () => {
    setStatus('loading');
    try {
      // 1. Générer / récupérer l'attestation depuis la BDD (obligatoire)
      const { default: api } = await import('../api/axios');
      const res = await api.post('/api/attestations/generate/' + userId);

      if (!res.data || res.data.error) {
        throw new Error(res.data?.error || 'Erreur lors de la génération de l\'attestation.');
      }

      const reference = res.data.reference || makeRef();
      const dateStr = res.data.dateGeneration
        ? new Date(res.data.dateGeneration).toLocaleDateString('fr-TN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })
        : new Date().toLocaleDateString('fr-TN', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          });

      // 2. Marquer comme téléchargée en BDD
      api.post('/api/attestations/mark-downloaded/' + userId).catch(() => {});

      const html = buildAttestationHTML({
        userName: userName || 'Utilisateur',
        profil: profil || 'PROFESSIONNEL',
        reference,
        dateStr,
      });

      const win = window.open('', '_blank', 'width=1280,height=960');
      if (win) {
        win.document.write(html);
        win.document.close();
        win.focus();
        setTimeout(() => win.print(), 900);
      } else {
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Attestation_' + reference + '.html';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }

      setStatus('done');
    } catch (e) {
      console.error(e);
      setStatus('error');
    }
  };

  const BASE = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    padding: '12px 24px',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 700,
    border: 'none',
    fontFamily: 'inherit',
    transition: 'all .2s',
    ...style,
  };

  if (status === 'loading')
    return (
      <button
        style={{
          ...BASE,
          background: 'rgba(201,168,76,0.15)',
          color: '#c9a84c',
          border: '1.5px solid rgba(201,168,76,0.4)',
          cursor: 'wait',
        }}
        disabled
      >
        ⏳ Génération en cours…
      </button>
    );

  if (status === 'done')
    return (
      <button
        onClick={handleDownload}
        style={{
          ...BASE,
          background: 'rgba(52,211,153,0.12)',
          color: '#34d399',
          border: '1.5px solid rgba(52,211,153,0.35)',
        }}
      >
        ✅ Attestation — Retélécharger
      </button>
    );

  if (status === 'error')
    return (
      <button
        onClick={() => setStatus('idle')}
        style={{
          ...BASE,
          background: 'rgba(239,68,68,0.12)',
          color: '#ef4444',
          border: '1.5px solid rgba(239,68,68,0.35)',
        }}
      >
        ⚠️ Erreur — Réessayer
      </button>
    );

  return (
    <button
      onClick={handleDownload}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 6px 28px rgba(201,168,76,0.5)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 4px 18px rgba(201,168,76,0.35)';
      }}
      style={{
        ...BASE,
        background: 'linear-gradient(135deg, #0f2051, #1a3a7a)',
        color: '#c9a84c',
        border: '1.5px solid #c9a84c',
        boxShadow: '0 4px 18px rgba(201,168,76,0.35)',
      }}
    >
      🏅 Télécharger mon attestation
      <span
        style={{
          fontSize: 10,
          padding: '2px 8px',
          borderRadius: 99,
          background: 'rgba(201,168,76,0.2)',
          border: '1px solid rgba(201,168,76,0.4)',
        }}
      >
        PDF · ANCS
      </span>
    </button>
  );
}



