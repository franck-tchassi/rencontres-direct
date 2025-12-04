
//vidsnap/src/app/[locale]/(protedid)/annonces/AdDetailView.tsx

"use client";

import React, { useState } from 'react';
import ChatAccessDialog from '@/components/ChatAccessDialog';
import Image from 'next/image';
import type { Ad } from '@/types/types';
import { User, Tag, Mail, MessageCircle, Crown, AlertCircle, Zap } from 'lucide-react';
import { ArrowUturnLeftIcon, ShieldCheckIcon, UserCircleIcon } from '@/components/Icons';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Gender, Orientation, Country } from '@/types/types';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface AdDetailViewProps {
    ad?: Ad;
    adId?: string;
    onBack: () => void;
}

interface SubscriptionStatus {
    hasActiveSubscription: boolean;
    isTrialAvailable: boolean;
    planType?: 'basic' | 'premium' | 'vip';
}

const AdDetailView: React.FC<AdDetailViewProps> = ({ ad: initialAd, adId, onBack }) => {
    const { data: session } = useSession();
    const router = useRouter();
    const queryClient = useQueryClient();

    // Fetch ad via React Query if adId is provided
    const { data: fetchedAd, isError, error } = useQuery<Ad>({
        queryKey: ['ad', adId],
        queryFn: async () => {
            if (!adId) return initialAd as Ad;
            const res = await fetch(`/api/ads/${adId}`);
            if (!res.ok) throw new Error('Failed to fetch ad');
            const data = await res.json();

            return {
                id: data.id,
                title: data.title,
                content: data.content,
                intentions: data.intentions,
                imageUrls: data.imageUrls,
                createdAt: data.createdAt,
                profile: {
                    id: data.author.id,
                    name: data.author.name || 'Anonyme',
                    email: data.author.email || '',
                    image: data.author.image || null,
                    photoUrl: data.author.image || '/default-avatar.png',
                    age: data.author.age || 25,
                    gender: data.author.gender || Gender.Other,
                    orientation: data.author.orientation || Orientation.Straight,
                    bio: data.author.bio || '',
                    isVerified: !!data.author.emailVerified,
                    country: data.author.country || Country.France,
                    city: data.author.city || '',
                    distance: 0,
                    latitude: 0,
                    longitude: 0,
                }
            } as Ad;
        },
        enabled: !!adId || !!initialAd,
        staleTime: 5 * 60 * 1000,
        retry: 1,
    });

    // Fetch subscription status (seulement pour les messages email)
    const { data: subscriptionStatus } = useQuery<SubscriptionStatus>({
        queryKey: ['subscription-status'],
        queryFn: async () => {
            if (!session) return { hasActiveSubscription: false, isTrialAvailable: false };
            
            const res = await fetch('/api/subscription/status');
            if (!res.ok) return { hasActiveSubscription: false, isTrialAvailable: false };
            
            return res.json();
        },
        enabled: !!session,
    });

    // Use fetched ad if available, otherwise fall back to initialAd
    const ad = fetchedAd || initialAd;

    const allImages = Array.from(new Set([
        ad?.profile?.photoUrl,
        ...(ad?.imageUrls || [])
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
    const [chatAccessDialogOpen, setChatAccessDialogOpen] = useState(false);
    const [chatAccessError, setChatAccessError] = useState<string>('');
    
    // États dédiés pour la modal d'envoi de message
    const [messageSubscriptionDialogOpen, setMessageSubscriptionDialogOpen] = useState(false);
    const [contactErrorDialogOpen, setContactErrorDialogOpen] = useState(false);
    const [contactError, setContactError] = useState<string>('');

    if (!ad) {
        return (
            <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center px-4">
                <div className="text-center max-w-md mx-auto">
                    <ShieldCheckIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Annonce non trouvée</h2>
                    <p className="text-slate-600 dark:text-slate-400 mb-6">
                        {error instanceof Error ? error.message : 'Cette annonce n\'existe pas.'}
                    </p>
                    <button
                        onClick={onBack}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                    >
                        <ArrowUturnLeftIcon className="w-4 h-4" />
                        Retour aux annonces
                    </button>
                </div>
            </div>
        );
    }

    const handleContactSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!contactEmail || !contactMessage) {
            setContactError("Veuillez remplir votre e-mail et votre message.");
            setContactErrorDialogOpen(true);
            return;
        }

        // ✅ LAISSER L'API FAIRE LA VÉRIFICATION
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

            if (!response.ok) {
                const errorData = await response.json();
                
                // ✅ Si l'erreur concerne l'abonnement, afficher la modal
                if (errorData.error === 'Abonnement requis') {
                    setMessageSubscriptionDialogOpen(true);
                    return;
                }
                
                throw new Error(errorData.error || 'Erreur lors de l\'envoi');
            }

            setSendStatus('success');
            setContactEmail('');
            setContactMessage('');

            setTimeout(() => setSendStatus('idle'), 5000);

        } catch (error: any) {
            console.error('Erreur envoi message:', error);
            setContactError(error?.message || 'Une erreur est survenue. Veuillez réessayer.');
            setContactErrorDialogOpen(true);
        } finally {
            setIsSending(false);
        }
    };

    const handleChatAccess = async () => {
        try {
            if (!session) {
                router.push('/login');
                return;
            }

            if (isOwnAd) {
                setChatAccessError('Vous ne pouvez pas contacter votre propre annonce');
                setChatAccessDialogOpen(true);
                return;
            }

            // ✅ PAS DE VÉRIFICATION D'ABONNEMENT POUR LE CHAT (comme ancien code)
            setIsStartingConversation(true);

            // Créer la room
            const res = await fetch('/api/chat/rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ adId: String(ad.id) })
            });

            if (!res.ok) {
                const errorData = await res.json();
                throw new Error(errorData.error || 'Failed to create chat');
            }

            const data = await res.json();
            const roomId = data.roomId;

            // Pré-charger les données du chat AVANT navigation
            queryClient.prefetchQuery({
                queryKey: ['chat-room', roomId],
                queryFn: async () => {
                    const response = await fetch(`/api/chat/rooms/${roomId}`);
                    if (!response.ok) throw new Error('Failed to load room');
                    return response.json();
                },
                staleTime: 5 * 60 * 1000,
            });

            // Naviguer vers le chat
            router.push(`/annonces/chat/${roomId}`);

        } catch (error: any) {
            console.error('Chat error:', error);
            setChatAccessError(error?.message || 'Une erreur est survenue');
            setChatAccessDialogOpen(true);
        } finally {
            setIsStartingConversation(false);
        }
    };

    const isOwnAd = session?.user?.id === ad.profile.id;

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 min-h-screen bg-slate-50 dark:bg-slate-950 p-4">
            {/* Header avec bouton retour */}
            
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                        {/* TCHAT Button - PAS de restriction d'abonnement */}
                        <button
                            onClick={handleChatAccess}
                            disabled={isStartingConversation || isOwnAd}
                            className="w-full cursor-pointer py-3 px-4 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-slate-400 text-white font-semibold transition-colors flex items-center justify-center gap-2"
                        >
                            <MessageCircle className="w-4 h-4" />
                            {isStartingConversation ? 'Ouverture...' : 'Contacter sur le TCHAT'}
                            {isOwnAd && ' (Votre annonce)'}
                        </button>

                        <ChatAccessDialog
                            isOpen={chatAccessDialogOpen}
                            onOpenChange={setChatAccessDialogOpen}
                            error={chatAccessError}
                        />

                        {/* Email Button */}
                        <button
                            onClick={() => document.getElementById('contact-form')?.scrollIntoView({ behavior: 'smooth' })}
                            className="w-full py-3 px-4 rounded-lg bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white font-semibold transition-colors flex items-center justify-center gap-2"
                        >
                            <Mail className="w-4 h-4" />
                            Envoyer un message
                        </button>

                        {/* Info abonnement - SEULEMENT pour les messages email */}
                        {!subscriptionStatus?.hasActiveSubscription && !isOwnAd && (
                            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3 text-center">
                                <div className="flex items-center justify-center gap-2 mb-1">
                                    <Crown className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                                    <span className="text-xs font-semibold text-amber-800 dark:text-amber-200">
                                        Abonnement requis
                                    </span>
                                </div>
                                <p className="text-xs text-amber-700 dark:text-amber-300">
                                    Un abonnement est nécessaire pour envoyer des messages email
                                </p>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Content & Images */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Image Gallery */}
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        {/* Main Image */}
                        <div className="bg-white dark:bg-slate-900 flex justify-center p-6">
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
                                <div className="w-full max-w-md h-80 flex flex-col items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 rounded-lg">
                                    <UserCircleIcon className="w-16 h-16 mb-3 opacity-50" />
                                    <span className="text-sm font-medium">Aucune image</span>
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {allImages.length > 1 && (
                            <div className="flex gap-2 p-4 bg-white dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 justify-center overflow-x-auto">
                                {allImages.map((url, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setMainImage(url)}
                                        className={`shrink-0 w-12 h-12 rounded border-2 transition-all ${
                                            mainImage === url
                                                ? 'border-red-500 ring-2 ring-red-500/20'
                                                : 'border-slate-200 dark:border-slate-600 hover:border-red-300 dark:hover:border-red-600'
                                        }`}
                                    >
                                        <Image
                                            src={url}
                                            alt={`Vue ${index + 1}`}
                                            className="w-full h-full object-cover rounded"
                                            width={64}
                                            height={64}
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Content Section */}
                    <div className="space-y-4">
                        {/* Title & Badges */}
                        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                            <div className="flex flex-wrap gap-2 mb-4">
                                {ad.intentions.map(intention => (
                                    <span
                                        key={intention}
                                        className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400 border border-red-100 dark:border-red-900/30"
                                    >
                                        {intention}
                                    </span>
                                ))}
                            </div>
                            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white leading-tight mb-2">
                                {ad.title}
                            </h1>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                                Présentation
                            </p>
                        </div>

                        {/* Description */}
                        <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-4">
                                Description de l'annonce
                            </h3>
                            <div className="prose prose-sm max-w-none">
                                <div className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-wrap break-words">
                                    {ad.content}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Contact Form */}
                    <div id="contact-form" className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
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
                                        className="w-full px-3 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 resize-none text-sm break-words whitespace-pre-wrap"
                                        placeholder={`Bonjour ${ad.profile.name}, je suis intéressé(e) par votre annonce...`}
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSending}
                                    className="w-full py-3 cursor-pointer px-6 rounded-lg bg-slate-700 hover:bg-slate-800 dark:bg-slate-600 dark:hover:bg-slate-700 text-white font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isSending ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                                            <span>Envoi en cours...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Mail className="w-4 h-4" />
                                            <span>Envoyer le message à {ad.profile.name}</span>
                                        </>
                                    )}
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal DÉDIÉE pour l'abonnement requis pour l'envoi de message */}
            <Dialog open={messageSubscriptionDialogOpen} onOpenChange={setMessageSubscriptionDialogOpen}>
                <DialogContent className="sm:max-w-[500px]">
                    <DialogHeader className="text-center">
                        <div className="flex justify-center mb-4">
                            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
                                <Mail className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                        <DialogTitle className="text-2xl font-bold text-slate-900 dark:text-white text-center">
                            Envoyer des messages
                        </DialogTitle>
                        <DialogDescription className="text-base mt-3 text-slate-600 dark:text-slate-300 text-center space-y-3">
                            <p className="font-semibold">Communiquez directement avec les membres</p>
                            <p>
                                L'envoi de messages vous permet de contacter directement les personnes qui vous intéressent et d'échanger en toute confidentialité.
                            </p>
                            <p>
                                Choisissez le plan qui correspond à vos besoins pour commencer à dialoguer.
                            </p>
                        </DialogDescription>
                    </DialogHeader>

                    <DialogFooter className="gap-3 pt-4 flex-col">
                        <Button
                            onClick={() => {
                                setMessageSubscriptionDialogOpen(false);
                                router.push('/annonces/subscription');
                            }}
                            className="w-full cursor-pointer bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
                        >
                            <Zap className="w-4 h-4 mr-2" />
                            Passer au plan Essentiel/Illimité
                        </Button>
                        
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            
        </div>
    );
};

export default AdDetailView;





