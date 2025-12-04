// vidsnap/src/components/FeaturesSection.tsx


"use client";

import React, { useEffect, useState } from 'react';
import { HeartIcon, UsersIcon, FireIcon, HandshakeIcon, BriefcaseIcon, ChatBubbleIcon } from '@/components/Icons';

interface FeaturesSectionProps {
  isOpen: boolean;
  onClose: () => void;
}

const features = [
  {
    title: "Relation sérieuse",
    description: "Pour ceux qui veulent construire sur le long terme.",
    icon: <HeartIcon className="w-6 h-6 text-red-500" />,
    colorClass: "bg-red-500/10 border-red-500/20 group-hover:border-red-500/50",
    textClass: "group-hover:text-red-400"
  },
  {
    title: "Plan cul",
    description: "Des rencontres sans engagement, en toute honnêteté.",
    icon: <FireIcon className="w-6 h-6 text-purple-500" />,
    colorClass: "bg-purple-500/10 border-purple-500/20 group-hover:border-purple-500/50",
    textClass: "group-hover:text-purple-400"
  },
  {
    title: "Escorte",
    description: "Moments d'exception en compagnie agréable.",
    icon: <BriefcaseIcon className="w-6 h-6 text-amber-500" />,
    colorClass: "bg-amber-500/10 border-amber-500/20 group-hover:border-amber-500/50",
    textClass: "group-hover:text-amber-400"
  },
  {
    title: "Amitié",
    description: "Élargir son cercle social et partager des activités.",
    icon: <UsersIcon className="w-6 h-6 text-blue-500" />,
    colorClass: "bg-blue-500/10 border-blue-500/20 group-hover:border-blue-500/50",
    textClass: "group-hover:text-blue-400"
  },
  {
    title: "Spontanéité",
    description: "Un verre ce soir ? Sorties à la dernière minute.",
    icon: <HandshakeIcon className="w-6 h-6 text-yellow-500" />,
    colorClass: "bg-yellow-500/10 border-yellow-500/20 group-hover:border-yellow-500/50",
    textClass: "group-hover:text-yellow-400"
  },
  {
    title: "Discussion",
    description: "Échanger, débattre, sans pression.",
    icon: <ChatBubbleIcon className="w-6 h-6 text-emerald-500" />,
    colorClass: "bg-emerald-500/10 border-emerald-500/20 group-hover:border-emerald-500/50",
    textClass: "group-hover:text-emerald-400"
  }
];

const FeaturesSection: React.FC<FeaturesSectionProps> = ({ isOpen, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      document.body.style.overflow = 'hidden';
    } else {
      const timer = setTimeout(() => setIsVisible(false), 200);
      document.body.style.overflow = '';
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible && !isOpen) return null;

  return (
    <>
      {/* Backdrop sombre - SUPPRIMÉ backdrop-blur-sm */}
      <div 
        className={`fixed inset-0 top-16 bg-black/60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
      />

      {/* Mega Menu Panel - SUPPRIMÉ backdrop-blur-xl */}
      <section 
        className={`fixed top-16 left-0 w-full bg-slate-950 border-b border-slate-800 z-50 transition-all duration-300 ease-in-out origin-top ${
          isOpen 
            ? 'opacity-100 translate-y-0' 
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="container max-w-7xl mx-auto px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            
            {/* Colonne de gauche : Titre & Intro */}
            <div className="md:col-span-3 pr-4">
              <h3 className="text-lg font-bold text-white mb-3">
                Sans filtre.
              </h3>
              <p className="text-sm text-slate-400 leading-relaxed mb-6">
                Sexe Intense permet d'afficher clairement vos intentions. Ne perdez plus de temps avec des profils qui ne cherchent pas la même chose que vous.
              </p>
            </div>

            {/* Grille des fonctionnalités */}
            <div className="md:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {features.map((feature, idx) => (
                <div 
                  key={idx} 
                  onClick={onClose}
                  className="group flex items-start p-4 rounded-xl hover:bg-slate-900 transition-all duration-200  border border-transparent hover:border-slate-800"
                >
                  <div className={`flex-shrink-0 p-3 rounded-lg border ${feature.colorClass} transition-colors`}>
                    {feature.icon}
                  </div>
                  <div className="ml-4">
                    <h4 className={`text-base font-bold text-slate-200 transition-colors ${feature.textClass}`}>
                      {feature.title}
                    </h4>
                    <p className="text-sm text-slate-500 mt-1 leading-snug group-hover:text-slate-400 transition-colors">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

          </div>
        </div>
      </section>
    </>
  );
};

export default FeaturesSection;