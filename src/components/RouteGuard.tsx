// vidsnap/src/components/RouteGuard.tsx


"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/context/AuthContext';
import { useSession } from 'next-auth/react';

interface RouteGuardProps {
  children: React.ReactNode;
  requiredOnboarding?: boolean;
}

const RouteGuard: React.FC<RouteGuardProps> = ({ 
  children, 
  requiredOnboarding = true 
}) => {
  const { data: session, status } = useSession();
  const { checkOnboardingStatus } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAccess = async () => {
      if (status === 'loading') return;

      // Si l'utilisateur n'est pas connecté, rediriger vers l'authentification
      if (!session) {
        router.push('/auth');
        return;
      }

      // Si l'onboarding est requis, vérifier le statut
      if (requiredOnboarding) {
        try {
          const hasCompletedOnboarding = await checkOnboardingStatus();
          
          if (!hasCompletedOnboarding) {
            router.push('/onboarding-completing');
            return;
          }
        } catch (error) {
          console.error('Error checking onboarding status:', error);
          // En cas d'erreur, on considère que l'onboarding n'est pas complété
          router.push('/onboarding-completing');
          return;
        }
      }

      setIsChecking(false);
    };

    checkAccess();
  }, [session, status, requiredOnboarding, router, checkOnboardingStatus]);

  if (isChecking || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-slate-400">Vérification de l'accès...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default RouteGuard;