// vidsnap/src/app/[locale]/(protedid)/annonces/categories/[category]/page.tsx

// vidsnap/src/app/[locale]/(protected)/annonces/categories/[category]/page.tsx
"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter, useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import AdGrid from '../../components/AdGrid';
import FilterSidebar from '../../components/FilterSidebar';
import Pagination from '../../components/Pagination';
import AdDetailView from '../../components/AdDetailView';
import { ArrowUturnLeftIcon } from '@/components/Icons';
import { Ad } from '@/types/types';
import { Intention, Gender, Orientation, Country } from '@/types/types';
import { Separator } from '@/components/ui/separator';

interface Filters {
    intentions: Intention[];
    gender: Gender | null;
    ageRange: [number, number];
    country: Country | null;
    city: string | null;
}

const categoryMapping: { [key: string]: any } = {
    'plan-cul-avec-une-femme': {
        title: 'Plan cul avec une femme',
        description: "Trouve un plan cul avec une femme coquine ou une nympho.",
        detaildescription: "Vous êtes un homme, une femme ou un couple et souhaitez rencontrer une femme pour un moment intime ? Sur notre plateforme, de nombreuses femmes authentiques recherchent des partenaires pour des rencontres coquines. Tout est totalement gratuit, et les annonces d'escort girls ne sont pas autorisées. Si un profil vous semble douteux, vous pouvez nous le signaler par mail. Certaines femmes sont intéressées par des aventures d'un soir, d'autres préfèrent des expériences plus suivies. Dès qu'une personne vous attire, contactez-la directement par mail ou via notre tchat intégré pour organiser votre rencontre.",
        filters: { intentions: [Intention.Casual], gender: Gender.Woman }
    },
    'plan-cul-avec-un-homme': {
        title: 'Plan cul avec un homme',
        description: "Des annonces de mecs chauds, célibataires ou mariés.",
        detaildescription: "Vous êtes un homme ou un couple et cherchez à rencontrer un homme pour une aventure d'un soir ou plus ? Notre plateforme met en relation des hommes intéressés par des rencontres coquines et sincères. Toutes les annonces sont gratuites et vérifiées, aucune prestation rémunérée n'est acceptée. Si un profil vous paraît douteux, signalez-le par mail. Lorsque quelqu'un vous attire, contactez-le directement par mail ou via notre tchat pour organiser votre rencontre.",
        filters: { intentions: [Intention.Casual], gender: Gender.Man }
    },
    'plans-cul-femmes-lesbiennes': {
        title: 'Plans cul femmes lesbiennes',
        description: "Des annonces pour du sexe entre femmes uniquement.",
        detaildescription: "Vous souhaitez explorer des rencontres lesbiennes passionnantes ? Sur notre plateforme, des femmes réelles, ouvertes et libres recherchent des partenaires pour partager des moments intimes et sensuels. Que ce soit pour une aventure d'un soir, des expériences libertines ou simplement découvrir de nouvelles sensations, toutes les annonces sont gratuites et vérifiées. Chaque profil est authentique, et vous pouvez contacter directement celles qui vous attirent par mail ou via le tchat intégré pour organiser votre rencontre en toute discrétion.",
        filters: { intentions: [Intention.Casual], gender: Gender.Woman }
    },

    'plan-cul-homme-gay': {
        title: 'Plan cul homme gay',
        description: "Rencontres coquines et sans lendemain entre mecs.",
        detaildescription: "Vous êtes un homme gay à la recherche d'aventures sans prise de tête ? Découvrez des profils masculins authentiques et ouverts à des rencontres coquines. Que vous souhaitiez partager un moment d'un soir ou une expérience plus intense, toutes les annonces sont gratuites et vérifiées. Chaque profil est sérieux, et vous pouvez entrer en contact directement par mail ou via notre tchat sécurisé pour organiser votre rencontre de manière simple et confidentielle.",
        filters: { intentions: [Intention.Casual], gender: Gender.Man }
    },

    'plan-cul-avec-un-trans': {
        title: 'Plan cul avec un trans',
        description: "Retrouvez ici des annonces de transsexuelles.",
        detaildescription: "Explorez des rencontres avec des personnes transsexuelles recherchant des partenaires pour des moments intimes et sensuels. Que ce soit pour un plan d'un soir ou des échanges plus réguliers, toutes les annonces sont gratuites et vérifiées pour garantir la sécurité et la sincérité des contacts. Contactez directement les profils qui vous attirent par mail ou via notre tchat pour organiser votre rencontre dans le respect et la discrétion.",
        filters: { intentions: [Intention.Casual], gender: Gender.Other }
    },

    'plan-cul-avec-un-trav': {
        title: 'Plan cul avec un trav',
        description: "Faites vous plaisir avec des annonces de travestis.",
        detaildescription: "Découvrez des annonces de travestis à la recherche de rencontres coquines et excitantes. Que vous soyez curieux, expérimenté ou simplement désireux de partager un moment sensuel, toutes les annonces sont gratuites et vérifiées pour garantir des rencontres authentiques. Vous pouvez contacter directement les profils par mail ou via notre tchat intégré et organiser votre rencontre en toute confiance.",
        filters: { intentions: [Intention.Casual], gender: Gender.Other }
    },

    'rencontrer-un-couple-hetero': {
        title: 'Rencontrer un couple hétéro',
        description: "Annonces libertines pour trouver un plan cul avec un couple.",
        detaildescription: "Vous souhaitez vivre une expérience à trois avec un couple hétéro ouvert et respectueux ? Sur notre site, découvrez des couples intéressés par des rencontres libertines, qu'il s'agisse d'un moment d'un soir ou d'expériences plus régulières. Toutes les annonces sont gratuites et vérifiées, vous permettant de contacter directement les couples par mail ou via notre tchat intégré, pour organiser des rencontres excitantes et en toute sécurité.",
        filters: { intentions: [Intention.Casual] }
    },

    'plan-cul-avec-plusieurs-hommes': {
        title: 'Plan cul avec plusieurs hommes',
        description: "Annonces pour des jeux coquins et des plans à plusieurs.",
        detaildescription: "Vous recherchez des expériences à plusieurs hommes pour partager des moments intimes et sensuels ? Notre plateforme regroupe des hommes sérieux et ouverts, prêts à des aventures collectives ou des plans d'un soir. Toutes les annonces sont gratuites et vérifiées, vous permettant de contacter les profils directement par mail ou via notre tchat sécurisé pour organiser vos rencontres en toute discrétion et sécurité.",
        filters: { intentions: [Intention.Casual], gender: Gender.Man }
    },

    'plan-cul-avec-un-couple-bi': {
        title: 'Plan cul avec un couple bi',
        description: "Annonces de couples bi à la recherche d'un partenaire.",
        detaildescription: "Découvrez des couples bi ouverts à partager des expériences sensuelles avec un partenaire supplémentaire. Que ce soit pour un plan d'un soir ou des rencontres plus régulières, toutes les annonces sont gratuites et vérifiées. Contactez directement les couples qui vous intéressent par mail ou via notre tchat intégré pour organiser des rencontres excitantes et respectueuses, en toute discrétion.",
        filters: { intentions: [Intention.Casual] }
    },

    'recherche-amie': {
        title: 'Recherche ami(e)',
        description: "Élargir son cercle social et partager des activités.",
        detaildescription: "Vous souhaitez rencontrer de nouvelles personnes pour partager des moments agréables et élargir votre cercle social ? Notre plateforme regroupe des profils authentiques intéressés par l'amitié, les sorties, les loisirs ou simplement des échanges conviviaux. Toutes les annonces sont gratuites et vérifiées pour garantir des contacts fiables. Vous pouvez contacter directement les personnes qui vous intéressent par mail ou via notre tchat intégré pour organiser vos rencontres en toute simplicité et sécurité.",
        filters: { intentions: [Intention.Friendship] }
    },

    'recherche-escorte': {
        title: 'Recherche escorte',
        description: "Compagnie agréable pour des événements ou soirées.",
        detaildescription: "Vous êtes à la recherche d'une escorte pour passer un moment agréable et discret ? Sur notre site, vous trouverez des profils authentiques et sérieux, intéressés par des rencontres conviviales et respectueuses. Toutes les annonces sont gratuites et contrôlées, aucune prestation rémunérée n'est autorisée. Si un profil vous semble suspect, vous pouvez nous le signaler. Une fois qu'une personne vous intéresse, contactez-la directement par mail ou via notre tchat pour convenir de votre rencontre.",
        filters: { intentions: [Intention.Escort] }
    }
};

const initialFilters: Filters = {
    intentions: [],
    gender: null,
    ageRange: [18, 99],
    country: null,
    city: null,
};

const ADS_PER_PAGE = 12;

const fetchAds = async (): Promise<Ad[]> => {
    try {
        const response = await fetch('/api/ads', {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-store'
        });
        if (!response.ok) throw new Error('Failed to fetch ads');
        const data = await response.json();
        return data.ads.map((ad: any) => ({
            id: ad.id,
            title: ad.title,
            content: ad.content,
            intentions: ad.intentions,
            imageUrls: ad.imageUrls,
            createdAt: ad.createdAt,
            profile: {
                id: ad.author.id,
                name: ad.author.name || 'Anonyme',
                age: ad.author.age || 25,
                gender: ad.author.gender || Gender.Other,
                orientation: ad.author.orientation || Orientation.Straight,
                bio: ad.author.bio || '',
                photoUrl: ad.author.image || '/default-avatar.png',
                isVerified: !!ad.author.emailVerified,
                country: ad.author.country || Country.France,
                city: ad.author.city || '',
                distance: 0,
                latitude: 0,
                longitude: 0,
            }
        }));
    } catch (error) {
        console.error('❌ Error fetching ads:', error);
        return [];
    }
};

export default function CategoryPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const params = useParams();

    const categorySlug = params.category as string;
    const categoryConfig = categoryMapping[categorySlug];

    const [currentPage, setCurrentPage] = useState(1);
    const [selectedAd, setSelectedAd] = useState<Ad | null>(null);
    const [filters, setFilters] = useState(() => ({
        ...initialFilters,
        ...(categoryConfig?.filters || {})
    }));

    // Charger les annonces avec React Query
    const { data: ads = [], isLoading } = useQuery<Ad[]>({
        queryKey: ['ads'],
        queryFn: fetchAds,
        staleTime: 5 * 60 * 1000, // 5 minutes
        retry: 1,
        enabled: status === 'authenticated' && !!session,
    });

    useEffect(() => {
        if (status === 'loading') return;
        if (!session) {
            router.push('/auth/signin');
            return;
        }
        if (!categoryConfig) {
            router.push('/annonces');
            return;
        }
    }, [session, status, router, categoryConfig]);

    const handleBackToCategories = () => {
        router.push('/annonces');
    };

    const handleFilterChange = (newFilters: Filters) => {
        setFilters(newFilters);
        setCurrentPage(1);
    };

    if (status === 'loading' || !session) {
        return null; // Auth guard, pas d'affichage pendant le chargement
    }

    if (!categoryConfig) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
                        Catégorie non trouvée
                    </h1>
                    <button
                        onClick={() => router.push('/annonces')}
                        className="px-6 py-3 bg-red-600 cursor-pointer text-white rounded-lg hover:bg-red-700 transition-colors"
                    >
                        Retour aux annonces
                    </button>
                </div>
            </div>
        );
    }

    // Calculer les annonces filtrées
    const filteredAds = useMemo(() => {
        if (selectedAd) return [];
        return ads.filter(ad => {
            const { intentions, gender, ageRange, country, city } = filters;
            if (intentions.length > 0 && !intentions.some((i: any) => ad.intentions.includes(i))) return false;
            if (gender && ad.profile.gender !== gender) return false;
            if (ad.profile.age && (ad.profile.age < ageRange[0] || ad.profile.age > ageRange[1])) return false;
            if (country && ad.profile.country !== country) return false;
            if (city && ad.profile.city !== city) return false;
            return true;
        });
    }, [ads, filters, selectedAd]);

    const totalPages = Math.ceil(filteredAds.length / ADS_PER_PAGE);
    const paginatedAds = useMemo(() => {
        const startIndex = (currentPage - 1) * ADS_PER_PAGE;
        return filteredAds.slice(startIndex, startIndex + ADS_PER_PAGE);
    }, [filteredAds, currentPage]);

    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-950">
            <div className="container max-w-7xl mx-auto px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* Sidebar Desktop */}
                    {!selectedAd && (
                        <aside className="hidden lg:block lg:col-span-1">
                            <div className="sticky top-24">
                                <FilterSidebar
                                    onFilterChange={handleFilterChange}
                                    currentFilters={filters}
                                />
                            </div>
                        </aside>
                    )}

                    {/* Main Content */}
                    <main className={selectedAd ? "lg:col-span-4" : "lg:col-span-3"}>
                        {selectedAd ? (
                            <AdDetailView ad={selectedAd} onBack={() => setSelectedAd(null)} />
                        ) : (
                            <div className="space-y-6">
                                {/* Header */}
                                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                                    <div className="flex items-center justify-between mb-4">
                                        <button
                                            onClick={handleBackToCategories}
                                            className="flex cursor-pointer items-center space-x-2 text-sm font-medium text-slate-500 hover:text-red-600 transition-colors"
                                        >
                                            <ArrowUturnLeftIcon className="w-4 h-4" />
                                            <span>Retour aux catégories</span>
                                        </button>

                                        <div className="text-right">
                                            <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                                                {filteredAds.length} annonce{filteredAds.length > 1 ? 's' : ''}
                                            </span>
                                        </div>
                                    </div>

                                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-3">
                                        {categoryConfig.title}
                                    </h1>

                                    <Separator className="my-4" />

                                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                        {categoryConfig.detaildescription}
                                    </p>
                                </div>

                                {/* Liste des annonces */}
                                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                                    <AdGrid ads={paginatedAds} categorySlug={categorySlug} />

                                    {/* Pagination */}
                                    {totalPages > 1 && (
                                        <div className="mt-8">
                                            <Pagination
                                                currentPage={currentPage}
                                                totalPages={totalPages}
                                                onPageChange={setCurrentPage}
                                            />
                                        </div>
                                    )}

                                    {filteredAds.length === 0 && !isLoading && (
                                        <div className="text-center py-12">
                                            <p className="text-slate-500 dark:text-slate-400">
                                                Aucune annonce ne correspond à vos critères.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}