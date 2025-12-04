"use client";

import React from 'react';
import Image from 'next/image';
import { FireIcon } from '@/components/Icons';

interface HeroProps {
  scrollToPricing: () => void;
}

const Hero: React.FC<HeroProps> = ({ scrollToPricing }) => {
  return (
    <section className="relative text-center pt-24 pb-20 md:pt-32 md:pb-24 px-6 overflow-hidden">
      <div className="absolute inset-0 bg-grid-slate-800 [mask-image:linear-gradient(to_bottom,white_0%,transparent_100%)] pointer-events-none"></div>
      
      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Text Content */}
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-tight mb-6">
          Annoncez la Couleur.
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 via-pink-500 to-red-500 animate-gradient-x">
            Trouvez ce que vous voulez.
          </span>
        </h1>
        
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-slate-400 mb-10 leading-relaxed">
          relation sérieuse, amitié ou simple discussion. rencontres-direct, publiez une annonce claire et trouvez des profils authentiques qui partagent la même intention. Fini les non-dits.
        </p>
        
        <div className="mb-20">
            <button
            onClick={scrollToPricing}
            className="group relative inline-flex cursor-pointer items-center justify-center px-10 py-5 text-xl font-bold text-white transition-all duration-300 bg-gradient-to-r from-red-600 to-pink-600 rounded-full shadow-[0_0_30px_-5px_rgba(239,68,68,0.6)] hover:shadow-[0_0_50px_-10px_rgba(239,68,68,0.8)] hover:-translate-y-1 active:scale-95"
            >
            <span className="absolute inset-0 rounded-full bg-white/20 group-hover:bg-white/0 transition-colors"></span>
            <FireIcon className="w-6 h-6 mr-3 group-hover:animate-pulse relative z-10" />
            <span className="relative z-10">Devenir membre</span>
            </button>
        </div>

        {/* Images SaaS Style Presentation (3D Tilt - Desktop Mode) */}
        <div className="relative mt-8 perspective-[2000px] group">
            {/* Container for the tilted plane */}
            <div className="relative flex flex-col md:flex-row justify-center items-center gap-8 md:gap-12 transform rotate-x-[20deg] scale-[0.9] md:scale-100 transition-transform duration-1000 ease-out group-hover:rotate-x-[10deg]">
                
                {/* Image 1 - Left (Desktop Window 1) */}
                <div className="relative z-10 w-[300px] h-[190px] sm:w-[450px] sm:h-[280px] lg:w-[600px] lg:h-[375px] rounded-xl shadow-2xl border-[4px] border-slate-800 bg-slate-900 transform -rotate-y-[12deg] translate-y-4 hover:-rotate-y-[5deg] hover:translate-y-2 transition-all duration-500 overflow-hidden group/card">
                    {/* Browser Window Bar */}
                    <div className="absolute top-0 left-0 w-full h-7  border-b border-slate-700 flex items-center px-3 space-x-1.5 z-20">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                    </div>
                    <Image 
                        src="/chatonboarding.png" 
                        alt="Aperçu des annonces" 
                        fill 
                        className="object-cover object-top pt-7"
                        priority
                    />
                    {/* Reflection overlay */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none z-30"></div>
                </div>
                
                {/* Image 2 - Right (Desktop Window 2) */}
                <div className="relative z-20 w-[300px] h-[190px] sm:w-[450px] sm:h-[280px] lg:w-[600px] lg:h-[375px] rounded-xl shadow-2xl border-[4px] border-slate-800 bg-slate-900 transform rotate-y-[12deg] -translate-y-4 hover:rotate-y-[5deg] hover:-translate-y-8 transition-all duration-500 overflow-hidden group/card">
                     {/* Browser Window Bar */}
                     <div className="absolute top-0 left-0 w-full h-7 bg-slate-800 border-b border-slate-700 flex items-center px-3 space-x-1.5 z-20">
                        <div className="w-2.5 h-2.5 rounded-full bg-red-500/80"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80"></div>
                        <div className="w-2.5 h-2.5 rounded-full bg-green-500/80"></div>
                    </div>
                     <Image 
                        src="/chat1.png" 
                        alt="Aperçu du chat" 
                        fill 
                        className="object-cover object-top pt-7"
                        priority
                    />
                    {/* Reflection overlay */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none z-30"></div>
                </div>

            </div>
            
            {/* Fade Gradient Bottom to blend with next section */}
            <div className="absolute -bottom-20 left-0 w-full h-64   to-transparent z-30 pointer-events-none"></div>
        </div>
      </div>
      
      <style jsx>{`
        .perspective-\\[2000px\\] {
            perspective: 2000px;
        }
        .rotate-x-\\[20deg\\] {
            transform: rotateX(20deg);
        }
        .group:hover .group-hover\\:rotate-x-\\[10deg\\] {
            transform: rotateX(10deg);
        }
      `}</style>
    </section>
  );
};

export default Hero;