"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ChatAccessDialog from '@/components/ChatAccessDialog';

interface Props {
    adId: string;
    authorId?: string;
    disabled?: boolean;
}

const ContactButtons: React.FC<Props> = ({ adId, authorId, disabled }) => {
    const router = useRouter();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogError, setDialogError] = useState<string>('');

    const startChat = async () => {
        if (disabled) return;
        try {
            const res = await fetch('/api/chat/rooms', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adId }) });
            if (!res.ok) throw new Error('Impossible de démarrer le chat');
            const { roomId } = await res.json();
            router.push(`/annonces/chat/${roomId}`);
        } catch (err: any) {
            console.error('Unable to open conversation', err);
            setDialogError(err?.message || 'Une erreur est survenue lors de l\'ouverture de la conversation.');
            setDialogOpen(true);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <button onClick={startChat} disabled={disabled} className="w-full py-3 rounded-lg bg-red-500 hover:bg-red-600 text-white font-semibold shadow-lg disabled:opacity-50 transition">
                👉 Contacte ce profil sur le TCHAT
            </button>
            <button onClick={() => router.push('/annonces')} className="w-full py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm text-slate-700 dark:text-slate-200">Retour aux annonces</button>
            <ChatAccessDialog
                isOpen={dialogOpen}
                onOpenChange={setDialogOpen}
                error={dialogError}
            />
        </div>
    );
};

export default React.memo(ContactButtons);
