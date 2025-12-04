// vidsnap/src/app/[locale]/(protected)/annonces/billing-details/page.tsx


"use client";

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
  loadStripe, 
  StripeElementsOptions, 
  Appearance 
} from '@stripe/stripe-js';
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements
} from '@stripe/react-stripe-js';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeftIcon, ShieldCheckIcon, CheckIcon, FireIcon } from '@/components/Icons';
import { useAuth } from '@/context/context/AuthContext';

// Initialiser Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_sample');

// Configuration de l'apparence Stripe
const appearance: Appearance = {
  theme: 'stripe',
  variables: {
    colorPrimary: '#ef4444',
    colorBackground: '#ffffff',
    colorText: '#1e293b',
    colorDanger: '#dc2626',
    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
    spacingUnit: '4px',
    borderRadius: '8px',
    fontSizeBase: '16px'
  },
  rules: {
    '.Input': {
      border: '1px solid #cbd5e1',
      padding: '12px',
      backgroundColor: '#f8fafc',
    },
    '.Input:focus': {
      border: '1px solid #ef4444',
      boxShadow: '0 0 0 1px #ef4444',
    },
    '.Label': {
      fontWeight: '600',
      fontSize: '14px',
      marginBottom: '4px'
    }
  }
};

const appearanceDark: Appearance = {
  theme: 'night',
  variables: {
    colorPrimary: '#ef4444',
    colorBackground: '#0f172a',
    colorText: '#f8fafc',
    colorDanger: '#ef4444',
  }
};

const planFeatures: { [key: string]: string[] } = {
  'Essentiel': [
    "Jusqu'à 5 annonces par mois",
    'Voir tous les profils',
    'Messagerie Basique',
  ],
  'Illimité': [
    'Annonces Illimitées',
    'Voir tous les profils',
    'Messagerie Complète',
    'Voir qui a liké votre profil',
    'Filtres de recherche avancés',
  ]
};

// Fonction pour créer l'abonnement
const createSubscription = async (planName: string, price: number) => {
  const response = await fetch('/api/create-subscription', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ planName, price }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Erreur lors de la création de l\'abonnement');
  }

  return response.json();
};

// Fonction pour vérifier le code promo
const verifyPromoCode = async (promoCode: string) => {
  const response = await fetch('/api/verify-promo', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ promoCode }),
  });

  if (!response.ok) {
    throw new Error('Erreur lors de la vérification du code promo');
  }

  return response.json();
};

// Composant de formulaire de paiement
const CheckoutForm: React.FC<{
  clientSecret: string;
  planName: string;
  planPrice: number;
  discountedPrice?: number;
  setupIntentId?: string;
  priceId?: string;
  promoCode?: string;
}> = ({ clientSecret, planName, planPrice, discountedPrice, setupIntentId, priceId, promoCode }) => {
  const stripe = useStripe();
  const elements = useElements();
  const router = useRouter();
  const { user } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [canSubmit, setCanSubmit] = useState(false);

  const userEmail = (user as any)?.email || '';
  const userName = user?.name || '';
  
  const finalPrice = discountedPrice !== undefined ? discountedPrice : planPrice;

  useEffect(() => {
    const element = elements?.getElement(PaymentElement) as any;
    
    if (element) {
      const handleChange = (event: any) => {
        setCanSubmit(event.complete);
        if (event.error) {
          setErrorMessage(event.error.message);
        } else {
          setErrorMessage('');
        }
      };

      if (element.on) element.on('change', handleChange);
      
      return () => {
        if (element.off) element.off('change', handleChange);
      };
    }
  }, [elements]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!stripe || !elements || !canSubmit) {
      setErrorMessage('Veuillez compléter le formulaire de paiement');
      return;
    }

    setIsProcessing(true);
    setErrorMessage('');

    try {
      console.log('🔄 Début du processus de paiement...');

      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message);
      }

      console.log('✅ Formulaire soumis avec succès');

      const { error: confirmError, setupIntent } = await stripe.confirmSetup({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
          payment_method_data: {
            billing_details: {
              email: userEmail,
              name: userName,
            }
          }
        },
        redirect: 'if_required'
      });

      if (confirmError) {
        throw new Error(confirmError.message);
      }

      console.log('✅ Setup confirmé, statut:', setupIntent?.status);

      if (setupIntent?.status !== 'succeeded') {
        throw new Error(`Statut du setup non valide: ${setupIntent?.status}`);
      }

      if (!setupIntentId || !priceId) {
        throw new Error('Informations manquantes pour créer l\'abonnement');
      }

      console.log('🔄 Création de l\'abonnement...');
      const response = await fetch('/api/confirm-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          setupIntentId, 
          priceId,
          planName: planName,
          promoCode: promoCode
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur serveur');
      }

      const subscriptionData = await response.json();
      console.log('📊 Réponse abonnement:', subscriptionData);

      if (subscriptionData.status === 'active') {
        console.log('🎉 Abonnement activé avec succès!');
        router.push('/annonces?create=true&subscription=success');
      } else {
        throw new Error(`Abonnement créé mais statut: ${subscriptionData.status}`);
      }

    } catch (error: any) {
      console.error('❌ Erreur paiement:', error);
      setErrorMessage(error.message || 'Une erreur inattendue est survenue');
      setIsProcessing(false);
    }
  };

  const features = planFeatures[planName] || [];

  return (
    <div className="max-w-6xl mx-auto p-4">
      {/* Header */}
      <div className="mb-8">
        <button 
          onClick={() => router.push('/annonces/subscription')}
          className="inline-flex cursor-pointer items-center space-x-2 text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-red-600 transition-colors mb-6 group"
        >
          <div className="p-1.5 bg-white dark:bg-slate-800 rounded-full shadow-sm group-hover:shadow-md transition-all">
            <ArrowLeftIcon className="w-4 h-4" />
          </div>
          <span>Retour aux offres</span>
        </button>
        
        <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
          Finaliser votre abonnement
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Colonne gauche: Résumé de l'abonnement */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center space-x-2 mb-6">
            <div className="h-8 w-8  rounded-lg flex items-center justify-center">
              <FireIcon className="h-6 w-6 text-red-600 group-hover:text-red-500 transition-colors" />
            </div>
            <span className="font-bold text-slate-800 dark:text-white tracking-tight">SexeIntense</span>
          </div>

          <div className="mb-8">
            <p className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">
              Abonnement sélectionné
            </p>
            <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{planName}</h3>
            
            <div className="flex flex-col mt-2">
                {discountedPrice !== undefined ? (
                    <>
                        <div className="flex items-center gap-2">
                            <span className="text-lg font-bold text-slate-400 line-through decoration-red-500 decoration-2">
                                {planPrice.toFixed(2).replace('.', ',')}€
                            </span>
                            <div className="flex items-baseline">
                                <span className="text-4xl font-bold text-red-600">{finalPrice.toFixed(2).replace('.', ',')}€</span>
                                <span className="text-slate-500 dark:text-slate-400 ml-2">/ mois</span>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex items-baseline">
                        <span className="text-4xl font-bold text-red-600">{planPrice.toFixed(2).replace('.', ',')}€</span>
                        <span className="text-slate-500 dark:text-slate-400 ml-2">/ mois</span>
                    </div>
                )}
            </div>

            {promoCode && (
               <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800">
                 <CheckIcon className="w-3 h-3 mr-1.5" />
                 Code {promoCode} appliqué : {discountedPrice && planPrice > 0 ? `-${Math.round((1 - discountedPrice/planPrice)*100)}%` : 'Réduction active'}
               </div>
            )}
          </div>
          
          <div className="space-y-4 mb-8">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Inclus dans votre plan :
            </p>
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-3">
                <div className="mt-0.5 bg-green-100 dark:bg-green-900/30 rounded-full p-0.5">
                  <CheckIcon className="w-3.5 h-3.5 text-green-600 dark:text-green-400" />
                </div>
                <span className="text-sm text-slate-600 dark:text-slate-300">{feature}</span>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-slate-200 dark:border-slate-700">
            <div className="flex justify-between items-center text-sm mb-2">
              <span className="text-slate-500 dark:text-slate-400">Renouvellement</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">Mensuel</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 dark:text-slate-400">Annulation</span>
              <span className="font-medium text-slate-700 dark:text-slate-300">À tout moment</span>
            </div>
          </div>
        </div>

        {/* Colonne droite: Formulaire de paiement */}
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 border border-slate-200 dark:border-slate-700">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              Paiement sécurisé
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Entrez vos coordonnées bancaires pour activer l'accès.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <PaymentElement 
              options={{
                layout: {
                  type: 'tabs',
                  defaultCollapsed: false
                },
                fields: {
                  billingDetails: {
                    email: 'never',
                    name: 'never',
                    address: 'auto'
                  }
                }
              }}
            />
            
            <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Facturation pour : <strong>{userName}</strong>
              </p>
            </div>
            
            {errorMessage && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <p className="text-red-700 dark:text-red-300 text-sm">{errorMessage}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={!stripe || isProcessing || !canSubmit}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg shadow-red-500/30 disabled:shadow-none disabled:cursor-not-allowed"
            >
              {isProcessing ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Traitement en cours...</span>
                </div>
              ) : (
                `Payer ${finalPrice.toFixed(2).replace('.', ',')}€`
              )}
            </button>

            {!canSubmit && (
              <p className="text-sm text-slate-500 text-center">
                Complétez le formulaire de paiement pour continuer
              </p>
            )}

            <div className="flex items-center justify-center space-x-2 text-xs text-slate-400">
              <ShieldCheckIcon className="w-4 h-4" />
              <span>Paiement sécurisé via <strong>Stripe</strong></span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default function BillingDetailsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const planName = searchParams.get('plan');
  const planPrice = searchParams.get('price');
  const promoCode = searchParams.get('promo') || undefined;

  // Query pour créer l'abonnement
  const { 
    data: subscriptionData, 
    isLoading: isSubscriptionLoading, 
    error: subscriptionError 
  } = useQuery({
    queryKey: ['create-subscription', planName, planPrice],
    queryFn: () => {
      if (!planName || !planPrice) {
        throw new Error('Plan manquant');
      }
      return createSubscription(planName, parseFloat(planPrice));
    },
    enabled: !!planName && !!planPrice,
    retry: 1,
  });

  // Query pour vérifier le code promo
  const { 
    data: promoData, 
    isLoading: isPromoLoading 
  } = useQuery({
    queryKey: ['verify-promo', promoCode],
    queryFn: () => {
      if (!promoCode) return null;
      return verifyPromoCode(promoCode);
    },
    enabled: !!promoCode,
    retry: 1,
  });

  // Calcul du prix après réduction
  const basePrice = planPrice ? parseFloat(planPrice) : 0;
  const discountedPrice = promoData?.valid 
    ? promoData.percentOff 
      ? basePrice * (1 - promoData.percentOff / 100)
      : promoData.amountOff 
        ? Math.max(0, basePrice - (promoData.amountOff / 100))
        : basePrice
    : undefined;

  // Redirection si plan manquant
  useEffect(() => {
    if (!planName || !planPrice) {
      router.push('/annonces/subscription');
    }
  }, [planName, planPrice, router]);

  // Gestion des erreurs
  useEffect(() => {
    if (subscriptionError) {
      console.error('Erreur subscription:', subscriptionError);
      router.push('/annonces/subscription?error=payment_setup_failed');
    }
  }, [subscriptionError, router]);

  const plan = planName && planPrice ? {
    name: planName,
    price: basePrice
  } : null;

  // Options pour Stripe Elements
  const options: StripeElementsOptions = {
    clientSecret: subscriptionData?.clientSecret || '',
    appearance: typeof window !== 'undefined' && 
                window.matchMedia('(prefers-color-scheme: dark)').matches 
                ? appearanceDark 
                : appearance,
    loader: 'always'
  };

  if (!plan) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-4 text-slate-600 dark:text-slate-400">Chargement des informations du plan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8">
      { subscriptionData?.clientSecret && (
        <Elements stripe={stripePromise} options={options}>
          <CheckoutForm 
            clientSecret={subscriptionData.clientSecret}
            planName={plan.name}
            planPrice={plan.price}
            discountedPrice={discountedPrice}
            setupIntentId={subscriptionData.setupIntentId}
            priceId={subscriptionData.priceId}
            promoCode={promoCode}
          />
        </Elements>
      ) }   
    </div>
  );
}