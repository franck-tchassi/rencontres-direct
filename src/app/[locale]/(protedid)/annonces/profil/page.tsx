// vidsnap/src/app/[locale]/(protedid)/annonces/profil/page.tsx
"use client";

import React, { useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import ProfilePage from '../components/ProfilePage';
import { useAuth } from '@/context/context/AuthContext';
import { useUserData } from '@/hooks/useUserData';
import { Ad } from '@/types/types';
import { useQuery, useQueryClient } from '@tanstack/react-query';

// Fonction pour récupérer les annonces de l'utilisateur
const fetchUserAds = async (): Promise<Ad[]> => {
  const response = await fetch('/api/ads/my-ads');
  if (!response.ok) throw new Error('Erreur lors du chargement des annonces');
  const data = await response.json();
  return data.ads || [];
};

// Fonction pour supprimer une annonce
const deleteAd = async (adId: string): Promise<boolean> => {
  try {
    const response = await fetch(`/api/ads/${adId}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      throw new Error('Erreur lors de la suppression');
    }

    return true;
  } catch (error) {
    console.error('❌ Erreur suppression annonce:', error);
    throw error;
  }
};

export default function ProfilPage() {
  const { data: session, status } = useSession();
  const { updateUser } = useAuth();
  const router = useRouter();

  const { user: completeUserData, isLoading: userDataLoading, refetch } = useUserData();

  // Utiliser React Query pour charger les annonces utilisateur — évite l'état intermédiaire "0 annonces"
  const { data: userAds = [], isLoading: isAdsLoading } = useQuery<Ad[]>({
    queryKey: ['user-ads'],
    queryFn: fetchUserAds,
    enabled: !!session?.user,
    staleTime: 5 * 60 * 1000,
    placeholderData: [],
  });

  // Redirection si non authentifié
  useEffect(() => {
    if (status === 'loading') return;
    if (!session) {
      router.push('/');
    }
  }, [session, status, router]);

  const handleUpdateProfile = async (updatedProfile: any) => {
    try {
      updateUser(updatedProfile);
      // Rafraîchir les données depuis l'API
      await refetch();
    } catch (error) {
      console.error('Erreur mise à jour profil:', error);
    }
  };

  const handleBackToAnnonces = () => {
    router.push('/annonces');
  };

  const queryClient = useQueryClient();

  const handleDeleteAd = async (adId: number) => {
    try {
      console.log('Supprimer annonce:', adId);

      const success = await deleteAd(adId.toString());

      if (success) {
        // Invalider le cache pour recharger les annonces
        await queryClient.invalidateQueries({ queryKey: ['user-ads'] });
        console.log('✅ Annonce supprimée avec succès');
      }
    } catch (error: any) {
      console.error('❌ Erreur suppression annonce:', error);
      alert(`Erreur lors de la suppression: ${error.message}`);
    }
  };

  // Construction d'un profil temporaire "safe" basé sur la session pour un affichage immédiat
  // Cela évite l'écran de chargement blanc ou le spinner
  const displayUser = completeUserData || (session?.user ? {
    id: session.user.id, // Assurez-vous que l'ID est accessible ou gérez le typage
    name: session.user.name || 'Utilisateur',
    email: session.user.email || '',
    photoUrl: session.user.image || '',
    // Valeurs par défaut pour éviter les erreurs de rendu pendant le chargement
    age: 0,
    bio: '',
    city: '',
    country: 'France',
    isVerified: false,
    // Si votre type Profile demande d'autres champs obligatoires, ajoutez des valeurs par défaut ici
  } : null);

  // Si on charge la session initiale, on ne rend rien (le layout gère généralement ça) ou un squelette minimal
  if (status === 'loading') {
    return null;
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-gray-800 dark:text-gray-200 font-sans">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* On passe displayUser même s'il est incomplet, le composant ProfilePage doit gérer l'affichage */}
        {displayUser && (
          <ProfilePage
            user={displayUser as any} // Cast as any temporaire si les types exacts diffèrent légèrement pendant le chargement
            userAds={userAds}
            isAdsLoading={isAdsLoading}
            onUpdateProfile={handleUpdateProfile}
            onBackToCategories={handleBackToAnnonces}
            onDeleteAd={handleDeleteAd}
          />
        )}
      </div>
    </div>
  );
}