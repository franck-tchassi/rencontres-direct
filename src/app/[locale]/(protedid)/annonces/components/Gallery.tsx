"use client";

import React, { useState, useMemo } from 'react';
import Image from 'next/image';

interface GalleryProps {
    images: string[];
    alt?: string;
}

const Gallery: React.FC<GalleryProps> = ({ images, alt = 'Image' }) => {
    const uniq = useMemo(() => Array.from(new Set(images)).filter(Boolean), [images]);
    const [main, setMain] = useState<string>(uniq[0] || '');

    return (
        <div className="space-y-4">
            <div className="relative w-full rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900 shadow-md">
                {main ? (
                    <div className="relative aspect-video w-full h-full">
                        <Image
                            src={main}
                            alt={alt}
                            fill
                            sizes="(max-width: 1024px) 100vw, 800px"
                            className="object-cover transition-transform duration-500 hover:scale-105"
                        />
                    </div>
                ) : (
                    <div className="h-56 flex items-center justify-center text-slate-400">
                        Pas d'image
                    </div>
                )}
            </div>

            {uniq.length > 1 && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                    {uniq.map((u) => (
                        <button
                            key={u}
                            onClick={() => setMain(u)}
                            aria-label={`Voir image`}
                            className={`flex-shrink-0 w-20 h-14 rounded-md overflow-hidden border-2 transition-shadow ${u === main ? 'ring-2 ring-red-500/40 shadow-lg' : 'shadow-sm hover:shadow-md'}`}>
                            <Image src={u} alt={alt} width={160} height={112} className="object-cover w-full h-full" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};

export default React.memo(Gallery);
