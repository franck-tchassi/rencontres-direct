// app/[locale]/(protected)/ProtectedLayoutClient.tsx


"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Session } from 'next-auth';
import { FireIcon, PencilSquareIcon, LogOutIcon } from '@/components/Icons';
import { useAuth } from '@/context/context/AuthContext';
import NotificationsPanel, { MessageNotification } from './annonces/components/NotificationsPanel';


interface ProtectedLayoutClientProps {
  children: React.ReactNode;
  session: Session;
}

interface SubscriptionData {
  isActive: boolean;
  plan: string | null;
}

export default function ProtectedLayoutClient({ 
  children, 
  session 
}: ProtectedLayoutClientProps) {
    const { signOut } = useAuth();
    const router = useRouter();
    const [hasActiveSubscription, setHasActiveSubscription] = useState<boolean>(false);

    // Vérifier l'abonnement de l'utilisateur
    useEffect(() => {
        const checkSubscription = async () => {
            try {
                const response = await fetch('/api/user/subscription');
                if (response.ok) {
                    const data: SubscriptionData = await response.json();
                    setHasActiveSubscription(data.isActive);
                }
            } catch (error) {
                console.error('Erreur vérification abonnement:', error);
                // Par défaut, on considère que l'utilisateur n'a pas d'abonnement
            }
        };

        checkSubscription();
    }, []);

    const handleCreateAdClick = () => {
        if (hasActiveSubscription) {
            // Rediriger vers la page de création d'annonce
            router.push('/annonces/create-ad');
        } else {
            // Rediriger vers la page d'abonnement
            router.push('/annonces/subscription');
        }
    };

    const handleNavigateToProfile = () => {
        router.push('/annonces/profil');
    };

    const handleHomeClick = () => {
        router.push('/annonces');
    };

    const handleSignOut = async () => {
        await signOut();
    };

    // Gestionnaire de clic sur notification
    const handleNotificationClick = (notification: MessageNotification) => {
        // Rediriger vers la page de chat avec les paramètres appropriés
        router.push(`/annonces/chat/${notification.roomId}`);
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-800 dark:text-gray-200 font-sans">
            {/* Header */}
            <header className="bg-white dark:bg-slate-900 shadow-md z-40 sticky top-0">
                <div className="container max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center py-3">
                        <div 
                            className="flex items-center space-x-2 cursor-pointer group"
                            onClick={handleHomeClick}
                        >
                            <FireIcon className="w-8 h-8 p-1 bg-red-500/10 group-hover:bg-red-500/20 rounded-lg text-red-500 group-hover:text-red-600 transition-colors" />
                            <h1 className="hidden md:block text-2xl font-bold tracking-tight text-gray-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-500 transition-colors">
                                rencontres-direct
                            </h1>
                        </div>

                        <div className="flex items-center space-x-2 md:space-x-4">
                            {/* Panel de notifications */}
                            <NotificationsPanel onNotificationClick={handleNotificationClick} />
                            
                            <button 
                                onClick={handleCreateAdClick} 
                                className="hidden sm:flex items-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2 rounded-lg transition transform hover:scale-105 active:scale-95 cursor-pointer shadow-sm"
                            >
                                <PencilSquareIcon className="w-5 h-5" />
                                <span className="hidden lg:block">Poster une annonce</span>
                            </button>
                            
                            <button 
                                onClick={handleNavigateToProfile} 
                                className="rounded-full text-gray-500 dark:text-gray-400 hover:ring-2 hover:ring-red-500 ring-offset-2 dark:ring-offset-slate-900 transition-shadow cursor-pointer"
                            >
                                <img 
                                    src={session.user?.image || "/default-avatar.png"} 
                                    alt="Profil" 
                                    className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700" 
                                />
                            </button>

                            <button 
                                onClick={handleSignOut}
                                className="hidden sm:flex items-center space-x-2 px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600 dark:hover:text-red-400 hover:border-red-200 dark:hover:border-red-800 transition-all shadow-sm cursor-pointer"
                                title="Déconnexion"
                            >
                                <LogOutIcon className="w-4 h-4" />
                                <span className="hidden lg:block">Déconnexion</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Post Ad Bar */}
                <div className="sm:hidden px-4 pb-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                    <button 
                        onClick={handleCreateAdClick} 
                        className="w-full flex items-center justify-center space-x-2 bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all shadow-sm active:scale-95"
                    >
                        <PencilSquareIcon className="w-5 h-5" />
                        <span>Poster une annonce</span>
                    </button>
                </div>
            </header>

            {/* Contenu principal */}
            <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {children}
            </main>
        </div>
    );
}