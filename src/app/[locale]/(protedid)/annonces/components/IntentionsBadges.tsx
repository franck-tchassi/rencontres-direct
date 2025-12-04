"use client";

import React from 'react';

interface Props { intentions: string[] }

const IntentionsBadges: React.FC<Props> = ({ intentions }) => {
    return (
        <div className="flex flex-wrap gap-2">
            {intentions.map((it) => (
                <span key={it} className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wide bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-300 border border-red-100">
                    {it}
                </span>
            ))}
        </div>
    );
};

export default React.memo(IntentionsBadges);
