"use client";

import React from 'react';
import { PencilSquareIcon, MagnifyingGlassIcon, ChatBubbleLeftRightIcon } from '@/components/Icons';

const steps = [
  {
    number: "01",
    title: "Publiez votre annonce",
    description: "En moins de 30 secondes, décrivez ce que vous cherchez. Relation sérieuse ... Soyez direct, c'est le principe.",
    icon: <PencilSquareIcon className="w-8 h-8 text-white" />,
  },
  {
    number: "02",
    title: "Filtrez sans tabou",
    description: "Recherchez des annonces par intention. Ne perdez plus de temps avec des profils qui n'ont pas les mêmes attentes que vous.",
    icon: <MagnifyingGlassIcon className="w-8 h-8 text-white" />,
  },
  {
    number: "03",
    title: "Matchez honnêtement",
    description: "Likez les annonces qui vous intéressent. Si l'intérêt est mutuel, la discussion s'ouvre. Simple, efficace et sans surprise.",
    icon: <ChatBubbleLeftRightIcon className="w-8 h-8 text-white" />,
  }
];

const HowWorks: React.FC = () => {
  return (
    <section className="py-24 px-6  relative overflow-hidden bg-slate-950">
      {/* Background Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[50%] bg-red-900/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="container max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-20 max-w-3xl mx-auto">
          <span className="inline-block py-1 px-3 rounded-full bg-slate-900 border border-slate-800 text-red-500 text-xs font-bold uppercase tracking-widest mb-4">
            Simple & Rapide
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6 tracking-tight">
            Une clarté totale, <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">en 3 étapes</span>
          </h2>
          <p className="text-slate-400 text-lg leading-relaxed">
            Le moyen le plus rapide de rencontrer quelqu'un qui est sur la même longueur d'onde. Fini les devinettes, place à l'action.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Connector Line (Desktop) */}
          <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-gradient-to-r from-slate-800 via-red-900/50 to-slate-800 z-0"></div>

          {steps.map((step, index) => (
            <div key={index} className="group relative bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 hover:border-red-500/30 hover:bg-slate-900/80 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-red-900/10 z-10">
              
              {/* Large Number Background */}
              <div className="absolute top-2 right-6 text-9xl font-black text-slate-800/20 group-hover:text-red-900/10 transition-colors pointer-events-none select-none font-serif">
                {step.number}
              </div>

              {/* Icon */}
              <div className="relative w-16 h-16 mx-auto mb-8 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 flex items-center justify-center group-hover:scale-110 group-hover:border-red-500/50 group-hover:from-red-600 group-hover:to-red-800 transition-all duration-500 shadow-lg">
                {step.icon}
              </div>

              {/* Content */}
              <div className="text-center relative z-10">
                <h3 className="text-xl font-bold text-white mb-4 group-hover:text-red-400 transition-colors">
                  {step.title}
                </h3>
                <p className="text-slate-400 leading-relaxed group-hover:text-slate-300 transition-colors">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowWorks;