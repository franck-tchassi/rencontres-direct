
"use client";

import React from 'react';
import { QuoteIcon, StarIcon } from '@/components/Icons';

const testimonials = [
  {
    id: 1,
    content: "Le fait que ce soit payant change tout. On discute avec des gens vraiment investis, ça fait gagner un temps fou. Plus de conversations fantômes !",
    author: "Julien",
    age: 31,
    avatar: "https://picsum.photos/seed/julien/100",
    rating: 5
  },
  {
    id: 2,
    content: "Je me sens plus en sécurité ici que sur les autres applis. Moins de profils étranges et plus de respect dans les échanges. Ça vaut largement le prix.",
    author: "Sarah",
    age: 28,
    avatar: "https://picsum.photos/seed/sarah/100",
    rating: 5
  },
  {
    id: 3,
    content: "J'ai trouvé exactement ce que je cherchais, sans tabou et sans jugement. L'annonce est claire, les intentions aussi. C'est direct et efficace.",
    author: "Alex",
    age: 35,
    avatar: "https://picsum.photos/seed/alex-testimonial/100",
    rating: 5
  }
];

const Testimonials: React.FC = () => {
  return (
    <section className="py-24 px-6 bg-slate-950 relative overflow-hidden">
      {/* Décoration d'arrière-plan */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-5xl h-[500px] bg-red-900/5 rounded-full blur-[100px]"></div>
      </div>

      <div className="container max-w-6xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-6">
            Des membres qui savent <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500">ce qu'ils veulent</span>
          </h2>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto">
            Rejoignez une communauté exigeante qui privilégie la qualité et l'honnêteté aux interactions superficielles.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((item) => (
            <div 
              key={item.id} 
              className={`group relative p-8 rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm hover:bg-slate-800/80 hover:border-red-500/30 hover:shadow-2xl hover:shadow-red-900/10 transition-all duration-300 hover:-translate-y-1 ${item.id === 3 ? 'md:col-span-2 lg:col-span-1' : ''}`}
            >
              {/* Icône Citation en arrière-plan */}
              <div className="absolute top-6 right-6 text-slate-800 group-hover:text-slate-700 transition-colors duration-300">
                <QuoteIcon className="w-16 h-16 opacity-50" />
              </div>

              <div className="relative z-10 flex flex-col h-full">
                {/* Étoiles */}
                <div className="flex items-center space-x-1 mb-6">
                  {[...Array(item.rating)].map((_, i) => (
                    <StarIcon key={i} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                  ))}
                </div>

                {/* Contenu */}
                <p className="text-slate-300 text-lg leading-relaxed mb-8 flex-grow">
                  "{item.content}"
                </p>

                {/* Auteur */}
                <div className="flex items-center space-x-4 pt-6 border-t border-slate-800/50">
                  <div className="relative">
                    <div className="absolute inset-0 bg-red-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                    <img 
                      src={item.avatar} 
                      alt={item.author} 
                      className="relative w-12 h-12 rounded-full object-cover ring-2 ring-slate-800 group-hover:ring-red-500/50 transition-all" 
                    />
                  </div>
                  <div>
                    <div className="text-white font-bold text-lg">{item.author}</div>
                    <div className="text-slate-500 text-sm">{item.age} ans • Membre vérifié</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;