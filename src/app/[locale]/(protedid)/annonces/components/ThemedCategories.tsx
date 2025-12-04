// vidsnap/src/app/[locale]/(protedid)/annonces/components/ThemedCategories.tsx


import React from 'react';
import { useRouter } from 'next/navigation';
import { Intention, Gender } from '@/types/types';
import { VenusIcon, MarsIcon, UsersIcon, TransgenderIcon, HandshakeIcon, BriefcaseIcon } from '@/components/Icons';

export interface CategoryFilters {
    intentions?: Intention[];
    gender?: Gender | null;
}

export interface Category {
    title: string;
    description: string;
    icon: React.ReactNode;
    filters: CategoryFilters;
    disabled?: boolean;
}

const categories: Category[] = [
    {
        title: 'Plan cul avec une femme',
        description: "Trouve un plan cul avec une femme coquine ou une nympho en manque disponible dans ta région.",
        icon: <VenusIcon className="w-full h-full text-pink-500" />,
        filters: { intentions: [Intention.Casual], gender: Gender.Woman },
    },
    {
        title: 'Plan cul avec un homme',
        description: "Des annonces de mecs chauds, célibataires, en couple ou mariés pour trouver un plan cul.",
        icon: <MarsIcon className="w-full h-full text-sky-500" />,
        filters: { intentions: [Intention.Casual], gender: Gender.Man },
    },
    {
        title: 'Plans cul femmes lesbiennes',
        description: "Des annonces de femmes lesbiennes pour du sexe entre femmes uniquement.",
        icon: <div className="flex -space-x-2 items-center justify-center w-full h-full"><VenusIcon className="w-4/5 h-4/5 text-pink-500" /><VenusIcon className="w-4/5 h-4/5 text-pink-500" /></div>,
        filters: { intentions: [Intention.Casual], gender: Gender.Woman },
    },
    {
        title: 'Plan cul homme gay',
        description: "Des annonces d'hommes gays pour des rencontres coquines et sans lendemain entre mecs.",
        icon: <div className="flex -space-x-2 items-center justify-center w-full h-full"><MarsIcon className="w-4/5 h-4/5 text-sky-500" /><MarsIcon className="w-4/5 h-4/5 text-sky-500" /></div>,
        filters: { intentions: [Intention.Casual], gender: Gender.Man },
    },
    {
        title: 'Plan cul avec un trans',
        description: "Un plan cul avec une trans sexy et ultra féminine? Retrouvez ici des annonces de transsexuelles.",
        icon: <TransgenderIcon className="w-full h-full text-purple-500" />,
        filters: { intentions: [Intention.Casual], gender: Gender.Other },
    },
    {
        title: 'Plan cul avec un trav',
        description: "Envie d'un plan cul avec un trav ou une grosse cochonne? Faites vous plaisir avec des annonces de travestis.",
        icon: <TransgenderIcon className="w-full h-full text-purple-500" />,
        filters: { intentions: [Intention.Casual], gender: Gender.Other },
    },
    {
        title: 'Rencontrer un couple hétéro',
        description: "Petites annonces libertines pour trouver un plan cul avec un couple hétéro ou un couple libertin.",
        icon: <UsersIcon className="w-full h-full text-slate-600 dark:text-slate-400" />,
        filters: { intentions: [Intention.Casual] },
    },
    {
        title: 'Plan cul avec plusieurs hommes',
        description: "Des annonces de plusieurs mecs et d'hommes pour des jeux coquins et des plans Q à plusieurs.",
        icon: <UsersIcon className="w-full h-full text-slate-600 dark:text-slate-400" />,
        filters: { intentions: [Intention.Casual], gender: Gender.Man },
    },
    {
        title: 'Plan cul avec un couple bi',
        description: "Des annonces de couples bi à la recherche d'un homme ou d'une femme pour pimenter leur vie sexuelle.",
        icon: <UsersIcon className="w-full h-full text-slate-600 dark:text-slate-400" />,
        filters: { intentions: [Intention.Casual] },
    },
    {
        title: 'Recherche ami(e)',
        description: "Pour élargir son cercle social, partager des activités, des loisirs ou simplement discuter.",
        icon: <HandshakeIcon className="w-full h-full text-yellow-500" />,
        filters: { intentions: [Intention.Friendship] },
    },
    {
        title: 'Recherche escorte',
        description: "Trouvez une compagnie agréable pour des événements, des soirées ou des moments d'exception.",
        icon: <BriefcaseIcon className="w-full h-full text-amber-500" />,
        filters: { intentions: [Intention.Escort] },
    },
];

interface ThemedCategoriesProps {
    onSelectCategory?: (category: Category) => void;
}

const ThemedCategories: React.FC<ThemedCategoriesProps> = ({ onSelectCategory }) => {
    const router = useRouter();

    const generateSlug = (title: string): string => {
        const slugMap: { [key: string]: string } = {
            'Plan cul avec une femme': 'plan-cul-avec-une-femme',
            'Plan cul avec un homme': 'plan-cul-avec-un-homme',
            'Plans cul femmes lesbiennes': 'plans-cul-femmes-lesbiennes',
            'Plan cul homme gay': 'plan-cul-homme-gay',
            'Plan cul avec un trans': 'plan-cul-avec-un-trans',
            'Plan cul avec un trav': 'plan-cul-avec-un-trav',
            'Rencontrer un couple hétéro': 'rencontrer-un-couple-hetero',
            'Plan cul avec plusieurs hommes': 'plan-cul-avec-plusieurs-hommes',
            'Plan cul avec un couple bi': 'plan-cul-avec-un-couple-bi',
            'Recherche ami(e)': 'recherche-amie',
            'Recherche escorte': 'recherche-escorte'
        };
        
        return slugMap[title] || title.toLowerCase()
            .replace(/\s+/g, '-')
            .replace(/[^\w-]+/g, '')
            .replace(/[éèêë]/g, 'e')
            .replace(/[àâä]/g, 'a')
            .replace(/[îï]/g, 'i')
            .replace(/[ôö]/g, 'o')
            .replace(/[ùûü]/g, 'u')
            .replace(/ç/g, 'c')
            .replace(/[()]/g, '');
    };

    const handleCategoryClick = (category: Category) => {
        if (category.disabled) return;
        
        const slug = generateSlug(category.title);
        router.push(`/annonces/categories/${slug}`);
        
        if (onSelectCategory) {
            onSelectCategory(category);
        }
    };

    return (
        <div className="space-y-10">
             {/* En-tête simplifié avec points rouges */}
             <div className="relative text-center py-8 md:py-12">
                {/* Motif de points rouges */}
                <div className="absolute inset-0 opacity-25 bg-[radial-gradient(#ef4444_1px,transparent_1px)] [background-size:16px_16px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)] pointer-events-none"></div>
                
                <div className="relative z-10 space-y-4">
                    <span className="inline-block px-3 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold uppercase tracking-wider">
                        Exploration
                    </span>
                    <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        Que recherchez-vous ?
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
                        Sélectionnez une catégorie pour filtrer les annonces et trouver exactement ce qui vous correspond.
                    </p>
                </div>
            </div>
            
            {/* Grille de catégories */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {categories.map((category) => (
                    <button
                        key={category.title}
                        onClick={() => handleCategoryClick(category)}
                        disabled={category.disabled}
                        className="group relative flex flex-row items-start p-5 bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/60 cursor-pointer hover:border-red-500/30 dark:hover:border-red-500/30 transition-all duration-300 ease-out text-left disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden hover:-translate-y-1"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-transparent group-hover:from-red-50/40 dark:group-hover:from-red-900/10 transition-all duration-500" />
                        
                        <div className="relative flex-shrink-0 mr-4">
                             <div className="w-14 h-14 sm:w-16 sm:h-16 p-3 flex items-center justify-center bg-slate-50 dark:bg-slate-700/50 rounded-2xl group-hover:scale-105 group-hover:rotate-3 transition-transform duration-300 shadow-sm ring-1 ring-slate-100 dark:ring-slate-700">
                                {category.icon}
                            </div>
                        </div>
                        
                        <div className="relative flex-1 min-w-0 pt-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors pr-1 leading-tight">
                                {category.title}
                            </h3>
                            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed group-hover:text-slate-600 dark:group-hover:text-slate-300">
                                {category.description}
                            </p>
                        </div>
                    </button>
                ))}
            </div>
        </div>
    );
};

export default ThemedCategories;