// app/[locale]/(protected)/annonces/AnnoncesClient.tsx


"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ThemedCategories from './components/ThemedCategories';

interface AnnoncesClientProps {
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
  hasActiveSubscription: boolean;
  createAdFromParams: boolean;
}

export default function AnnoncesClient({ 
  user, 
  hasActiveSubscription, 
  createAdFromParams 
}: AnnoncesClientProps) {
    const router = useRouter();

    // Gérer l'ouverture depuis les paramètres d'URL
    useEffect(() => {
        if (createAdFromParams) {
            handleCreateAdClick();
            // Nettoyer l'URL sans recharger la page
            const url = new URL(window.location.href);
            url.searchParams.delete('create');
            window.history.replaceState({}, '', url.toString());
        }
    }, [createAdFromParams]);

    const handleCreateAdClick = () => {
        if (hasActiveSubscription) {
            // Rediriger directement vers la page de création d'annonce
            router.push('/annonces/create-ad');
        } else {
            // Rediriger directement vers la page d'abonnement
            router.push('/annonces/subscription');
        }
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 pb-20 relative overflow-hidden">
            {/* Elements de fond décoratifs */}
            <div className="absolute inset-0 pointer-events-none">
                 <div className="absolute -top-[20%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-red-500/5 rounded-full blur-3xl"></div>
                 <div className="absolute top-[40%] right-0 w-[600px] h-[600px] bg-blue-500/5 rounded-full blur-3xl"></div>
            </div>

            <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <ThemedCategories />
                
                {/* CTA Section améliorée */}
                <div className="mt-24 mb-12">
                    <div className="relative overflow-hidden bg-slate-900 dark:bg-black rounded-3xl p-8 md:p-12 text-center shadow-2xl ring-1 ring-white/10">
                        {/* Background pattern subtil */}
                        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px]"></div>
                        <div className="absolute -top-24 -right-24 w-64 h-64 bg-red-600 rounded-full blur-3xl opacity-20"></div>
                        <div className="absolute bottom-0 left-0 w-48 h-48 bg-blue-600 rounded-full blur-3xl opacity-20"></div>

                        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
                            <h2 className="text-3xl md:text-4xl font-bold text-white">
                                Vous ne trouvez pas chaussure à votre pied ?
                            </h2>
                            <p className="text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
                                Prenez les devants. Publiez votre propre annonce en quelques secondes et laissez les autres venir à vous. C'est simple, rapide et efficace.
                            </p>
                            <div className="pt-4">
                                <button 
                                    onClick={handleCreateAdClick}
                                    className="group relative cursor-pointer inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-red-600 font-lg rounded-full hover:bg-red-700 hover:shadow-lg hover:shadow-red-500/30 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-600 ring-offset-slate-900 active:scale-95"
                                >
                                    <span className="mr-2 text-2xl leading-none">+</span>
                                    <span>Créer une annonce</span>
                                    <div className="absolute inset-0 rounded-full ring-1 ring-white/20 group-hover:ring-white/40 transition-all"></div>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    ); 
}