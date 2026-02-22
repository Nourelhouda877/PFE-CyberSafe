import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

// Composants d'icônes SVG intégrés
const Shield = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/>
  </svg>
);

const Brain = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
  </svg>
);

const Users = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
  </svg>
);

const ChevronRight = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
  </svg>
);

const Menu = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/>
  </svg>
);

const X = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
  </svg>
);

const Sparkles = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/>
  </svg>
);

const TrendingUp = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/>
  </svg>
);

export default function CyberSecurityHomepage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeFeature, setActiveFeature] = useState(0);
  const navigate = useNavigate();

  // Handler pour naviguer vers la page de login sans rechargement
  const goToLogin = () => {
    navigate('/login');
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveFeature((prev) => (prev + 1) % 4);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const features = [
    {
      icon: Brain,
      emoji: "🧠",
      title: "Analyse Intelligente & Recommandations",
      description: "La plateforme s'appuie sur une intelligence artificielle avancée pour analyser le comportement de chaque utilisateur, identifier ses lacunes en cybersécurité et lui proposer des recommandations personnalisées. Les contenus et formations s'adaptent automatiquement au niveau de maturité de l'utilisateur afin de garantir une progression continue.",
      gradient: "from-cyan-400 to-blue-600"
    },
    {
      icon: Users,
      emoji: "👶👨‍💼",
      title: "Programmes Adaptés : Enfants & Professionnels",
      description: "SafeCyber Academy propose des programmes ludiques et éducatifs pour les enfants, et des parcours spécialisés pour les professionnels, adaptés aux risques réels de leur environnement. Chaque public bénéficie d'un contenu ciblé et approprié.",
      gradient: "from-violet-400 to-purple-600",
      highlights: [
        "Programmes ludiques pour enfants",
        "Parcours professionnels spécialisés"
      ]
    },
    {
      icon: TrendingUp,
      emoji: "📊",
      title: "Suivi du Niveau & Comptes Personnels",
      description: "Chaque utilisateur dispose d'un compte personnel lui permettant de suivre son niveau de cybersécurité, visualiser sa progression, identifier les compétences acquises et celles à améliorer. Le système ajuste automatiquement les formations en fonction des résultats obtenus.",
      gradient: "from-emerald-400 to-green-600",
      highlights: [
        "Suivi du niveau de cybersécurité",
        "Visualisation de la progression",
        "Ajustement automatique des formations"
      ]
    },
    {
      icon: Sparkles,
      emoji: "💬",
      title: "Assistant Intelligent (Chat)",
      description: "Un assistant intelligent intégré permet aux utilisateurs de poser des questions à tout moment concernant les menaces cyber, les bonnes pratiques, ou des situations suspectes. Les réponses sont contextualisées selon le profil et le niveau de chaque utilisateur (enfant ou professionnel).",
      gradient: "from-orange-400 to-red-600",
      highlights: [
        "Réponses sur les menaces cyber",
        "Conseils personnalisés 24/7",
        "Contextualisé par profil"
      ]
    }
  ];

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-x-hidden flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');
        
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        
        body {
          font-family: 'Outfit', sans-serif;
        }
        
        .orbitron {
          font-family: 'Orbitron', sans-serif;
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(5deg); }
        }
        
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(59, 130, 246, 0.5); }
          50% { box-shadow: 0 0 40px rgba(59, 130, 246, 0.8), 0 0 60px rgba(59, 130, 246, 0.4); }
        }
        
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(50px); }
          to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes scan-line {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-pulse-glow {
          animation: pulse-glow 3s ease-in-out infinite;
        }
        
        .animate-slide-in-left {
          animation: slide-in-left 0.8s ease-out forwards;
        }
        
        .animate-slide-in-right {
          animation: slide-in-right 0.8s ease-out forwards;
        }
        
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
        
        .grid-pattern {
          background-image: 
            linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
        
        .scan-line {
          position: absolute;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, rgba(59, 130, 246, 0.8), transparent);
          animation: scan-line 4s linear infinite;
        }
        
        .glass-morphism {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        
        .feature-card {
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        }
        
        .feature-card:hover {
          transform: translateY(-10px) scale(1.02);
        }
        
        .gradient-text {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        
        .cyber-border {
          position: relative;
        }
        
        .cyber-border::before {
          content: '';
          position: absolute;
          inset: -2px;
          border-radius: inherit;
          padding: 2px;
          background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          opacity: 0;
          transition: opacity 0.3s;
        }
        
        .cyber-border:hover::before {
          opacity: 1;
        }
      `}</style>

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 grid-pattern opacity-30"></div>
        <div className="scan-line"></div>
        
        {/* Floating geometric shapes */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Header/Navbar */}
      <header className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'glass-morphism shadow-2xl' : 'bg-transparent'}`}>
        <nav className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3 animate-slide-in-left">
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-2xl font-bold orbitron gradient-text">SafeCyber Academy</h1>
                <p className="text-xs text-blue-300">Sensibilisation Intelligente</p>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="hover:text-blue-400 transition-colors font-medium">Fonctionnalités</a>
              <a href="#solutions" className="hover:text-blue-400 transition-colors font-medium">Solutions</a>
              <a href="#about" className="hover:text-blue-400 transition-colors font-medium">À propos</a>
              <a href="#contact" className="hover:text-blue-400 transition-colors font-medium">Contact</a>
              <button className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all hover:scale-105">
                Démarrer
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button 
              className="md:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="md:hidden mt-4 glass-morphism rounded-2xl p-6 animate-fade-in-up">
              <div className="flex flex-col space-y-4">
                <a href="#features" className="hover:text-blue-400 transition-colors font-medium">Fonctionnalités</a>
                <a href="#solutions" className="hover:text-blue-400 transition-colors font-medium">Solutions</a>
                <a href="#about" className="hover:text-blue-400 transition-colors font-medium">À propos</a>
                <a href="#contact" className="hover:text-blue-400 transition-colors font-medium">Contact</a>
                <button className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-semibold hover:shadow-lg hover:shadow-blue-500/50 transition-all">
                  Démarrer
                </button>
              </div>
            </div>
          )}
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-8 animate-slide-in-left">
              <h2 className="text-5xl md:text-7xl font-black orbitron leading-tight">
                Protégez Votre
                <span className="block gradient-text">Monde Numérique</span>
              </h2>
              
              <p className="text-xl text-gray-300 leading-relaxed">
                Une plateforme révolutionnaire de sensibilisation à la cybersécurité avec analyse intelligente. 
                Formations adaptées pour <span className="text-blue-400 font-semibold">professionnels</span> et 
                <span className="text-purple-400 font-semibold"> enfants</span>.
              </p>

              <div className="flex justify-start">
                <button type="button" onClick={goToLogin} className="px-8 py-4 glass-morphism rounded-full font-bold text-lg hover:bg-white/10 transition-all cyber-border flex items-center justify-center hover:scale-105">
                  J'ai déjà un compte
                  <ChevronRight className="ml-2 w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Right Visual - Dual Mode Selection */}
            <div className="relative animate-slide-in-right">
              <div className="relative z-10 space-y-6">
                {/* Mode Selection Title */}
                <div className="text-center mb-4">
                  <h3 className="text-2xl font-bold orbitron gradient-text mb-2">Choisissez Votre Profil</h3>
                  <p className="text-sm text-gray-400">Contenu adapté à chaque utilisateur</p>
                </div>

                {/* Professional Card */}
                <div className="glass-morphism rounded-3xl p-6 shadow-2xl hover:shadow-blue-500/30 transition-all group cursor-pointer cyber-border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Users className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="font-bold orbitron text-lg">Professionnels</h3>
                        <p className="text-xs text-gray-400">Formation avancée</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-blue-400 group-hover:translate-x-1 transition-transform" />
                  </div>

                  {/* Professional Features */}
                  <div className="space-y-3 mt-4">
                    <div className="flex items-center space-x-3 text-sm bg-blue-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">📚</span>
                      </div>
                      <span className="text-gray-200 font-medium">Cours spécialisés</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm bg-cyan-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-cyan-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">❓</span>
                      </div>
                      <span className="text-gray-200 font-medium">Quiz d'évaluation</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm bg-purple-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">🎥</span>
                      </div>
                      <span className="text-gray-200 font-medium">Vidéos explicatives</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm bg-green-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">💬</span>
                      </div>
                      <span className="text-gray-200 font-medium">Questions & réponses</span>
                    </div>
                  </div>
                </div>

                {/* Children Card */}
                <div className="glass-morphism rounded-3xl p-6 shadow-2xl hover:shadow-purple-500/30 transition-all group cursor-pointer cyber-border">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Sparkles className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="font-bold orbitron text-lg">Enfants</h3>
                        <p className="text-xs text-gray-400">Apprentissage ludique</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-purple-400 group-hover:translate-x-1 transition-transform" />
                  </div>

                  {/* Children Features */}
                  <div className="space-y-3 mt-4">
                    <div className="flex items-center space-x-3 text-sm bg-pink-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-pink-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">📖</span>
                      </div>
                      <span className="text-gray-200 font-medium">Cours interactifs</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm bg-purple-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">🎮</span>
                      </div>
                      <span className="text-gray-200 font-medium">Quiz ludiques</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm bg-yellow-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-yellow-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">🎬</span>
                      </div>
                      <span className="text-gray-200 font-medium">Vidéos animées</span>
                    </div>
                    <div className="flex items-center space-x-3 text-sm bg-orange-500/10 rounded-lg p-3">
                      <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-lg">🤔</span>
                      </div>
                      <span className="text-gray-200 font-medium">Questions amusantes</span>
                    </div>
                  </div>
                </div>

                {/* Floating Mini Cards */}
                <div className="absolute -top-6 -right-6 glass-morphism rounded-2xl p-4 shadow-xl animate-float hidden lg:block">
                  <Users className="w-8 h-8 text-blue-400 mb-2" />
                  <p className="text-xs font-semibold">Professionnel</p>
                </div>

                <div className="absolute -bottom-6 -left-6 glass-morphism rounded-2xl p-4 shadow-xl animate-float hidden lg:block" style={{animationDelay: '1s'}}>
                  <Sparkles className="w-8 h-8 text-purple-400 mb-2" />
                  <p className="text-xs font-semibold">Enfant</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Duolingo-style ABC Section */}
      <section className="py-20 px-6 relative overflow-hidden">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Left Content */}
            <div className="space-y-6 animate-slide-in-left">
              <h2 className="text-4xl md:text-5xl font-black orbitron leading-tight">
                On n'enseigne plus seulement la <span className="gradient-text">cybersécurité classique</span> !
              </h2>
              
              <p className="text-lg text-gray-300 leading-relaxed">
                Grâce à des <span className="text-purple-400 font-semibold">leçons interactives amusantes</span> et à de <span className="text-pink-400 font-semibold">merveilleuses histoires</span>, SafeCyber Academy aide les enfants de <span className="text-cyan-400 font-bold">6 à 12 ans</span> à comprendre la sécurité en ligne et à se protéger sur Internet.
              </p>

              <div className="flex items-center space-x-4 p-4 glass-morphism rounded-2xl">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl">🎉</span>
                </div>
                <div>
                  <p className="font-bold text-xl">Et c'est 100 % gratuit !</p>
                  <p className="text-sm text-gray-400">Accessible à tous, sans limite</p>
                </div>
              </div>
            </div>

            {/* Right Visual - Floating Icons */}
            <div className="relative animate-slide-in-right">
              <div className="relative h-[500px]">
                {/* Center Mascot */}
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
                  <div className="w-40 h-40 bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 rounded-3xl flex items-center justify-center shadow-2xl shadow-purple-500/50 animate-pulse-glow rotate-12">
                    <span className="text-7xl">🦸</span>
                  </div>
                  <div className="text-center mt-4">
                    <p className="font-bold orbitron text-xl gradient-text">CyberHero</p>
                  </div>
                </div>

                {/* Floating Icons */}
                <div className="absolute top-8 left-8 animate-float glass-morphism rounded-2xl p-5 shadow-xl">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl flex items-center justify-center">
                    <span className="text-4xl">🛡️</span>
                  </div>
                </div>

                <div className="absolute top-8 right-8 animate-float glass-morphism rounded-2xl p-5 shadow-xl" style={{animationDelay: '0.5s'}}>
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <span className="text-4xl">🔒</span>
                  </div>
                </div>

                <div className="absolute bottom-8 left-12 animate-float glass-morphism rounded-2xl p-5 shadow-xl" style={{animationDelay: '1s'}}>
                  <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <span className="text-4xl">📊</span>
                  </div>
                </div>

                <div className="absolute bottom-8 right-12 animate-float glass-morphism rounded-2xl p-5 shadow-xl" style={{animationDelay: '1.5s'}}>
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <span className="text-4xl">🏆</span>
                  </div>
                </div>

                <div className="absolute top-1/3 left-0 animate-float glass-morphism rounded-2xl p-5 shadow-xl hidden lg:block" style={{animationDelay: '2s'}}>
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <span className="text-3xl">📚</span>
                  </div>
                </div>

                <div className="absolute top-1/3 right-0 animate-float glass-morphism rounded-2xl p-5 shadow-xl hidden lg:block" style={{animationDelay: '2.5s'}}>
                  <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <span className="text-3xl">🚀</span>
                  </div>
                </div>

                <div className="absolute bottom-1/3 left-4 animate-float glass-morphism rounded-2xl p-4 shadow-xl hidden lg:block" style={{animationDelay: '3s'}}>
                  <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">🔑</span>
                  </div>
                </div>

                <div className="absolute bottom-1/3 right-4 animate-float glass-morphism rounded-2xl p-4 shadow-xl hidden lg:block" style={{animationDelay: '3.5s'}}>
                  <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-red-600 rounded-xl flex items-center justify-center">
                    <span className="text-2xl">💖</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Flexibility Section */}
      <section className="py-20 px-6 relative">
        <div className="container mx-auto">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl md:text-6xl font-black orbitron mb-6">
              Apprends <span className="gradient-text">où tu veux</span>,<br />
              <span className="gradient-text">quand tu veux</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Une plateforme flexible qui s'adapte à ton rythme et ton environnement
            </p>
          </div>

          {/* Floating Icons Grid */}
          <div className="relative max-w-4xl mx-auto h-96 md:h-[500px]">
            {/* Center Circle */}
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
              <div className="w-32 h-32 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center shadow-2xl shadow-blue-500/50 animate-pulse-glow">
                <Brain className="w-16 h-16 text-white" />
              </div>
            </div>

            {/* Floating Icons */}
            <div className="absolute top-8 left-8 md:left-16 animate-float glass-morphism rounded-2xl p-6 shadow-xl">
              <div className="w-16 h-16 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="2" y="3" width="20" height="14" rx="2" strokeWidth="2"/>
                  <path d="M8 21h8" strokeWidth="2" strokeLinecap="round"/>
                  <path d="M12 17v4" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-sm font-bold text-center">Desktop</p>
            </div>

            <div className="absolute top-8 right-8 md:right-16 animate-float glass-morphism rounded-2xl p-6 shadow-xl" style={{animationDelay: '0.5s'}}>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="7" y="2" width="10" height="20" rx="2" strokeWidth="2"/>
                  <path d="M12 18h.01" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-sm font-bold text-center">Mobile</p>
            </div>

            <div className="absolute bottom-8 left-12 md:left-24 animate-float glass-morphism rounded-2xl p-6 shadow-xl" style={{animationDelay: '1s'}}>
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect x="4" y="2" width="16" height="20" rx="2" strokeWidth="2"/>
                  <path d="M12 18h.01" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-sm font-bold text-center">Tablette</p>
            </div>

            <div className="absolute bottom-8 right-12 md:right-24 animate-float glass-morphism rounded-2xl p-6 shadow-xl" style={{animationDelay: '1.5s'}}>
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" strokeWidth="2"/>
                  <path d="M12 6v6l4 2" strokeWidth="2" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="text-sm font-bold text-center">24/7</p>
            </div>

            <div className="absolute top-1/2 left-2 md:left-8 transform -translate-y-1/2 animate-float glass-morphism rounded-2xl p-6 shadow-xl hidden md:block" style={{animationDelay: '2s'}}>
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M9 2l2 4 4 1-3 3 1 4-4-2-4 2 1-4-3-3 4-1z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-sm font-bold text-center">Offline</p>
            </div>

            <div className="absolute top-1/2 right-2 md:right-8 transform -translate-y-1/2 animate-float glass-morphism rounded-2xl p-6 shadow-xl hidden md:block" style={{animationDelay: '2.5s'}}>
              <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center mb-3">
                <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="text-sm font-bold text-center">Cloud</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 relative">
        <div className="container mx-auto">
          <div className="text-center mb-16 animate-fade-in-up">
            <h2 className="text-4xl md:text-5xl font-black orbitron mb-4">
              Fonctionnalités <span className="gradient-text">Intelligentes</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Une approche révolutionnaire combinant IA et pédagogie pour une protection optimale
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className={`feature-card glass-morphism rounded-2xl p-8 cursor-pointer animate-fade-in-up ${
                    activeFeature === index ? 'ring-2 ring-blue-500' : ''
                  }`}
                  style={{animationDelay: `${index * 0.1}s`}}
                  onMouseEnter={() => setActiveFeature(index)}
                >
                  <div className={`w-16 h-16 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 shadow-lg relative`}>
                    <Icon className="w-8 h-8 text-white" />
                    <div className="absolute -top-2 -right-2 text-2xl">{feature.emoji}</div>
                  </div>
                  
                  <h3 className="text-xl font-bold orbitron mb-3 leading-tight">{feature.title}</h3>
                  <p className="text-gray-400 leading-relaxed text-sm mb-4">{feature.description}</p>
                  
                  {feature.highlights && (
                    <ul className="space-y-2 mb-4">
                      {feature.highlights.map((highlight, i) => (
                        <li key={i} className="flex items-start text-xs text-gray-400">
                          <span className="text-blue-400 mr-2">•</span>
                          <span>{highlight}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  
                  <div className="mt-auto flex items-center text-blue-400 font-semibold text-sm group">
                    En savoir plus
                    <ChevronRight className="ml-1 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="container mx-auto">
          <div className="glass-morphism rounded-3xl p-12 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
            
            {/* Badge Gratuit */}
            <div className="relative z-10 inline-block mb-6">
              <div className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full font-bold text-xl shadow-2xl shadow-green-500/50 animate-pulse-glow">
                🎉 100% GRATUIT 🎉
              </div>
            </div>
            
            <div className="relative z-10 max-w-4xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-black orbitron mb-6">
                Apprenez la <span className="gradient-text">Cybersécurité</span> Gratuitement
              </h2>
              <p className="text-xl text-gray-300 mb-8">
                Formation complète et intelligente accessible à tous, sans frais, sans engagement
              </p>
              
              <div className="flex justify-center mb-12">
                <button type="button" onClick={goToLogin} className="px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full font-bold text-lg hover:shadow-2xl hover:shadow-blue-500/50 transition-all hover:scale-105">
                  Commencer Maintenant
                </button>
              </div>
              
              {/* Features Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-left">
                <div className="glass-morphism rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-2">✅</div>
                  <h3 className="font-bold text-base mb-1">Accès Illimité</h3>
                </div>
                <div className="glass-morphism rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-2">🧠</div>
                  <h3 className="font-bold text-base mb-1">Recommandations Intelligentes</h3>
                </div>
                <div className="glass-morphism rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-2">👶👨‍💼</div>
                  <h3 className="font-bold text-base mb-1">Programmes Enfants & Pros</h3>
                </div>
                <div className="glass-morphism rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-2">📊</div>
                  <h3 className="font-bold text-base mb-1">Suivi du Niveau</h3>
                </div>
                <div className="glass-morphism rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-2">💬</div>
                  <h3 className="font-bold text-base mb-1">Chat Intelligent</h3>
                </div>
                <div className="glass-morphism rounded-2xl p-5 hover:bg-white/10 transition-all">
                  <div className="text-3xl mb-2">🤝</div>
                  <h3 className="font-bold text-base mb-1">Communauté Active</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-6">
        <div className="container mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold orbitron">SafeCyber Academy</span>
              </div>
              <p className="text-gray-400 text-sm">
                Sensibilisation intelligente à la cybersécurité pour tous.
              </p>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Produit</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Fonctionnalités</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Tarifs</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Sécurité</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Entreprise</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">À propos</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Carrières</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-bold mb-4">Support</h4>
              <ul className="space-y-2 text-gray-400 text-sm">
                <li><a href="#" className="hover:text-blue-400 transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-blue-400 transition-colors">FAQ</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-white/10 pt-8 text-center text-gray-400 text-sm">
            <p>&copy; 2026 SafeCyber Academy. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}