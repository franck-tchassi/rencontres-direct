"use client";

import React from 'react';
import Image from 'next/image';
import { ShieldCheckIcon } from '@/components/Icons';
import type { Profile } from '@/types/types';

interface Props { profile: Profile }

const ProfileCard: React.FC<Props> = ({ profile }) => {
    return (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-slate-100 dark:border-slate-700">
                    <Image src={profile.photoUrl || '/default-avatar.png'} alt={profile.name || 'Profil'} fill className="object-cover" />
                </div>
                <div className="flex-1">
                    <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{profile.name || 'Anonyme'}</h3>
                        {profile.isVerified && (
                            <span className="text-emerald-500" title="Vérifié"><ShieldCheckIcon className="w-4 h-4" /></span>
                        )}
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{profile.age ? `${profile.age} ans` : ''} {profile.city ? `· ${profile.city}` : ''}</p>
                </div>
            </div>

            {profile.bio && (
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg leading-relaxed">{profile.bio}</p>
            )}
        </div>
    );
};

export default React.memo(ProfileCard);
