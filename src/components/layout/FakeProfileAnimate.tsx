
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { UserCircleIcon, ShieldCheckIcon, ShieldExclamationIcon } from '@/components/Icons';

const animationProfiles = [
  { id: 1, name: 'User_1a2b3c', bio: 'Salut ça va ? Salut ça va ?', photoUrl: null, isFake: true },
  { id: 2, name: 'Alice', bio: 'Passionnée de photo et de voyages.', photoUrl: `https://picsum.photos/seed/alice-real/100`, isFake: false },
  { id: 3, name: 'Elon Musk', bio: 'Je vais racheter cette app.', photoUrl: `https://picsum.photos/seed/musk-fake/100`, isFake: true },
  { id: 4, name: 'LoveMachine_99', bio: '...', photoUrl: null, isFake: true },
  { id: 5, name: 'Julien', bio: 'Développeur, aime les jeux de société.', photoUrl: `https://picsum.photos/seed/julien-real/100`, isFake: false },
  { id: 6, name: 'HotGirl_4U', bio: 'Clique sur mon lien pour en voir plus xxx', photoUrl: `https://picsum.photos/seed/hotgirl-fake/100`, isFake: true },
];

const AnimatedProfileCard = ({ profile, status }: { profile: any, status: 'scanning' | 'decided' | 'sorting' }) => {
  const isApproved = !profile.isFake;
  
  // Déterminer la classe d'animation de sortie
  let exitClass = '';
  if (status === 'sorting') {
      exitClass = isApproved ? 'animate-fly-left' : 'animate-fly-right';
  }

  return (
    <div className={`relative w-72 bg-slate-800/90 backdrop-blur-md border border-slate-700 rounded-xl p-4 shadow-2xl transition-all duration-500 ${exitClass} ${status === 'scanning' ? 'scale-100' : 'scale-105'}`}>
      
      {/* Effet de Scan */}
      {status === 'scanning' && (
        <div className="absolute inset-0 overflow-hidden rounded-xl pointer-events-none z-20">
          <div className="w-full h-full bg-gradient-to-b from-transparent via-red-500/20 to-transparent absolute top-0 left-0 -translate-y-full animate-scan"></div>
          <div className="w-full h-0.5 bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.8)] absolute top-0 left-0 animate-scan-line"></div>
        </div>
      )}

      <div className="flex items-start space-x-4">
        <div className="relative flex-shrink-0">
            {profile.photoUrl ? (
            <img src={profile.photoUrl} alt={profile.name} className="w-14 h-14 rounded-full object-cover ring-2 ring-slate-600" />
            ) : (
            <div className="w-14 h-14 rounded-full bg-slate-700 flex items-center justify-center ring-2 ring-slate-600">
                <UserCircleIcon className="w-8 h-8 text-slate-500" />
            </div>
            )}
            {/* Indicateur de statut pendant le scan */}
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-slate-800 flex items-center justify-center ${status === 'scanning' ? 'bg-amber-500 animate-pulse' : (isApproved ? 'bg-green-500' : 'bg-red-500')}`}>
                {status === 'scanning' ? (
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                ) : isApproved ? (
                    <ShieldCheckIcon className="w-3 h-3 text-white" />
                ) : (
                    <ShieldExclamationIcon className="w-3 h-3 text-white" />
                )}
            </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
             <h4 className="font-bold text-base text-white truncate">{profile.name}</h4>
             <span className="text-[10px] bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded">Novice</span>
          </div>
          <p className="text-xs text-slate-400 mt-1 line-clamp-2">{profile.bio}</p>
        </div>
      </div>

      {/* Tampon de décision */}
      {(status === 'decided' || status === 'sorting') && (
        <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-4 rounded-lg px-4 py-2 rotate-[-12deg] shadow-lg backdrop-blur-sm animate-stamp-in z-30 flex items-center space-x-2 ${isApproved ? 'border-green-500 bg-green-500/20 text-green-500' : 'border-red-500 bg-red-500/20 text-red-500'}`}>
          {isApproved ? <ShieldCheckIcon className="w-8 h-8" /> : <ShieldExclamationIcon className="w-8 h-8" />}
          <span className="font-black text-xl uppercase tracking-widest">
            {isApproved ? 'VÉRIFIÉ' : 'BLOQUÉ'}
          </span>
        </div>
      )}
    </div>
  );
};

const FakeProfileAnimate: React.FC = () => {
  const [currentProfile, setCurrentProfile] = useState<any>(null);
  const [status, setStatus] = useState<'scanning' | 'decided' | 'sorting'>('scanning');
  const profileIndexRef = useRef(0);

  useEffect(() => {
    const runAnimationSequence = () => {
      // 1. Setup nouveau profil
      const nextProfile = { ...animationProfiles[profileIndexRef.current], key: Date.now() };
      setCurrentProfile(nextProfile);
      setStatus('scanning');

      // 2. Fin du scan, décision (après 1.2s)
      setTimeout(() => {
        setStatus('decided');
      }, 1200);

      // 3. Début du tri/mouvement (après 2s)
      setTimeout(() => {
        setStatus('sorting');
      }, 2000);

      // 4. Préparer le prochain (Cycle total 2.8s)
      profileIndexRef.current = (profileIndexRef.current + 1) % animationProfiles.length;
    };

    runAnimationSequence();
    const interval = setInterval(runAnimationSequence, 2800);

    return () => clearInterval(interval);
  }, []);

  return (
    <section className="py-24 px-6 bg-slate-950 overflow-hidden border-y border-slate-900 relative">
        {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-20"></div>

      <div className="container mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-extrabold text-white mb-4">
            Fini les Faux Profils. <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-500">Place à l'Authentique.</span>
          </h2>
          <p className="text-slate-400 mt-2 max-w-3xl mx-auto text-lg">
            Notre système de vérification et notre communauté payante filtrent activement les indésirables.
          </p>
        </div>
        
        <div className="relative h-80 max-w-5xl mx-auto flex items-center justify-between">
            
          {/* Zone Gauche : Authentique */}
          <div className="hidden md:flex flex-col items-center justify-center w-64 h-64 rounded-3xl bg-slate-900/50 border-2 border-dashed border-slate-800 p-6 relative transition-all duration-300">
            <div className={`absolute inset-0 bg-green-500/5 rounded-3xl transition-opacity duration-300 ${status === 'sorting' && !currentProfile?.isFake ? 'opacity-100' : 'opacity-0'}`}></div>
            <div className={`p-4 rounded-full bg-slate-800 mb-4 transition-transform duration-300 ${status === 'sorting' && !currentProfile?.isFake ? 'scale-110 bg-green-900/30 text-green-400' : 'text-slate-600'}`}>
                <ShieldCheckIcon className="w-12 h-12" />
            </div>
            <h3 className="font-bold text-lg text-slate-300">Profils Validés</h3>
            <p className="text-xs text-slate-500 text-center mt-2">Vrais humains, vraies photos</p>
          </div>

          {/* Zone Centrale : Animation */}
          <div className="flex-1 flex justify-center items-center relative h-full min-w-[300px]">
             {/* Halo central */}
             <div className="absolute w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
             
             {currentProfile && (
               <AnimatedProfileCard key={currentProfile.key} profile={currentProfile} status={status} />
             )}
          </div>

          {/* Zone Droite : Bloqué */}
          <div className="hidden md:flex flex-col items-center justify-center w-64 h-64 rounded-3xl bg-slate-900/50 border-2 border-dashed border-slate-800 p-6 relative">
            <div className={`absolute inset-0 bg-red-500/5 rounded-3xl transition-opacity duration-300 ${status === 'sorting' && currentProfile?.isFake ? 'opacity-100' : 'opacity-0'}`}></div>
            <div className={`p-4 rounded-full bg-slate-800 mb-4 transition-transform duration-300 ${status === 'sorting' && currentProfile?.isFake ? 'scale-110 bg-red-900/30 text-red-400' : 'text-slate-600'}`}>
                <ShieldExclamationIcon className="w-12 h-12" />
            </div>
            <h3 className="font-bold text-lg text-slate-300">Profils Bloqués</h3>
            <p className="text-xs text-slate-500 text-center mt-2">Brouteurs, fakes, bots</p>
          </div>

        </div>
      </div>
      <style>{`
        @keyframes scan {
            0% { transform: translateY(-100%); opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { transform: translateY(100%); opacity: 0; }
        }
        @keyframes scan-line {
            0% { top: 0; opacity: 0; }
            10% { opacity: 1; }
            90% { opacity: 1; }
            100% { top: 100%; opacity: 0; }
        }
        .animate-scan {
            animation: scan 1.2s ease-in-out forwards;
        }
        .animate-scan-line {
            animation: scan-line 1.2s ease-in-out forwards;
        }
        @keyframes stamp-in {
            0% { opacity: 0; transform: translate(-50%, -50%) scale(2) rotate(-12deg); }
            100% { opacity: 1; transform: translate(-50%, -50%) scale(1) rotate(-12deg); }
        }
        .animate-stamp-in {
            animation: stamp-in 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
        }
        @keyframes fly-left {
            0% { transform: translateX(0) scale(1) rotate(0); opacity: 1; }
            100% { transform: translateX(-150%) scale(0.8) rotate(-10deg); opacity: 0; }
        }
        @keyframes fly-right {
            0% { transform: translateX(0) scale(1) rotate(0); opacity: 1; }
            100% { transform: translateX(150%) scale(0.8) rotate(10deg); opacity: 0; }
        }
        .animate-fly-left {
            animation: fly-left 0.5s ease-in forwards;
        }
        .animate-fly-right {
            animation: fly-right 0.5s ease-in forwards;
        }
      `}</style>
    </section>
  );
};

export default FakeProfileAnimate;