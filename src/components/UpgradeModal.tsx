import React from 'react';
import { XMarkIcon } from './Icons';

interface UpgradeModalProps {
    isOpen: boolean;
    title?: string;
    message?: string;
    primaryLabel?: string;
    onPrimary?: () => void;
    secondaryLabel?: string;
    onClose: () => void;
}

const UpgradeModal: React.FC<UpgradeModalProps> = ({ isOpen, title = 'Information', message = '', primaryLabel = 'Voir les offres', onPrimary, secondaryLabel = 'Fermer', onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/60" onClick={onClose}>
            <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-5 border-b border-slate-200 dark:border-slate-800">
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                    <button onClick={onClose} className="text-slate-500 hover:text-slate-900 dark:hover:text-white">
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 text-sm text-slate-700 dark:text-slate-300">
                    <p className="whitespace-pre-line">{message}</p>
                </div>

                <div className="flex gap-3 p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40">
                    <div className="flex-1">
                        <button onClick={() => { onPrimary?.(); }} className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-2 rounded-lg">
                            {primaryLabel}
                        </button>
                    </div>
                    <div className="w-32">
                        <button onClick={onClose} className="w-full bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 py-2 rounded-lg">
                            {secondaryLabel}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UpgradeModal;
