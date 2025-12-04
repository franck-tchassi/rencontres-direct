// vidsnap/src/components/OnboardingGuard.tsx

// vidsnap/src/components/OnboardingGuard.tsx

"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useAuth } from '@/context/context/AuthContext';

interface OnboardingGuardProps {
  children: React.ReactNode;
}

const OnboardingGuard: React.FC<OnboardingGuardProps> = ({ children }) => {
  const { data: session, status } = useSession();
  const { checkOnboardingStatus } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkAccess = async () => {
      if (status === 'loading') return;

      // 1. Vérifier si l'utilisateur est connecté
      if (!session) {
        router.push('/auth');
        return;
      }

      // 2. Vérifier si l'utilisateur a DÉJÀ complété l'onboarding
      try {
        const hasCompletedOnboarding = await checkOnboardingStatus();
        
        if (hasCompletedOnboarding) {
          router.push('/annonces');
          return;
        }
      } catch (error) {
        console.error('Error checking onboarding status:', error);
      }

      setIsChecking(false);
    };

    checkAccess();
  }, [session, status, router, checkOnboardingStatus]);

  if (isChecking || status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto mb-4"></div>
          <p className="text-slate-400">Vérification de l'accès...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};

export default OnboardingGuard;