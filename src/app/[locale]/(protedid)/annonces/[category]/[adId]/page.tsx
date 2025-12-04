// vidsnap/src/app/%5Blocale%5D/%28protedid%29/annonces/%5Bcategory%5D/%5BadId%5D/page.tsx

"use client";

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { useSession } from 'next-auth/react';
import AdDetailView from '../../AdDetailView';
import { ShieldCheckIcon, ArrowLeftIcon } from '@/components/Icons';
import { Ad } from '@/types/types';
import { Gender, Orientation, Country } from '@/types/types';

export default function AdDetailWithCategoryPage() {
    const params = useParams();
    const router = useRouter();
    const { data: session, status } = useSession();

    const categoryParam = params.category as string;
    const adId = params.adId as string;

    const { data: ad, isError, error } = useQuery<Ad>({
        queryKey: ['ad', adId],
        queryFn: async () => {
            const res = await fetch(`/api/ads/${adId}`);
            if (!res.ok) throw new Error('Failed to fetch ad');
            const data = await res.json();

            const mapped = {
                id: data.id,
                title: data.title,
                content: data.content,
                intentions: data.intentions,
                imageUrls: data.imageUrls,
                createdAt: data.createdAt,
                // NOTE: server currently doesn't store category on ad; if missing we will treat as error below
                category: data.category,
                profile: {
                    id: data.author.id,
                    name: data.author.name || 'Anonyme',
                    email: data.author.email || '',
                    image: data.author.image || null,
                    photoUrl: data.author.image || '/default-avatar.png',
                    age: data.author.age || 25,
                    gender: data.author.gender || Gender.Other,
                    orientation: data.author.orientation || Orientation.Straight,
                    bio: data.author.bio || '',
                    isVerified: !!data.author.emailVerified,
                    country: data.author.country || Country.France,
                    city: data.author.city || '',
                    distance: 0,
                    latitude: 0,
                    longitude: 0,
                }
            };

            return mapped as unknown as Ad;
        },
        enabled: !!adId && status === 'authenticated' && !!session,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });

    if (status === 'loading' || !session) return null;

    if (isError) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4">
                <div className="text-center max-w-md mx-auto">
                    <ShieldCheckIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Annonce non trouvée</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-6">{error instanceof Error ? error.message : 'Cette annonce n\'existe pas.'}</p>
                    <button onClick={() => router.push('/annonces')} className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-lg transition-colors">Retour aux annonces</button>
                </div>
            </div>
        );
    }

    // Ne pas bloquer l'affichage pour une non-concordance de catégorie —
    // pour préserver l'interface utilisateur existante nous affichons toujours l'annonce.
    // (On logge la non-concordance pour debug, mais on ne bloque pas l'accès.)
    if (ad && 'category' in ad && ad.category && ad.category !== categoryParam) {
        console.warn(`Category mismatch for ad ${ad.id}: ad.category=${ad.category} url.category=${categoryParam}`);
    }

    if (!ad) return null;

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
            <div className="max-w-4xl mx-auto px-4 sm:px-6">
                <button onClick={() => router.back()} className="inline-flex items-center space-x-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-red-600 transition-colors mb-6 group">
                    <div className="p-1.5 cursor-pointer bg-white dark:bg-slate-800 rounded-full   transition-all">
                        <ArrowLeftIcon className="w-4 h-4" />
                    </div>
                    <span>Retour</span>
                </button>

                <AdDetailView ad={ad} onBack={() => router.back()} />
            </div>
        </div>
    );
}
