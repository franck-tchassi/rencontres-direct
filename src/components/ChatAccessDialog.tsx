"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock, Zap } from 'lucide-react';

interface ChatAccessDialogProps {
    isOpen: boolean;
    onOpenChange: (open: boolean) => void;
    error?: string;
}

const ChatAccessDialog: React.FC<ChatAccessDialogProps> = ({ isOpen, onOpenChange, error }) => {
    const router = useRouter();

    const isSubscriptionError = !error || error.toLowerCase().includes('illimit');

    return (
        <Dialog open={isOpen} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader className="text-center">
                    <div className="flex justify-center mb-4">
                        <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-full">
                            <Lock className="w-6 h-6 text-red-600 dark:text-red-400" />
                        </div>
                    </div>
                    <DialogTitle className="text-2xl font-bold text-slate-900 dark:text-white">
                        Accès tchat réservé
                    </DialogTitle>
                    <div className="text-base mt-3 text-slate-600 dark:text-slate-300 leading-relaxed space-y-2">
                        {isSubscriptionError   && (
                            <>
                                <div className="font-semibold">Vous n'avez pas accès à ce tchat en direct.</div>
                                <div>
                                    Le tchat en temps réel est une fonctionnalité exclusive réservée aux abonnés du plan <span className="font-bold text-red-600 dark:text-red-400">Illimité</span>.
                                </div>
                                
                            </>
                        
                        )}
                    </div>
                </DialogHeader>

                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 mt-4">
                    <div className="flex gap-3">
                        <Zap className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                        <div className="text-sm text-slate-700 dark:text-slate-200">
                            <p className="font-semibold mb-1">Débloquez le tchat en direct</p>
                            <p>Bénéficiez de conversations en temps réel, messages illimités et bien d'autres avantages.</p>
                        </div>
                    </div>
                </div>

                <DialogFooter className="gap-3 pt-4">
                    <Button
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        className="flex-1"
                    >
                        Fermer
                    </Button>
                    <Button
                        onClick={() => {
                            onOpenChange(false);
                            router.push('/annonces/subscription');
                        }}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                    >
                        <Zap className="w-4 h-4 mr-2" />
                        Passer au plan Illimité
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ChatAccessDialog;
