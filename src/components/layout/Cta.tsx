
"use client";

import React from 'react';
import { FireIcon } from '@/components/Icons';
import Link from 'next/link';

interface CtaProps {
  
}

const Cta: React.FC<CtaProps> = () => {
  return (
    <section className="relative py-24 px-6 overflow-hidden bg-slate-950 border-t border-slate-900">
      {/* Background Elements */}
      <div className="absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-grid-slate-800 [mask-image:linear-gradient(to_top,white_0%,transparent_100%)] opacity-30"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[80%] h-[60%] rounded-full bg-red-600/20 blur-[100px]"></div>
      </div>

      <div className="container mx-auto text-center relative z-10 max-w-4xl">
        

        <h2 className="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-6 text-white tracking-tight leading-tight">
          Rejoignez la conversation.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-pink-500 to-red-500 animate-gradient-x">Sans filtre.</span>
        </h2>
        
        <p className="text-slate-400 mb-12 max-w-2xl mx-auto text-lg md:text-xl leading-relaxed">
          L'honnêteté est la base de toute bonne relation. Créez votre profil en quelques minutes et commencez à rencontrer des personnes qui savent ce qu'elles veulent, tout comme vous.
        </p>
        
        <Link href="/auth">
          <button
            className="group relative cursor-pointer inline-flex items-center justify-center px-10 py-5 text-xl font-bold text-white transition-all duration-300 bg-gradient-to-r from-red-600 to-pink-600 rounded-full shadow-[0_0_30px_-5px_rgba(239,68,68,0.6)] hover:shadow-[0_0_50px_-10px_rgba(239,68,68,0.8)] hover:-translate-y-1 active:scale-95"
          >
            <span className="absolute inset-0 rounded-full bg-white/20 group-hover:bg-white/0 transition-colors"></span>
            <FireIcon className="w-6 h-6 mr-3 group-hover:animate-pulse relative z-10" />
            <span className="relative z-10">Devenir membre</span>
          </button>
        </Link>
        
      </div>
    </section>
  );
};

export default Cta;