// vidsnap/src/app/[locale]/(protedid)/annonces/components/CheckoutModal.tsx



import React, { useState, useEffect } from 'react';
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
import { XMarkIcon, ShieldCheckIcon } from '@/components/Icons';
import { useAuth } from '@/context/context/AuthContext';


// Initialiser Stripe avec la clé publique (fallback pour démo si env manquant)
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || 'pk_test_sample');

interface Plan {
  name: string;
  price: number;
}

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: () => void;
  plan: Plan;
}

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

// Composant de formulaire de paiement interne
const CheckoutForm: React.FC<{
  clientSecret: string;
  plan: Plan;
  onSuccess: () => void;
  onClose: () => void;
  setupIntentId?: string;
  priceId?: string;
}> = ({ clientSecret, plan, onSuccess, onClose, setupIntentId, priceId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { user } = useAuth(); // Utilisation du hook d'auth local
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [canSubmit, setCanSubmit] = useState(false);

  // Accès sécurisé aux propriétés utilisateur
  const userEmail = (user as any)?.email || '';
  const userName = user?.name || '';

  useEffect(() => {
    // CORRECTION : Cast 'as any' pour éviter l'erreur TypeScript sur 'on' et 'off'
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

      // TypeScript ne bloquera plus ici grâce au 'as any'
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

      // 1. Soumettre le formulaire (validation côté Stripe)
      const { error: submitError } = await elements.submit();
      if (submitError) {
        throw new Error(submitError.message);
      }

      console.log('✅ Formulaire soumis avec succès');

      // 2. Confirmer le SetupIntent (pour enregistrer la carte)
      const { error: confirmError, setupIntent } = await stripe.confirmSetup({
        elements,
        clientSecret,
        confirmParams: {
          return_url: `${window.location.origin}/payment-success`,
          payment_method_data: {
            billing_details: {
              email: userEmail,
              name: userName,
              // On laisse Stripe gérer l'adresse via le PaymentElement pour avoir le code postal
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

      // 3. Finaliser l'abonnement côté serveur
      console.log('🔄 Création de l\'abonnement...');
      const response = await fetch('/api/confirm-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          setupIntentId, 
          priceId,
          planName: plan.name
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
        onSuccess();
      } else {
        throw new Error(`Abonnement créé mais statut: ${subscriptionData.status}`);
      }

    } catch (error: any) {
      console.error('❌ Erreur paiement:', error);
      setErrorMessage(error.message || 'Une erreur inattendue est survenue');
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement 
        options={{
          layout: {
            type: 'tabs',
            defaultCollapsed: false
          },
          fields: {
            billingDetails: {
              email: 'never', // On a déjà l'email via Auth
              name: 'never',  // On a déjà le nom via Auth
              address: 'auto' // IMPORTANT: On laisse 'auto' pour que Stripe demande le Code Postal requis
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
          `Payer ${plan.price.toFixed(2).replace('.', ',')}€`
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
  );
};

const CheckoutModal: React.FC<CheckoutModalProps> = ({ isOpen, onClose, onSubscribe, plan }) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [setupIntentId, setSetupIntentId] = useState<string | null>(null);
  const [priceId, setPriceId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && !clientSecret) {
      setIsLoading(true);
      
      // Appel à l'API pour initier l'abonnement (création du SetupIntent)
      fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          planName: plan.name, 
          price: plan.price 
        }),
      })
      .then(async (res) => {
        if (!res.ok) {
          const error = await res.json();
          throw new Error(error.error || 'Erreur lors de la création de l\'abonnement');
        }
        return res.json();
      })
      .then((data) => {
        setClientSecret(data.clientSecret);
        setSetupIntentId(data.setupIntentId);
        setPriceId(data.priceId);
      })
      .catch((error) => {
        console.error('Erreur:', error);
        // En prod, afficher une notification d'erreur à l'utilisateur
      })
      .finally(() => {
        setIsLoading(false);
      });
    }
  }, [isOpen, plan, clientSecret]);

  const features = planFeatures[plan.name] || [];
  
  // Options pour Stripe Elements
  const options: StripeElementsOptions = {
    clientSecret: clientSecret || '',
    appearance: typeof window !== 'undefined' && 
                window.matchMedia('(prefers-color-scheme: dark)').matches 
                ? appearanceDark 
                : appearance,
    loader: 'always'
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[70] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl w-full max-w-4xl transform transition-all duration-300 ease-out scale-95 animate-modal-enter overflow-hidden flex flex-col md:flex-row max-h-[90vh]" onClick={e => e.stopPropagation()}>
        
        {/* Colonne gauche: Résumé */}
        <div className="md:w-2/5 bg-slate-50 dark:bg-slate-800 p-8 flex flex-col border-r border-slate-200 dark:border-slate-700 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-10">
                <div className="absolute -top-24 -right-24 w-64 h-64 bg-red-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500 rounded-full blur-3xl"></div>
            </div>

            <div className="relative z-10">
                <div className="flex items-center space-x-2 mb-6">
                    <div className="h-8 w-8 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-500/30">
                        <ShieldCheckIcon className="text-white w-5 h-5" />
                    </div>
                    <span className="font-bold text-slate-800 dark:text-white tracking-tight">Rencontre Directe</span>
                </div>

                <div className="mb-8">
                    <p className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Abonnement sélectionné</p>
                    <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">{plan.name}</h3>
                    <div className="flex items-baseline mt-2">
                        <span className="text-4xl font-bold text-red-600">{plan.price.toFixed(2).replace('.', ',')}€</span>
                        <span className="text-slate-500 dark:text-slate-400 ml-2">/ mois</span>
                    </div>
                </div>
                
                <div className="space-y-4 flex-grow">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">Inclus dans votre plan :</p>
                    {features.map((feature, index) => (
                        <div key={index} className="flex items-start space-x-3 group">
                            <div className="mt-0.5 bg-green-100 dark:bg-green-900/30 rounded-full p-0.5">
                                <div className="w-3.5 h-3.5 bg-green-600 dark:bg-green-400 rounded-full"></div>
                            </div>
                            <span className="text-sm text-slate-600 dark:text-slate-300">{feature}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Renouvellement</span>
                        <span className="font-medium text-slate-700 dark:text-slate-300">Mensuel (Annulable)</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Colonne droite: Paiement Stripe */}
        <div className="md:w-3/5 p-8 relative bg-white dark:bg-slate-900">
            <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors z-20">
                <XMarkIcon className="w-6 h-6" />
            </button>

            <div className="h-full flex flex-col justify-center max-w-md mx-auto">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Paiement sécurisé</h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Entrez vos coordonnées bancaires pour activer l'accès.</p>
                </div>

                {isLoading ? (
                    <div className="space-y-4 animate-pulse">
                        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg w-full"></div>
                        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg w-full"></div>
                        <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg w-full"></div>
                    </div>
                ) : clientSecret ? (
                    <Elements stripe={stripePromise} options={options}>
                        <CheckoutForm 
                          clientSecret={clientSecret}
                          plan={plan}
                          onSuccess={onSubscribe}
                          onClose={onClose}
                          setupIntentId={setupIntentId || undefined}
                          priceId={priceId || undefined}
                        />
                    </Elements>
                ) : (
                    <div className="text-center py-8">
                        <p className="text-slate-500 dark:text-slate-400">Chargement du formulaire de paiement...</p>
                    </div>
                )}
            </div>
        </div>
      </div>
      <style>{`
        @keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
        .animate-fade-in { animation: fade-in 0.2s ease-out forwards; }
        @keyframes modal-enter { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        .animate-modal-enter { animation: modal-enter 0.2s ease-out forwards; }
      `}</style>
    </div>
  );
};

export default CheckoutModal;