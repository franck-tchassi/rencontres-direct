"use client";

import React from 'react';

interface Props { title: string; content: string }

const DescriptionSection: React.FC<Props> = ({ title, content }) => {
    return (
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white mb-3">{title}</h2>
            <div className="prose prose-slate dark:prose-invert max-w-none text-sm md:text-base">
                <p className="whitespace-pre-wrap">{content}</p>
            </div>
        </div>
    );
};

export default React.memo(DescriptionSection);
