//vidsnap/src/app/[locale]/(protedid)/annonces/components/AdDetailView.tsx

// vidsnap/src/app/[locale]/(protected)/annonces/components/AdDetailView.tsx

"use client";

import React, { useState } from 'react';
import UpgradeModal from '@/components/UpgradeModal';
import Image from 'next/image';
import type { Ad } from '@/types/types';
import { User, Tag, Mail, MessageCircle } from 'lucide-react';
import { ArrowUturnLeftIcon, ShieldCheckIcon, UserCircleIcon } from '@/components/Icons';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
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

interface AdDetailViewProps {
    ad: Ad;
    onBack: () => void;
}

const AdDetailView: React.FC<AdDetailViewProps> = ({ ad, onBack }) => {
    const allImages = Array.from(new Set([
        ad.profile.photoUrl,
        ...(ad.imageUrls || [])
    ])).filter((url): url is string =>
        typeof url === 'string' && url.length > 0
    );

    const [mainImage, setMainImage] = useState<string>(
        allImages.length > 0 ? allImages[0] : ''
    );

    const [contactEmail, setContactEmail] = useState('');
    const [contactMessage, setContactMessage] = useState('');
    const [isSending, setIsSending] = useState(false);
    const [sendStatus, setSendStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [isStartingConversation, setIsStartingConversation] = useState(false);

    const router = useRouter();
    const { data: session } = useSession();
    const [subscriptionPlan, setSubscriptionPlan] = useState<string | null>(null);
    const [isSubscriptionLoading, setIsSubscriptionLoading] = useState(true);
    const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
    const [upgradeModalTitle, setUpgradeModalTitle] = useState<string>('');
    const [upgradeModalMessage, setUpgradeModalMessage] = useState<string>('');
    const [messageAccessDialogOpen, setMessageAccessDialogOpen] = useState(false);

    React.useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await fetch('/api/user/subscription');
                if (!res.ok) throw new Error('Failed to fetch subscription');
                const data = await res.json();
                if (mounted) {
                    setSubscriptionPlan(data.plan || null);
                }
            } catch (e) {
                console.warn('Unable to fetch subscription', e);
            } finally {
                if (mounted) setIsSubscriptionLoading(false);
            }
        })();

        return () => { mounted = false; };
    }, []);

    // Fonction pour vérifier si l'utilisateur peut envoyer un message
    const checkMessageAccess = (): boolean => {
    console.log('🔍 checkMessageAccess appelée:', {
        subscriptionPlan,
        isSubscriptionLoading
    });

    if (!session) {
        router.push('/login');
        return false;
    }

    // Si abonnement non chargé, on ne bloque pas pour l'instant
    if (isSubscriptionLoading) {
        console.log('⏳ Abonnement en cours de chargement');
        return true; // On laisse passer, l'API bloquera si nécessaire
    }

    const plan = (subscriptionPlan || '').toLowerCase();
    const hasValidPlan = plan.includes('essent') || plan.includes('illim');

    console.log('📊 Résultat vérification:', { plan, hasValidPlan });

    if (!hasValidPlan) {
        console.log('🚫 Pas d\'abonnement valide - ouverture dialog');
        setMessageAccessDialogOpen(true);
        return false;
    }

    return true;
};

const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('📨 Début envoi message');

    if (!contactEmail || !contactMessage) {
        alert("Veuillez remplir votre e-mail et votre message.");
        return;
    }

    // On ne vérifie plus l'abonnement côté client, on laisse l'API gérer
    setIsSending(true);
    setSendStatus('idle');

    try {
        const response = await fetch('/api/contact', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                adId: ad.id,
                recipientName: ad.profile.name,
                subject: ad.title,
                message: contactMessage,
                senderEmail: contactEmail,
                senderName: 'Utilisateur Rencontre Directe'
            }),
        });

        console.log('📨 Response status:', response.status);

        // Si 403, ouvrir le dialog
        if (response.status === 403) {
            console.log('🔒 API a refusé - ouverture dialog');
            setMessageAccessDialogOpen(true);
            return;
        }

        if (!response.ok) {
            throw new Error('Erreur lors de l\'envoi');
        }

        // SUCCÈS
        setSendStatus('success');
        setContactEmail('');
        setContactMessage('');

    } catch (error: any) {
        console.error('❌ Erreur envoi message:', error);
        setSendStatus('error');
    } finally {
        setIsSending(false);
    }
};


    // Composant Dialog pour l'accès aux messages
   const MessageAccessDialog = () => (
    <Dialog open={messageAccessDialogOpen} onOpenChange={setMessageAccessDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle className="text-center text-xl">
                    Abonnement requis
                </DialogTitle>
                <DialogDescription className="text-center">
                    Vous devez être abonné pour envoyer des messages.
                </DialogDescription>
            </DialogHeader>
            
            <div className="text-center py-4">
                <p>Les plans <strong>Essentiel</strong> et <strong>Illimité</strong> permettent d'envoyer des messages.</p>
            </div>
            
            <DialogFooter className="flex gap-2">
                <Button
                    variant="outline"
                    onClick={() => setMessageAccessDialogOpen(false)}
                    className="flex-1"
                >
                    Fermer
                </Button>
                <Button
                    onClick={() => {
                        setMessageAccessDialogOpen(false);
                        router.push('/annonces/subscription');
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700"
                >
                    Voir les offres
                </Button>
            </DialogFooter>
        </DialogContent>
    </Dialog>
);
    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Navigation */}
            <div className="flex items-center justify-between mb-6">
                <button
                    onClick={onBack}
                    className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:border-red-500 hover:text-red-600 transition-colors"
                >
                    <ArrowUturnLeftIcon className="w-4 h-4" />
                    <span>Retour</span>
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* LEFT COLUMN: Profile & Contact */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Profile Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="relative">
                                <Image
                                    src={ad.profile.photoUrl || '/default-avatar.png'}
                                    alt={ad.profile.name || 'Profil'}
                                    className="w-12 h-12 rounded-full object-cover border-2 border-slate-100 dark:border-slate-700"
                                    width={48}
                                    height={48}
                                />
                                <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white dark:border-slate-800 rounded-full"></div>
                            </div>
                            <div className="min-w-0 flex-1">
                                <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                                    {ad.profile.name}, {ad.profile.age}
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {ad.profile.city}, {ad.profile.country}
                                </p>
                            </div>
                        </div>

                        {ad.profile.bio && (
                            <div className="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3 mb-3">
                                <p className="text-xs text-slate-600 dark:text-slate-300 italic text-center line-clamp-2">
                                    "{ad.profile.bio}"
                                </p>
                            </div>
                        )}

                        <div className="flex items-center justify-between text-xs border-t border-slate-100 dark:border-slate-700 pt-3">
                            {ad.profile.isVerified && (
                                <div className="flex items-center space-x-1 text-emerald-600 dark:text-emerald-400">
                                    <ShieldCheckIcon className="w-3 h-3" />
                                    <span className="text-xs font-medium">Vérifié</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Contact Buttons */}
                    <div className="space-y-3">
                        {/* TCHAT Button */}
                        <button
                            onClick={async () => {
                                try {
                                    if (!session) {
                                        router.push('/login');
                                        return;
                                    }

                                    // Si abonnement non chargé, bloquer
                                    if (isSubscriptionLoading) {
                                        setUpgradeModalTitle('Vérification de l\'abonnement');
                                        setUpgradeModalMessage('La vérification de votre abonnement est en cours. Réessayez dans quelques instants.');
                                        setUpgradeModalOpen(true);
                                        return;
                                    }

                                    const plan = (subscriptionPlan || '').toLowerCase();
                                    const isIllimite = plan.includes('illim');

                                    if (!isIllimite) {
                                        // Ouvrir une modale professionnelle invitant à l'upgrade
                                        setUpgradeModalTitle('Tchat en direct réservé au plan Illimité');
                                        setUpgradeModalMessage(
                                            'Le tchat en direct (conversation en temps réel) est réservé aux abonnés du plan Illimité.\n\nLe plan Essentiel vous permet d\'utiliser la messagerie basique et de publier des annonces (jusqu\'à 5 par mois), mais pour discuter en temps réel, vous devez passer au plan Illimité.'
                                        );
                                        setUpgradeModalOpen(true);
                                        return;
                                    }

                                    setIsStartingConversation(true);
                                    const res = await fetch('/api/chat/rooms', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ adId: String(ad.id) })
                                    });

                                    if (!res.ok) {
                                        const err = await res.json().catch(() => ({}));
                                        throw new Error(err?.error || 'Failed to create chat');
                                    }

                                    const data = await res.json();
                                    router.push(`/annonces/chat/${data.roomId}`);

                                } catch (error: any) {
                                    console.error('Chat error:', error);
                                    setUpgradeModalTitle('Erreur lors de l\'ouverture du chat');
                                    setUpgradeModalMessage(error?.message || "Une erreur est survenue lors de l'ouverture du chat. Veuillez réessayer plus tard ou contacter le support.");
                                    setUpgradeModalOpen(true);
                                } finally {
                                    setIsStartingConversation(false);
                                }
                            }}
                            disabled={isStartingConversation || (session?.user?.id === ad.profile.id)}
                            className="w-full py-3 px-4 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-semibold transition-colors flex items-center justify-center gap-2"
                        >
                            <MessageCircle className="w-4 h-4" />
                            {isStartingConversation ? 'Ouverture...' : 'Contacter sur le TCHAT'}
                        </button>

                        {/* Upgrade / error modal */}
                        {upgradeModalOpen && (
                            <>
                                <React.Suspense fallback={null}>
                                    <UpgradeModal
                                        isOpen={upgradeModalOpen}
                                        title={upgradeModalTitle}
                                        message={upgradeModalMessage}
                                        primaryLabel="Voir les offres"
                                        onPrimary={() => { setUpgradeModalOpen(false); router.push('/annonces/subscription'); }}
                                        onClose={() => setUpgradeModalOpen(false)}
                                    />
                                </React.Suspense>
                            </>
                        )}

                        {/* Email Button */}
                        <button
                            onClick={() => {
                                // Vérifier l'accès avant de scroll
                                if (checkMessageAccess()) {
                                    document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
                                }
                            }}
                            className="w-full py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold transition-colors flex items-center justify-center gap-2"
                        >
                            <Mail className="w-4 h-4" />
                            Envoyer un message
                        </button>
                    </div>
                </div>

                {/* RIGHT COLUMN: Content & Images */}
                <div className="lg:col-span-2 space-y-6">

                    <div className=" max-w-xs dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        {/* Main Image */}
                        <div className=" bg-white dark:bg-slate-900 flex justify-center p-4">
                            {mainImage ? (
                                <div className="w-48 h-52 flex items-center justify-center">
                                    <Image
                                        src={mainImage}
                                        alt={ad.title}
                                        className="w-full h-full object-cover rounded-lg"
                                        width={192}
                                        height={208}
                                        priority
                                    />
                                </div>
                            ) : (
                                <div className="w-48 h-52 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-lg">
                                    <UserCircleIcon className="w-16 h-16 mb-3 opacity-50" />
                                    <span className="text-sm font-medium">Aucune image</span>
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {allImages.length > 1 && (
                            <div className="flex gap-2 p-3 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 justify-center">
                                {allImages.map((url, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setMainImage(url)}
                                        className={`shrink-0 w-12 h-12 rounded border-2 transition-all ${mainImage === url
                                            ? 'border-red-500 ring-2 ring-red-500/20'
                                            : 'border-slate-200 dark:border-slate-600 hover:border-red-300 dark:hover:border-red-600'
                                            }`}
                                    >
                                        <Image
                                            src={url}
                                            alt={`Vue ${index + 1}`}
                                            className="w-full h-full object-cover rounded"
                                            width={48}
                                            height={48}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Content Section */}
                    <div className="space-y-4">
                        {/* Title & Badges */}
                        <div>
                            <div className="flex flex-wrap gap-2 mb-3">
                                {ad.intentions.map(intention => (
                                    <span
                                        key={intention}
                                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-900/30"
                                    >
                                        {intention}
                                    </span>
                                ))}
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight">
                                {ad.title}
                            </h1>
                        </div>

                        {/* Description */}
                        <div className="bg-white dark:bg-slate-800 rounded-xl p-4 shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-3">
                                Description de l'annonce
                            </h3>
                            <div className="prose prose-sm max-w-none">
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap">
                                    {ad.content}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div id="contact-form" className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4 flex items-center">
                            <Mail className="w-5 h-5 mr-2 text-red-500" />
                            Envoyer un message
                        </h3>

                        {sendStatus === 'success' ? (
                            <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
                                <div className="w-8 h-8 bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-2">
                                    <ShieldCheckIcon className="w-4 h-4" />
                                </div>
                                <h4 className="text-green-800 dark:text-green-200 font-bold text-sm mb-1">Message envoyé !</h4>
                                <p className="text-xs text-green-700 dark:text-green-300">
                                    {ad.profile.name} a reçu votre message.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleContactSubmit} className="space-y-4">
                                {sendStatus === 'error' && (
                                    <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-sm text-red-600 dark:text-red-400">
                                        Une erreur est survenue. Veuillez réessayer.
                                    </div>
                                )}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                            Destinataire
                                        </label>
                                        <div className="flex items-center px-3 py-2 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 text-sm cursor-not-allowed">
                                            <User className="w-4 h-4 mr-2 text-slate-400" />
                                            <span className="truncate">{ad.profile.name}</span>
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                            Objet
                                        </label>
                                        <div className="flex items-center px-3 py-2 bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 text-sm cursor-not-allowed">
                                            <Tag className="w-4 h-4 mr-2 text-slate-400" />
                                            <span className="truncate">{ad.title}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="email" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                        Votre Email
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={contactEmail}
                                        onChange={(e) => setContactEmail(e.target.value)}
                                        required
                                        disabled={isSending}
                                        className="w-full px-3 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 text-sm"
                                        placeholder="votre@email.com"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label htmlFor="message" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                        Votre Message
                                    </label>
                                    <textarea
                                        id="message"
                                        rows={4}
                                        value={contactMessage}
                                        onChange={(e) => setContactMessage(e.target.value)}
                                        required
                                        disabled={isSending}
                                        className="w-full px-3 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 resize-none text-sm"
                                        placeholder={`Bonjour ${ad.profile.name}, je suis intéressé(e) par votre annonce...`}
                                    />
                                </div>

                               <button
    onClick={() => {
        console.log('📧 Bouton "Envoyer message" cliqué');
        document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' });
    }}
    className="w-full py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold transition-colors flex items-center justify-center gap-2"
>
    <Mail className="w-4 h-4" />
    Envoyer un message
</button>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            {/* Dialog pour l'accès aux messages */}
            <MessageAccessDialog />
        </div>
    );
};

export default AdDetailView;