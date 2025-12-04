// vidsnap/src/context/context/AuthContext.tsx


"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'sonner';
import { signIn as nextAuthSignIn, signOut as nextAuthSignOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';

interface AuthContextType {
  user: any;
  isLoading: boolean;
  signIn: (provider: 'credentials' | 'google', data?: any) => Promise<any>;
  signUp: (data: { name: string; email: string; password: string }) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: (data: any) => Promise<void>;
  updateUser: (userData: any) => void;
  onboardingData: any;
  checkOnboardingStatus: () => Promise<boolean>;
  checkSubscription: () => Promise<boolean>;
  sendResetCode: (email: string) => Promise<{ success: boolean; message: string }>;
  verifyResetCode: (email: string, code: string) => Promise<{ success: boolean; message: string }>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<{ success: boolean; message: string }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [onboardingData, setOnboardingData] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  const fetchUserProfile = async () => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        return userData;
      }
    } catch (error) {
      console.error("Error fetching user profile:", error);
    }
    return null;
  };

  // Fonction pour gérer la redirection après authentification
  const handlePostAuthRedirect = async () => {
    try {
      // Vérifier le statut d'onboarding
      const hasCompletedOnboarding = await checkOnboardingStatus();
      
      if (hasCompletedOnboarding) {
        // Si l'onboarding est complété, rediriger vers les annonces
        router.push('/annonces');
      } else {
        // Sinon, rediriger vers l'onboarding
        router.push('/onboarding-completing');
      }
    } catch (error) {
      console.error("Error in post-auth redirect:", error);
      // En cas d'erreur, rediriger vers l'onboarding par défaut
      router.push('/onboarding-completing');
    }
  };

  // Mettre à jour l'utilisateur quand la session change
  useEffect(() => {
    if (session?.user) {
      fetchUserProfile();
    }
  }, [session]);

  // Redirection automatique si l'utilisateur est déjà connecté et sur la page d'auth
  useEffect(() => {
    const handleAuthRedirect = async () => {
      // Si l'utilisateur est connecté et que nous sommes sur la page d'auth
      if (session?.user && typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        
        // Si on est sur la page d'authentification, rediriger
        if (currentPath.includes('/auth')) {
          await handlePostAuthRedirect();
        }
      }
    };

    if (status === 'authenticated') {
      handleAuthRedirect();
    }
  }, [session, status]);

  // Fonction pour mettre à jour l'utilisateur
  const updateUser = (userData: any) => {
    setUser((prev: any) => ({ ...prev, ...userData }));
    
    // Optionnel: Mettre à jour aussi la session NextAuth
    if (session) {
      update({
        ...session,
        user: {
          ...session.user,
          ...userData
        }
      });
    }
  };

  const checkSubscription = async () => {
    try {
      const response = await fetch('/api/user/subscription');
      if (response.ok) {
        const data = await response.json();
        return data.isActive;
      }
      return false;
    } catch (error) {
      console.error("Error checking subscription:", error);
      return false;
    }
  };

  const signUp = async (data: { name: string; email: string; password: string }) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Registration failed');
      }

      // Connecter automatiquement après l'inscription
      const result = await nextAuthSignIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error(result.error);
      }

      toast.success('Compte créé avec succès !');
      
      // Gérer la redirection après inscription réussie
      await handlePostAuthRedirect();

    } catch (error: any) {
      console.error("SIGN_UP_ERROR", error);
      toast.error(error.message || 'Une erreur est survenue lors de l\'inscription');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (provider: 'credentials' | 'google', data?: any) => {
    setIsLoading(true);
    try {
      const result = await nextAuthSignIn(provider, {
        ...data,
        redirect: false,
      });

      if (result?.error) {
        toast.error('Identifiants incorrects');
        return { error: result.error };
      }

      toast.success('Connexion réussie !');
      
      // Gérer la redirection après connexion réussie
      await handlePostAuthRedirect();
      
      return { success: true };

    } catch (error) {
      console.error("SIGN_IN_ERROR", error);
      toast.error('Une erreur est survenue');
      return { error: 'Une erreur est survenue' };
    } finally {
      setIsLoading(false);
    }
  };

  const completeOnboarding = async (onboardingData: any) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/user/onboarding', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(onboardingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update profile');
      }

      const updatedUser = await response.json();
      
      // Sauvegarder les données d'onboarding et mettre à jour l'utilisateur
      setOnboardingData(onboardingData);
      updateUser(updatedUser);
      
      toast.success('Profil complété avec succès !');
      router.push('/annonces');

    } catch (error: any) {
      console.error("ONBOARDING_ERROR", error);
      
      // Message d'erreur spécifique pour le numéro de téléphone
      if (error.message.includes('numéro de téléphone')) {
        toast.error(error.message);
      } else {
        toast.error(error.message || 'Erreur lors de la mise à jour du profil');
      }
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      await nextAuthSignOut({ 
        callbackUrl: '/', // Rediriger vers la page d'accueil après déconnexion
        redirect: true
      });
      toast.info('Déconnexion réussie');
    } catch (error) {
      console.error("SIGN_OUT_ERROR", error);
      toast.error('Erreur lors de la déconnexion');
    } finally {
      setIsLoading(false);
    }
  };

  const checkOnboardingStatus = async (): Promise<boolean> => {
    try {
      const response = await fetch('/api/user/profile');
      if (response.ok) {
        const userData = await response.json();
        return userData.hasCompletedOnboarding || false;
      }
      return false;
    } catch (error) {
      console.error("Error checking onboarding status:", error);
      return false;
    }
  };

  const sendResetCode = async (email: string): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de l\'envoi du code');
      }

      return { success: true, message: data.message };
    } catch (error: any) {
      console.error('Send reset code error:', error);
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const verifyResetCode = async (email: string, code: string): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Code invalide');
      }

      return { success: true, message: data.message };
    } catch (error: any) {
      console.error('Verify code error:', error);
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string, code: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code, newPassword }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Erreur lors de la réinitialisation');
      }

      toast.success('Mot de passe réinitialisé avec succès !');
      return { success: true, message: data.message };
    } catch (error: any) {
      console.error('Reset password error:', error);
      toast.error(error.message || 'Erreur lors de la réinitialisation');
      return { success: false, message: error.message };
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    isLoading: isLoading || status === 'loading',
    signIn,
    signUp,
    signOut,
    completeOnboarding,
    updateUser,
    onboardingData,
    checkOnboardingStatus, 
    checkSubscription,
    sendResetCode,
    verifyResetCode,
    resetPassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};