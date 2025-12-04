// hooks/useAuthQueries.ts
import { useQuery } from '@tanstack/react-query';

// Hook pour vérifier l'onboarding
export const useOnboardingStatus = () => {
  return useQuery({
    queryKey: ['onboarding-status'],
    queryFn: async (): Promise<boolean> => {
      const response = await fetch('/api/user/check-onboarding');
      if (!response.ok) throw new Error('Failed to fetch onboarding status');
      const data = await response.json();
      return data.hasCompletedOnboarding;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
};

// Hook pour le statut de subscription
export const useSubscriptionStatus = () => {
  return useQuery({
    queryKey: ['subscription-status'],
    queryFn: async (): Promise<boolean> => {
      const response = await fetch('/api/user/subscription');
      if (!response.ok) throw new Error('Failed to fetch subscription status');
      const data = await response.json();
      return data.isActive;
    },
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
};

// Hook pour le profil utilisateur
export const useUserProfile = () => {
  return useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const response = await fetch('/api/user/profile');
      if (!response.ok) throw new Error('Failed to fetch user profile');
      return response.json();
    },
  });
};