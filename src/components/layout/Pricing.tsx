
"use client";

import React from 'react';
import { CheckIcon, XMarkIcon, ShieldCheckIcon } from '@/components/Icons';
import Link from 'next/link';

interface PricingSectionProps {
  
}

const featuresList = [
  { name: "Annonces à publier", essential: "Jusqu'à 5 par mois", unlimited: "Illimitées" },
  { name: "Voir tous les profils", essential: true, unlimited: true },
  { name: "Messagerie", essential: "Basique", unlimited: "Complète" },
  { name: "Voir qui a liké votre profil", essential: false, unlimited: true },
  { name: "Filtres de recherche avancés", essential: false, unlimited: true },
  { name: "Support prioritaire", essential: false, unlimited: true },
];

const PricingSection: React.FC<PricingSectionProps> = () => {
  
  const renderFeatureValue = (value: string | boolean) => {
    if (typeof value === 'boolean') {
      return value ? (
        <CheckIcon className="w-5 h-5 text-green-500 mx-auto" />
      ) : (
        <XMarkIcon className="w-5 h-5 text-slate-600 mx-auto" />
      );
    }
    return <span className="text-sm font-medium text-slate-300">{value}</span>;
  };

  return (
    <section id="pricing" className="py-24 bg-slate-950 px-6 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950 opacity-50"></div>
        <div className="absolute -bottom-48 -left-48 w-96 h-96 bg-red-900/10 rounded-full blur-[120px]"></div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-900/5 rounded-full blur-[120px]"></div>
      </div>

      <div className="container mx-auto relative z-10">
        <div className="text-center mb-16 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
            Des offres claires pour <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">des rencontres directes</span>.
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Un abonnement est requis pour accéder à la plateforme. Cela nous permet d'éliminer les curieux et de garantir une communauté de membres motivés et authentiques.
          </p>
        </div>
        
        {/* MOBILE VIEW: Stacked Cards (< lg) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:hidden max-w-lg md:max-w-4xl mx-auto">
          {/* Plan Essentiel Card */}
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 shadow-xl relative overflow-hidden">
            <div className="text-center mb-8">
              <h3 className="text-xl font-bold text-white mb-2">Essentiel</h3>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-extrabold text-white">3,99€</span>
                <span className="text-slate-500 text-sm">/mois</span>
              </div>
              <p className="text-sm text-slate-500 mt-2">Pour débuter en douceur</p>
            </div>
            <Link href="/auth">
              <button
                className="w-full py-3 rounded-xl cursor-pointer text-sm font-bold bg-white/5 border border-white/10 hover:bg-white/10 text-white transition-all mb-8"
              >
                Choisir Essentiel
              </button>
            </Link>

            <ul className="space-y-4">
              {featuresList.map((feature, idx) => (
                <li key={idx} className="flex items-start justify-between text-sm border-b border-slate-800/50 last:border-0 pb-3 last:pb-0">
                  <span className="text-slate-400">{feature.name}</span>
                  <div className="ml-4 flex-shrink-0 flex items-center">
                     {typeof feature.essential === 'boolean' ? (
                        feature.essential ? <CheckIcon className="w-4 h-4 text-green-500" /> : <XMarkIcon className="w-4 h-4 text-slate-700" />
                     ) : (
                        <span className="text-white font-medium">{feature.essential}</span>
                     )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Plan Illimité Card */}
          <div className="bg-slate-900/80 backdrop-blur-md border-2 border-red-500/50 rounded-3xl p-8 shadow-2xl shadow-red-900/20 relative overflow-hidden transform scale-105 z-10">
            <div className="absolute top-0 right-0 bg-gradient-to-bl from-red-600 to-red-500 text-white text-xs font-bold px-4 py-1.5 rounded-bl-2xl uppercase tracking-wider shadow-lg">
              Populaire
            </div>
            
            <div className="text-center mb-8 pt-2">
              <h3 className="text-xl font-bold text-red-400 mb-2">Illimité</h3>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-5xl font-extrabold text-white">9,99€</span>
                <span className="text-slate-400 text-sm">/mois</span>
              </div>
              <p className="text-sm text-slate-400 mt-2">L'expérience ultime sans limites</p>
            </div>
            <Link href="/auth">
              <button
                className="w-full py-4 rounded-xl text-sm cursor-pointer font-bold bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white transition-all shadow-lg shadow-red-600/20 mb-8 transform hover:scale-[1.02]"
              >
                Choisir Illimité
              </button>
            </Link>

            <ul className="space-y-4">
              {featuresList.map((feature, idx) => (
                <li key={idx} className="flex items-start justify-between text-sm border-b border-slate-800/50 last:border-0 pb-3 last:pb-0">
                  <span className="text-slate-300 font-medium">{feature.name}</span>
                  <div className="ml-4 flex-shrink-0 flex items-center">
                     {typeof feature.unlimited === 'boolean' ? (
                        feature.unlimited ? <CheckIcon className="w-4 h-4 text-green-400" /> : <XMarkIcon className="w-4 h-4 text-slate-700" />
                     ) : (
                        <span className="text-white font-bold">{feature.unlimited}</span>
                     )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* DESKTOP VIEW: Comparison Table (>= lg) */}
        <div className="hidden lg:block max-w-5xl mx-auto">
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="p-8 w-1/3 border-b border-slate-800 bg-slate-900/30">
                    <span className="text-lg font-bold text-slate-400 uppercase tracking-wider">Comparatif</span>
                  </th>
                  
                  {/* Header Essentiel */}
                  <th className="p-8 w-1/3 text-center border-b border-r border-slate-800 bg-slate-900/30">
                    <h3 className="text-2xl font-bold text-white mb-2">Essentiel</h3>
                    <div className="flex items-center justify-center gap-1 mb-6">
                      <span className="text-4xl font-extrabold text-white">3,99€</span>
                      <span className="text-slate-500 text-sm">/mois</span>
                    </div>
                    <Link href="/auth">
                      <button
                        className="w-full py-2.5 rounded-lg cursor-pointer text-sm font-bold border border-slate-600 text-slate-300 hover:bg-slate-800 transition-colors"
                      >
                        Choisir Essentiel
                      </button>
                    </Link>
                  </th>

                  {/* Header Illimité */}
                  <th className="p-8 w-1/3 text-center border-b border-slate-800 bg-red-900/10 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-red-600 to-orange-600"></div>
                    <div className="absolute top-3 right-3">
                        <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wide">Top</span>
                    </div>
                    <h3 className="text-2xl font-bold text-red-400 mb-2">Illimité</h3>
                    <div className="flex items-center justify-center gap-1 mb-6">
                      <span className="text-5xl font-extrabold text-white">9,99€</span>
                      <span className="text-slate-500 text-sm">/mois</span>
                    </div>
                    <Link href="/auth">
                      <button
                        className="w-full py-2.5 cursor-pointer rounded-lg text-sm font-bold bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white transition-all shadow-lg shadow-red-900/20"
                      >
                        Choisir Illimité
                      </button>
                    </Link>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {featuresList.map((feature, idx) => (
                  <tr key={idx} className="hover:bg-slate-800/30 transition-colors group">
                    <td className="p-6 font-medium text-slate-300 pl-8 group-hover:text-white transition-colors">
                      {feature.name}
                    </td>
                    <td className="p-6 text-center border-r border-slate-800">
                      <div className="flex justify-center">{renderFeatureValue(feature.essential)}</div>
                    </td>
                    <td className="p-6 text-center bg-red-900/5">
                      <div className="flex justify-center">{renderFeatureValue(feature.unlimited)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer notes */}
        <div className="mt-12 text-center flex flex-col items-center space-y-3">
          <div className="inline-flex items-center space-x-2 text-slate-500 bg-slate-900/50 px-4 py-2 rounded-full border border-slate-800">
            <ShieldCheckIcon className="w-5 h-5 text-green-500" />
            <span className="text-sm">Paiement sécurisé via Stripe. Annulation en 1 clic.</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default PricingSection;