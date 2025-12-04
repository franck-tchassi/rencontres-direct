// vidsnap/src/hooks/useUserData.ts

import { useAuth } from '@/context/context/AuthContext';
import { useEffect, useState } from 'react';
import { Profile } from '@/types/types';

export const useUserData = () => {
  const { user, onboardingData, updateUser } = useAuth();
  const [profileData, setProfileData] = useState<Profile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);

  // Fonction pour vérifier l'abonnement
  const checkSubscription = async () => {
    try {
      const response = await fetch('/api/user/subscription');
      if (response.ok) {
        const subscriptionData = await response.json();
        setHasActiveSubscription(subscriptionData.isActive || false);
        return subscriptionData.isActive;
      }
      return false;
    } catch (error) {
      console.error("Erreur vérification abonnement:", error);
      return false;
    }
  };

  // Fonction pour récupérer les données du profil depuis l'API
  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const userData = await response.json();
        
        // Vérifier l'abonnement en parallèle
        await checkSubscription();
        
        // Transformer les données en type Profile
        const profile: Profile = {
          id: userData.id || '1',
          name: userData.name || 'Utilisateur',
          email: userData.email || '', // ✅ Ajouter la propriété email requise
          image: userData.image || null, // ✅ Ajouter la propriété image requise
          age: userData.age || 25,
          gender: userData.gender || 'Non spécifié',
          orientation: userData.orientation || 'Non spécifié',
          bio: userData.bio || 'Aucune bio pour le moment.',
          photoUrl: userData.image || '/default-avatar.png',
          isVerified: userData.emailVerified !== null,
          country: userData.country || 'France',
          city: userData.city || 'Ville non spécifiée',
          phoneNumber: userData.phoneNumber || null,
          hasCompletedOnboarding: userData.hasCompletedOnboarding || false,
        };
        
        setProfileData(profile);
        return profile;
      }
    } catch (error) {
      console.error("Erreur récupération profil:", error);
    } finally {
      setIsLoading(false);
    }
    return null;
  };

  // Récupérer les données au chargement
  useEffect(() => {
    if (user) {
      fetchUserProfile();
    }
  }, [user]);

  return {
    user: profileData,
    isLoading,
    hasActiveSubscription,
    refetch: fetchUserProfile,
    checkSubscription
  };
};