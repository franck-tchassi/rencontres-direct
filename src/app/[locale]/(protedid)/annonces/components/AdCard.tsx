// vidsnap/src/app/[locale]/(protedid)/annonces/components/AdCard.tsx

// vidsnap/src/app/[locale]/(protedid)/annonces/components/AdCard.tsx

import React from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import { type Ad } from '@/types/types';
import { UserCircleIcon } from '@/components/Icons';

interface AdCardProps {
  ad: Ad;
  onClick?: () => void;
  category?: string;
}

const AdCard: React.FC<AdCardProps> = ({ ad, onClick, category }) => {
  const router = useRouter();
  const pathname = typeof usePathname === 'function' ? usePathname() : (typeof window !== 'undefined' ? window.location.pathname : '/');

  const handleClick = () => {
    if (onClick) {
      onClick();
    } else {
      // Naviguer vers la page détail avec l'ID unique en conservant le segment locale si présent
      try {
        const path = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/');
        const parts = path.split('/').filter(Boolean);
        const possibleLocale = parts.length > 0 ? parts[0] : '';
        const hasLocale = possibleLocale && possibleLocale !== 'annonces' && possibleLocale !== 'api';
        // Prefer canonical URL including category when provided by the parent listing
        let target;
        if (category) {
          target = hasLocale ? `/${possibleLocale}/annonces/${category}/${ad.id}` : `/annonces/${category}/${ad.id}`;
        } else {
          // Fallback: build URL without category. Note: detail page will display an error if ad has no category stored server-side.
          target = hasLocale ? `/${possibleLocale}/annonces/${ad.id}` : `/annonces/${ad.id}`;
        }
        router.push(target);
      } catch (e) {
        router.push(category ? `/annonces/${category}/${ad.id}` : `/annonces/${ad.id}`);
      }
    }
  };

  // Fonction pour tronquer le texte avec des points de suspension
  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '[...]';
  };

  // Version mobile : 80 caractères, version desktop : 120 caractères
  const mobileContent = truncateText(ad.content, 80);
  const desktopContent = truncateText(ad.content, 120);
  const mainImageUrl = ad.imageUrls?.[0] || null;

  return (
    <div
      onClick={handleClick}
      className="
        flex items-start bg-white dark:bg-slate-800 rounded-lg overflow-hidden
        transition-all duration-200 hover:shadow-md cursor-pointer
        border border-slate-200 dark:border-slate-700
        active:scale-[0.98] hover:border-red-200 dark:hover:border-red-800
      "
    >
      {/* IMAGE - Plus compacte */}
      <div className="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 relative">
        {mainImageUrl ? (
          <Image
            src={mainImageUrl}
            alt={ad.title}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 80px, 96px"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-700">
            <UserCircleIcon className="w-8 h-8 sm:w-10 sm:h-10 text-slate-400 dark:text-slate-500" />
          </div>
        )}
      </div>

      {/* CONTENU - Plus dense */}
      <div className="flex-1 min-w-0 pl-3 pr-2 py-2">
        {/* Titre avec truncate */}
        <h3 className="font-semibold text-slate-900 dark:text-white text-sm sm:text-base leading-tight line-clamp-1 mb-1">
          {ad.title}
        </h3>

        {/* Infos profil compactes */}
        <div className="flex items-center gap-1 mb-2 flex-wrap">
          <span className="text-xs font-medium text-red-600 dark:text-red-400">
            {ad.profile.name}, {ad.profile.age} ans
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">•</span>
          <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[80px] sm:max-w-[120px]">
            {ad.profile.city}
          </span>
        </div>

        {/* Contenu avec gestion améliorée */}
        <div className="mb-2">
          {/* Version mobile */}
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed sm:hidden break-words">
            {mobileContent}
          </p>

          {/* Version desktop */}
          <p className="hidden sm:block text-xs text-slate-600 dark:text-slate-400 leading-relaxed break-words">
            {desktopContent}
          </p>
        </div>

        {/* Badges d'intentions */}
        {ad.intentions.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {ad.intentions.slice(0, 2).map((intention) => (
              <span
                key={intention}
                className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-300 whitespace-nowrap"
              >
                {intention}
              </span>
            ))}
            {ad.intentions.length > 2 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400">
                +{ad.intentions.length - 2}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdCard;