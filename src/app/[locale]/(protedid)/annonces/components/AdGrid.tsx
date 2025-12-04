// vidsnap/src/app/[locale]/(protedid)/annonces/components/AdGrid.tsx
// vidsnap/src/app/[locale]/(protected)/annonces/components/AdGrid.tsx
import React from 'react';
import type { Ad } from '@/types/types';
import AdCard from './AdCard';

interface AdGridProps {
  ads: Ad[];
  onAdClick?: (ad: Ad) => void;
  // optional category slug coming from the category listing page
  categorySlug?: string;
}

const AdGrid: React.FC<AdGridProps> = ({ ads, onAdClick, categorySlug }) => {
  if (ads.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Aucune annonce trouvée
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:gap-4">
      {ads.map((ad) => (
        <AdCard
          key={ad.id}
          ad={ad}
          // forward optional click handler
          onClick={onAdClick ? () => onAdClick(ad) : undefined}
          // forward category so the AdCard can build /annonces/[category]/[adId]
          category={categorySlug}
        />
      ))}
    </div>
  );
};

export default AdGrid;