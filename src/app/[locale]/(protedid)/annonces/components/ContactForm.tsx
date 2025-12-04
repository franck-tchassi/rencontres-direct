"use client";

import React, { useState } from 'react';

interface Props { adId: string; recipientName?: string }

const ContactForm: React.FC<Props> = ({ adId, recipientName }) => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !message) return setStatus('error');
        setStatus('loading');
        try {
            const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ adId, recipientName, senderEmail: email, message }) });
            if (!res.ok) throw new Error('Failed');
            setStatus('success');
            setEmail(''); setMessage('');
            setTimeout(() => setStatus('idle'), 4000);
        } catch (err) {
            setStatus('error');
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            {status === 'success' && (
                <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 text-green-700">Message envoyé</div>
            )}

            <label className="text-xs font-semibold">Votre email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 rounded-lg border bg-slate-50 dark:bg-slate-800" placeholder="vous@exemple.com" required />

            <label className="text-xs font-semibold">Message</label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="w-full px-3 py-2 rounded-lg border bg-slate-50 dark:bg-slate-800" placeholder={`Bonjour ${recipientName || ''}, ...`} required />

            <div className="flex items-center gap-2">
                <button type="submit" disabled={status === 'loading'} className="py-2 px-4 rounded-lg bg-slate-900 text-white hover:bg-red-600 disabled:opacity-50 transition">
                    {status === 'loading' ? 'Envoi...' : 'Envoyer le message'}
                </button>
                {status === 'error' && <span className="text-sm text-red-600">Erreur lors de l'envoi</span>}
            </div>
        </form>
    );
};

export default React.memo(ContactForm);
