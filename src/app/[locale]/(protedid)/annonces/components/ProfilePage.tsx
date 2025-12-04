// vidsnap/src/app/[locale]/(protedid)/annonces/components/ProfilePage.tsx


import React, { useState, useEffect } from 'react';
import type { Ad, Profile } from '@/types/types';
import { PencilSquareIcon, ArrowUturnLeftIcon, ShieldCheckIcon, CreditCardIcon, UserCircleIcon, XMarkIcon, EyeIcon, FireIcon, ChartBarIcon } from '@/components/Icons';
import ProfileEditModal from './ProfileEditModal';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

interface ProfilePageProps {
    user: Profile;
    userAds: Ad[];
    isAdsLoading?: boolean;
    onUpdateProfile: (updatedProfile: Profile) => void;
    onBackToCategories: () => void;
    onDeleteAd: (adId: number) => void;
    onCreateAd?: () => void;
}

interface SubscriptionData {
    isActive: boolean;
    plan: string | null;
    status?: string;
    currentPeriodEnd?: string;
    cancelAtPeriodEnd?: boolean;
}

const ProfilePage: React.FC<ProfilePageProps> = ({ user, userAds, isAdsLoading, onUpdateProfile, onBackToCategories, onDeleteAd, onCreateAd }) => {
    const router = useRouter();
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [adToDelete, setAdToDelete] = useState<Ad | null>(null);
    const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
    const [isLoadingSubscription, setIsLoadingSubscription] = useState(true);

    // Récupérer les informations d'abonnement
    useEffect(() => {
        const fetchSubscription = async () => {
            try {
                const response = await fetch('/api/user/subscription');
                if (response.ok) {
                    const data = await response.json();
                    setSubscription(data);
                }
            } catch (error) {
                console.error('Erreur lors de la récupération de l\'abonnement:', error);
            } finally {
                setIsLoadingSubscription(false);
            }
        };

        fetchSubscription();
    }, []);

    const handleSaveProfile = (updatedProfile: Profile) => {
        onUpdateProfile(updatedProfile);
        setEditModalOpen(false);
    };

    const handleDeleteClick = (ad: Ad) => {
        setAdToDelete(ad);
    };

    const handleConfirmDelete = () => {
        if (adToDelete) {
            onDeleteAd(adToDelete.id);
            setAdToDelete(null);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Fonction pour formater la date de fin d'abonnement
    const formatSubscriptionDate = (dateString?: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('fr-FR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Obtenir le statut d'abonnement avec style
    const getSubscriptionStatus = () => {
        if (isLoadingSubscription) {
            return { text: 'Chargement...', color: 'text-gray-500', bg: 'bg-gray-100', border: 'border-gray-200' };
        }

        if (!subscription?.isActive) {
            return { text: 'Inactif', color: 'text-slate-500', bg: 'bg-slate-100', border: 'border-slate-200' };
        }

        if (subscription.cancelAtPeriodEnd) {
            return { text: 'Expire bientôt', color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-200' };
        }

        return { text: 'Actif', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' };
    };

    const getMemberSinceDate = () => {
        if (user.createdAt) {
            // @ts-ignore
            return new Date(user.createdAt || Date.now()).toLocaleDateString('fr-FR', {
                month: 'short',
                year: 'numeric'
            });
        }
        return new Date().toLocaleDateString('fr-FR', {
            month: 'short',
            year: 'numeric'
        });
    };

    const getProfileCompletion = () => {
        const requiredFields = [
            user.name,
            user.age,
            user.gender,
            user.orientation,
            user.bio,
            user.country,
            user.city,
            user.image && user.image !== '/default-avatar.png' // Utiliser image au lieu de photoUrl
        ];

        const completedFields = requiredFields.filter(Boolean).length;
        const totalFields = requiredFields.length;

        return Math.round((completedFields / totalFields) * 100);
    };

    const profileCompletion = getProfileCompletion();
    const memberSince = getMemberSinceDate();
    const subStatus = getSubscriptionStatus();

    // Truncate ad.content but preserve line breaks (whitespace-pre-wrap)
    const truncateContent = (text: string | undefined, max = 200) => {
        if (!text) return '';
        const trimmed = text.trim();
        return trimmed.length > max ? trimmed.slice(0, max).trimEnd() + ' [...]' : trimmed;
    };

    // Prepare a one-line preview by collapsing whitespace (used for mobile preview to avoid layout break)
    const sanitizePreview = (text: string | undefined) => {
        if (!text) return '';
        return text.replace(/\s+/g, ' ').trim();
    };

    return (
        <div className="max-w-5xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 pb-12">
            <ProfileEditModal
                isOpen={isEditModalOpen}
                onClose={() => setEditModalOpen(false)}
                user={user}
                onSave={handleSaveProfile}
            />

            <ConfirmDeleteModal
                isOpen={!!adToDelete}
                onClose={() => setAdToDelete(null)}
                onConfirm={handleConfirmDelete}
                adTitle={adToDelete?.title || ''}
            />

            {/* Navigation Header */}
            <div className="flex items-center pt-4">
                <button onClick={onBackToCategories} className="group cursor-pointer flex items-center space-x-2 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-red-500 transition-colors">
                    <div className="p-1.5 rounded-full bg-white dark:bg-slate-800 shadow-sm group-hover:shadow-md transition-all">
                        <ArrowUturnLeftIcon className="w-4 h-4" />
                    </div>
                    <span>Retour aux annonces</span>
                </button>
            </div>

            {/* Profile Header Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden relative">
                {/* Banner Background (Optional visual flair) */}
                <div className="h-24 bg-gradient-to-r from-slate-100 to-slate-200 dark:from-slate-800 dark:to-slate-900 w-full absolute top-0 left-0 z-0"></div>

                <div className="relative z-10 px-6 pb-6 pt-12 flex flex-col md:flex-row items-center md:items-end gap-6">
                    <div className="relative -mt-6 md:mt-0">
                        <div className="w-32 h-32 rounded-full p-1 bg-white dark:bg-slate-800 shadow-lg">
                            {user.photoUrl || user.image ? (
                                <Image
                                    src={user.photoUrl || user.image || '/default-avatar.png'}
                                    alt={user.name || 'Utilisateur'}
                                    width={128}
                                    height={128}
                                    className="w-full h-full rounded-full object-cover"
                                    priority
                                    onError={(e) => {
                                        // Fallback en cas d'erreur de chargement
                                        e.currentTarget.src = '/default-avatar.png';
                                    }}
                                />
                            ) : (
                                <div className="w-full h-full rounded-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-slate-700 dark:to-slate-600 flex items-center justify-center">
                                    <UserCircleIcon className="w-16 h-16 text-slate-400 dark:text-slate-500" />
                                </div>
                            )}
                        </div>
                        {user.isVerified && (
                            <div className="absolute bottom-1 right-1 bg-sky-500 text-white rounded-full p-1.5 border-4 border-white dark:border-slate-800 shadow-sm" title="Profil Vérifié">
                                <ShieldCheckIcon className="w-5 h-5" />
                            </div>
                        )}
                    </div>

                    <div className="flex-grow text-center md:text-left mb-2 md:mb-0">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">{user.name}, {user.age}</h1>
                        <p className="text-slate-500 dark:text-slate-400 flex items-center justify-center md:justify-start gap-2 mt-1">
                            <span>{user.city}, {user.country}</span>
                            <span className="w-1 h-1 bg-slate-400 rounded-full"></span>
                            <span>Membre depuis {memberSince}</span>
                        </p>
                        {user.bio && (
                            <p className="text-slate-600 dark:text-slate-300 mt-3 max-w-2xl text-sm leading-relaxed bg-slate-50 dark:bg-slate-700/30 p-3 rounded-lg inline-block md:block">
                                "{user.bio}"
                            </p>
                        )}
                    </div>

                    <div className="flex-shrink-0 w-full md:w-auto">
                        <button
                            onClick={() => setEditModalOpen(true)}
                            className="w-full cursor-pointer md:w-auto flex items-center justify-center space-x-2 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-white font-semibold px-5 py-2.5 rounded-xl transition shadow-sm"
                        >
                            <PencilSquareIcon className="w-5 h-5" />
                            <span>Modifier</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Grid Layout for Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Left Column: Stats & Subscription */}
                <div className="space-y-6 lg:col-span-1 order-2 lg:order-1">

                    {/* Subscription Card */}
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-700 flex justify-between items-center">
                            <h2 className="font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                <CreditCardIcon className="w-5 h-5 text-red-500" />
                                Abonnement
                            </h2>
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${subStatus.bg} ${subStatus.color} ${subStatus.border}`}>
                                {subStatus.text}
                            </span>
                        </div>

                        <div className="p-6">
                            {isLoadingSubscription ? (
                                <div className="animate-pulse space-y-3">
                                    <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-3/4 mb-4"></div>
                                    <div className="h-4 bg-slate-100 dark:bg-slate-700/50 rounded w-full"></div>
                                </div>
                            ) : (
                                <>
                                    <div className="mb-6">
                                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-1">Plan actuel</p>
                                        <div className="flex items-baseline gap-2">
                                            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                                                {subscription?.isActive ? (subscription.plan || 'Illimité') : 'Gratuit'}
                                            </h3>
                                            {subscription?.isActive && <span className="text-sm font-medium text-red-500">Premium</span>}
                                        </div>

                                        {subscription?.currentPeriodEnd && subscription.isActive && (
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 flex items-center gap-1">
                                                <span className={`w-2 h-2 rounded-full ${subscription.cancelAtPeriodEnd ? 'bg-amber-500' : 'bg-green-500'}`}></span>
                                                {subscription.cancelAtPeriodEnd ? 'Fin le ' : 'Renouvellement le '}
                                                {formatSubscriptionDate(subscription.currentPeriodEnd)}
                                            </p>
                                        )}
                                    </div>

                                    <Link href={"/annonces/subscription"}>
                                        <button className={`w-full flex cursor-pointer items-center justify-center space-x-2 font-bold px-4 py-3 rounded-xl transition shadow-sm ${subscription?.isActive
                                            ? 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-600'
                                            : 'bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white shadow-red-500/20'
                                            }`}>
                                            {subscription?.isActive ? 'Gérer mon plan' : 'Passer Premium'}
                                        </button>
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>


                </div>

                {/* Right Column: Ads List */}
                <div className="lg:col-span-2 order-1 lg:order-2">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 h-full">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400">
                                    <FireIcon className="w-6 h-6" />
                                </div>
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">Mes Annonces</h2>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">Gérez vos publications visibles</p>
                                </div>
                            </div>
                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-3 py-1.5 rounded-full">
                                {isAdsLoading ? 'Chargement...' : `${userAds.length} active${userAds.length > 1 ? 's' : ''}`}
                            </span>
                        </div>

                        <div className="p-4 sm:p-6">
                            {userAds.length > 0 ? (
                                <div className="grid gap-4">
                                    {userAds.map(ad => (
                                        <div key={ad.id} className="group p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-red-300 dark:hover:border-red-900 transition-all hover:shadow-md overflow-x-hidden">
                                            <div className="flex flex-col sm:flex-row justify-between gap-4">
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <h3 className="font-bold text-lg text-slate-900 dark:text-white truncate">
                                                            {ad.title}
                                                        </h3>
                                                        <span className="flex-shrink-0 px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-[10px] font-bold uppercase rounded">
                                                            En ligne
                                                        </span>
                                                    </div>
                                                    <p className="text-slate-600 dark:text-slate-300 text-sm mb-3">
                                                        {/* Mobile: one-line cleaned preview to avoid layout break; Desktop: longer preview with preserved newlines */}
                                                        <span className="block sm:hidden whitespace-normal break-all">{sanitizePreview(truncateContent(ad.content, 100))}</span>
                                                        <span className="hidden sm:block whitespace-pre-wrap break-words">{truncateContent(ad.content, 300)}</span>
                                                    </p>
                                                    <div className="flex flex-wrap gap-2 items-center">
                                                        {ad.intentions.map(intention => (
                                                            <span
                                                                key={intention}
                                                                className="text-xs font-medium bg-slate-100 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300 px-2.5 py-1 rounded-md"
                                                            >
                                                                {intention}
                                                            </span>
                                                        ))}
                                                        <span className="text-xs text-slate-400 dark:text-slate-500 ml-auto sm:ml-2">
                                                            {formatDate(ad.createdAt)}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex sm:flex-col gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100 dark:border-slate-700">
                                                    <button
                                                        className="flex-1 sm:flex-none cursor-pointer flex items-center justify-center p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/20 dark:hover:text-blue-400 transition-colors"
                                                        title="Voir"
                                                    >
                                                        <EyeIcon className="w-5 h-5" />
                                                        <span className="sm:hidden ml-2 text-sm font-medium">Voir</span>
                                                    </button>
                                                    <button
                                                        className="flex-1 sm:flex-none cursor-pointer flex items-center justify-center p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-900/20 dark:hover:text-amber-400 transition-colors"
                                                        title="Modifier"
                                                    >
                                                        <PencilSquareIcon className="w-5 h-5" />
                                                        <span className="sm:hidden ml-2 text-sm font-medium">Modifier</span>
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClick(ad)}
                                                        className="flex-1 sm:flex-none cursor-pointer flex items-center justify-center p-2 rounded-lg bg-slate-50 dark:bg-slate-700/50 text-slate-600 dark:text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20 dark:hover:text-red-400 transition-colors"
                                                        title="Supprimer"
                                                    >
                                                        <XMarkIcon className="w-5 h-5" />
                                                        <span className="sm:hidden ml-2 text-sm font-medium">Supprimer</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-16 px-4 bg-slate-50 dark:bg-slate-700/20 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
                                    <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <PencilSquareIcon className="w-8 h-8 text-slate-400" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Aucune annonce publiée</h3>
                                    <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm mx-auto mb-6">
                                        Vous n'avez pas encore créé d'annonce. Lancez-vous pour rencontrer des personnes partageant vos envies !
                                    </p>
                                    {/* Note: Le bouton de création est géré dans le parent via une prop ou un bouton global */}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;