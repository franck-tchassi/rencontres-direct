// vidsnap/src/hooks/useSubscription.ts

// vidsnap/src/hooks/useSubscription.ts
import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';

export const useSubscription = () => {
    const [subscriptionCache, setSubscriptionCache] = useState<{isActive?: boolean; timestamp?: number}>({});
    const router = useRouter();
    
    const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

    const checkSubscription = useCallback(async (forceRefresh = false): Promise<boolean> => {
        // Vérifier le cache
        const now = Date.now();
        if (!forceRefresh && 
            subscriptionCache.isActive !== undefined && 
            subscriptionCache.timestamp && 
            (now - subscriptionCache.timestamp) < CACHE_DURATION) {
            return subscriptionCache.isActive;
        }

        try {
            const response = await fetch('/api/user/subscription');
            if (response.ok) {
                const data = await response.json();
                setSubscriptionCache({
                    isActive: data.isActive,
                    timestamp: now
                });
                return data.isActive;
            }
            return false;
        } catch (error) {
            console.error('Erreur vérification abonnement:', error);
            return false;
        }
    }, [subscriptionCache]);

    const redirectToSubscription = useCallback(() => {
        router.push('/annonces/subscription');
    }, [router]);

    const invalidateCache = useCallback(() => {
        setSubscriptionCache({});
    }, []);

    return {
        checkSubscription,
        redirectToSubscription,
        invalidateCache
    };
};