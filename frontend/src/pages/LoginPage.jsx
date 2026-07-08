import React from 'react';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';

const ChevronRight = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/>
  </svg>
);

export default function LoginPage() {
  const navigate = useNavigate();

  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 text-white overflow-x-hidden flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;900&family=Outfit:wght@300;400;500;600;700&display=swap');

        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: 'Outfit', sans-serif; }
        .orbitron { font-family: 'Orbitron', sans-serif; }

        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50%       { transform: translateY(-20px) rotate(5deg); }
        }
        @keyframes slide-in-left {
          from { opacity: 0; transform: translateX(-50px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes slide-in-right {
          from { opacity: 0; transform: translateX(50px); }
          to   { opacity: 1; transform: translateX(0); }
        }
        @keyframes scan-line {
          0%   { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }

        .animate-float        { animation: float 6s ease-in-out infinite; }
        .animate-slide-in-left  { animation: slide-in-left  0.8s ease-out forwards; }
        .animate-slide-in-right { animation: slide-in-right 0.8s ease-out forwards; }

        .grid-pattern {
          background-image:
            linear-gradient(rgba(59,130,246,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(59,130,246,0.1) 1px, transparent 1px);
          background-size: 50px 50px;
        }
        .scan-line {
          position: absolute; width: 100%; height: 2px;
          background: linear-gradient(90deg, transparent, rgba(59,130,246,0.8), transparent);
          animation: scan-line 4s linear infinite;
        }
        .glass-morphism {
          background: rgba(255,255,255,0.05);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255,255,255,0.1);
        }
        .gradient-text {
          background: linear-gradient(135deg, #3b82f6, #8b5cf6, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
      `}</style>

      {/* ── Background décoratif identique à SignUp ── */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 grid-pattern opacity-30"></div>
        <div className="scan-line"></div>
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-40 right-20 w-40 h-40 bg-purple-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'1s'}}></div>
        <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl animate-float" style={{animationDelay:'2s'}}></div>
      </div>

      {/* ── Contenu principal ── */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-8">
        <div className="w-full max-w-md">

          {/* Titre */}
          <div className="text-center mb-6 animate-slide-in-left">
            <h1 className="font-black orbitron mb-3 gradient-text" style={{fontSize: '2rem', whiteSpace: 'nowrap', letterSpacing: '-0.01em'}}>
              SafeCyber Academy
            </h1>
            <p className="text-lg text-gray-300 mb-1">Protégez Votre Monde Numérique</p>
            <p className="text-sm text-gray-400">Sensibilisation intelligente à la cybersécurité</p>
          </div>

          {/* Formulaire */}
          <div className="animate-slide-in-right">
            <LoginForm />
          </div>



        </div>
      </div>
    </div>
  );
}





