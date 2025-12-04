
// vidsnap/src/app/[locale]/(protedid)/annonces/subscription/page.tsx

"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckIcon, XMarkIcon, ArrowLeftIcon, ShieldCheckIcon, CheckCircleIcon } from '@/components/Icons';
import { MessageCircleIcon } from 'lucide-react';

interface Plan {
  name: string;
  price: number;
}

interface SubscriptionData {
  isActive: boolean;
  plan: string | null;
  status?: string;
  currentPeriodEnd?: string;
  cancelAtPeriodEnd?: boolean;
  promoCode?: string;
}

const featuresList = [
  { name: "Annonces à publier", essential: "Jusqu'à 5 par mois", unlimited: "Illimitées" },
  { name: "Voir tous les profils", essential: true, unlimited: true },
  { name: "Filtres de recherche avancés", essential: true, unlimited: true },
  { name: "Messagerie", essential: "Basique", unlimited: "Complète" },
  { name: "Voir qui a liké votre profil", essential: false, unlimited: true },
  { name: "Tchat en direct", essential: false, unlimited: true },
];

export default function SubscriptionPage() {
  const router = useRouter();
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);

  const [promoCode, setPromoCode] = useState('');
  const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);
  const [isValidPromo, setIsValidPromo] = useState(false);
  const [isVerifyingPromo, setIsVerifyingPromo] = useState(false);

  // Fonction pour vérifier le code promo
  const verifyPromoCode = async (code: string) => {
    if (!code.trim()) {
      setDiscountedPrice(null);
      setIsValidPromo(false);
      return;
    }

    setIsVerifyingPromo(true);
    try {
      const response = await fetch('/api/verify-promo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promoCode: code })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.valid) {
          setIsValidPromo(true);
          // Calcul du prix réduit (Base 9.99)
          const basePrice = 9.99;
          if (data.percentOff) {
            const newPrice = basePrice * (1 - data.percentOff / 100);
            setDiscountedPrice(newPrice);
          } else if (data.amountOff) {
            const newPrice = Math.max(0, basePrice - (data.amountOff / 100));
            setDiscountedPrice(newPrice);
          }
        } else {
          setDiscountedPrice(null);
          setIsValidPromo(false);
        }
      } else {
        setDiscountedPrice(null);
        setIsValidPromo(false);
      }
    } catch (error) {
      console.error('Erreur vérification promo:', error);
      setDiscountedPrice(null);
      setIsValidPromo(false);
    } finally {
        setIsVerifyingPromo(false);
    }
  };

  // Gestionnaire de changement pour l'input promo
  const handlePromoCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value;
    setPromoCode(code);
    if (isValidPromo) {
        setIsValidPromo(false);
        setDiscountedPrice(null);
    }
    
    // Vérifier le code après un délai
    const timeoutId = setTimeout(() => {
      if (code) verifyPromoCode(code);
    }, 800);
    
    return () => clearTimeout(timeoutId);
  };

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
      }
    };

    fetchSubscription();
  }, []);

  const handleChoosePlan = (plan: Plan) => {
    if (subscription?.isActive && subscription.plan === plan.name) {
      return;
    }

    // Inclure le code promo uniquement pour Illimité
    const promoParam = plan.name === 'Illimité' && isValidPromo ? `&promo=${promoCode}` : '';
    
    // Rediriger vers la page de paiement avec les paramètres du plan
    router.push(`/annonces/billing-details?plan=${plan.name}&price=${plan.price}${promoParam}`);
  };

  const isCurrentPlan = (planName: string) => {
    return subscription?.isActive && subscription.plan === planName;
  };

  const getButtonText = (planName: string) => {
    if (isCurrentPlan(planName)) return 'Plan Actuel';
    if (planName === 'Illimité' && discountedPrice) return `Choisir à ${discountedPrice.toFixed(2).replace('.', ',')}€`;
    return `Choisir ${planName}`;
  };

  const getButtonClasses = (planName: string, isPopular: boolean = false) => {
    const baseClasses = "w-full py-3 rounded-xl text-sm font-bold transition-all duration-300 shadow-sm ";
    
    if (isCurrentPlan(planName)) {
      return baseClasses + "bg-slate-200 text-slate-500 cursor-not-allowed";
    }
    
    if (isPopular) {
      return baseClasses + "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600 text-white transform hover:scale-[1.02] shadow-red-500/30";
    }
    
    return baseClasses + "bg-white border-2 border-red-500 text-red-600 hover:bg-red-50 transform hover:scale-[1.02]";
  };

  const renderFeatureValue = (value: string | boolean) => {
    if (typeof value === 'boolean') {
      return value ? (
        <CheckIcon className="w-5 h-5 text-green-500" />
      ) : (
        <XMarkIcon className="w-5 h-5 text-slate-300" />
      );
    }
    return <span className="text-sm font-medium text-slate-700">{value}</span>;
  };

  // Déterminer si le plan illimité est actif et s'il bénéficie d'une promo
  const isIllimiteActive = isCurrentPlan('Illimité');
  const activePromoPrice = isIllimiteActive && subscription?.promoCode ? 4.50 : null;

  return (
    <div className="min-h-screen bg-white py-8 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        
        {/* Header */}
        <div className="mb-10">
          <button 
            onClick={() => router.push('/annonces')}
            className="inline-flex cursor-pointer items-center space-x-2 text-sm font-semibold text-slate-600 hover:text-red-600 transition-colors mb-8 group"
          >
            <div className="p-1.5 bg-white rounded-full shadow-sm  transition-all">
              <ArrowLeftIcon className="w-4 h-4" />
            </div>
            <span>Retour aux annonces</span>
          </button>
          
          <div className="text-center max-w-3xl mx-auto">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 mb-4">
              Libérez tout votre potentiel
            </h1>
            <p className="text-lg text-slate-600">
              Choisissez l'offre qui correspond à vos envies. Passez à la vitesse supérieure pour des rencontres sans limites.
            </p>

          </div>
        </div>

        {/* MOBILE VIEW: Stacked Cards (< lg) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:hidden">
          {/* Plan Essentiel Card */}
          <div className={`bg-white rounded-2xl p-6 border ${isCurrentPlan('Essentiel') ? 'border-slate-300' : 'border-slate-100'}`}>
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-slate-900 mb-2">Essentiel</h3>
              <div className="flex items-baseline justify-center gap-1">
                <span className="text-4xl font-extrabold text-slate-900">3,99€</span>
                <span className="text-slate-500 text-sm">/mois</span>
              </div>
              <p className="text-sm text-slate-500 mt-2">Pour débuter en douceur</p>
            </div>

            <button
              onClick={() => handleChoosePlan({ name: 'Essentiel', price: 3.99 })}
              className={`${getButtonClasses('Essentiel')} mb-6`}
              disabled={isCurrentPlan('Essentiel')}
            >
              {getButtonText('Essentiel')}
            </button>

            <ul className="space-y-4">
              {featuresList.map((feature, idx) => (
                <li key={idx} className="flex items-start justify-between text-sm border-b border-slate-50 last:border-0 pb-3 last:pb-0">
                  <span className="text-slate-600">{feature.name}</span>
                  <div className="ml-4 flex-shrink-0">
                     {renderFeatureValue(feature.essential)}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Plan Illimité Card */}
          <div className="relative bg-white rounded-2xl p-6 shadow-xl border-2 border-red-500 overflow-hidden">
            {!isCurrentPlan('Illimité') && (
              <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wide">
                Recommandé
              </div>
            )}
            
            <div className="text-center mb-6 pt-2">
              <h3 className="text-xl font-bold text-red-600 mb-2">Illimité</h3>
              <div className="flex flex-col items-center justify-center">
                {discountedPrice || activePromoPrice ? (
                    <>
                        <div className="flex items-baseline gap-2">
                            <span className="text-xl font-bold text-slate-400 line-through decoration-red-500 decoration-2">9,99€</span>
                            <span className="text-4xl font-extrabold text-red-600">
                                {(activePromoPrice || discountedPrice)?.toFixed(2).replace('.', ',')}€
                            </span>
                        </div>
                        <span className="text-slate-500 text-sm">/mois</span>
                    </>
                ) : (
                    <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-slate-900">9,99€</span>
                        <span className="text-slate-500 text-sm">/mois</span>
                    </div>
                )}
              </div>
              <p className="text-sm text-slate-500 mt-2">L'expérience ultime sans restrictions</p>
            </div>

            {/* Promo Code Input Mobile - Hide if already subscribed to Illimité */}
            {!isCurrentPlan('Illimité') && (
                <div className="mb-6">
                    <label className="block text-xs font-medium text-slate-500 mb-1 text-center">Code Promo</label>
                    <div className="relative max-w-xs mx-auto">
                        <input 
                            type="text" 
                            value={promoCode}
                            onChange={handlePromoCodeChange}
                            placeholder="Code promotionnel"
                            className={`w-full px-3 py-2 text-sm text-center bg-slate-50 border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 ${isValidPromo ? 'border-green-500 text-green-600' : 'border-slate-200'}`}
                        />
                        {isVerifyingPromo && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                        {isValidPromo && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500">
                                <CheckIcon className="w-4 h-4" />
                            </div>
                        )}
                    </div>
                    {isValidPromo && <p className="text-xs text-green-500 text-center mt-1 font-semibold">Code valide ! -55% appliqués</p>}
                </div>
            )}

            <button
              onClick={() => handleChoosePlan({ name: 'Illimité', price: 9.99 })}
              className={`${getButtonClasses('Illimité', true)} mb-6`}
              disabled={isCurrentPlan('Illimité')}
            >
              {getButtonText('Illimité')}
            </button>

            <ul className="space-y-4">
              {featuresList.map((feature, idx) => (
                <li key={idx} className="flex items-start justify-between text-sm border-b border-slate-50 last:border-0 pb-3 last:pb-0">
                  <span className="font-medium text-slate-800">{feature.name}</span>
                  <div className="ml-4 flex-shrink-0">
                     {renderFeatureValue(feature.unlimited)}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* DESKTOP VIEW: Comparison Table (>= lg) */}
        <div className="hidden lg:block bg-white rounded-2xl overflow-hidden border border-slate-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr>
                <th className="p-8 w-1/3 bg-slate-50 border-b border-slate-200">
                  <span className="text-lg font-bold text-slate-500 uppercase tracking-wider">Comparatif</span>
                </th>
                
                {/* Header Essentiel */}
                <th className="p-8 w-1/3 text-center border-b border-r border-slate-200 relative">
                  {isCurrentPlan('Essentiel') && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2  bg-slate-200 text-slate-600 text-xs font-bold px-3 py-1 rounded-b-lg uppercase shadow-sm">
                      Votre plan
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Essentiel</h3>
                  <div className="flex items-center justify-center gap-1 mb-4">
                    <span className="text-4xl font-extrabold text-slate-900">3,99€</span>
                    <span className="text-slate-500 text-sm">/mois</span>
                  </div>
                  <button
                    onClick={() => handleChoosePlan({ name: 'Essentiel', price: 3.99 })}
                    className={`${getButtonClasses('Essentiel')} ${isCurrentPlan('Essentiel') ? "" : "cursor-pointer"}`}
                    disabled={isCurrentPlan('Essentiel')}
                  >
                    {getButtonText('Essentiel')}
                  </button>
                </th>

                {/* Header Illimité */}
                <th className="p-8 w-1/3 text-center border-b border-slate-200 bg-red-50/30 relative">
                  {!isCurrentPlan('Illimité') ? (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-red-600 text-white text-xs font-bold px-4 py-1.5 rounded-b-lg uppercase shadow-md tracking-wide">
                      Recommandé
                    </div>
                  ) : (
                     <div className="absolute top-0 left-1/2 -translate-x-1/2  bg-slate-200 text-slate-600 text-xs font-bold px-3 py-1 rounded-b-lg uppercase shadow-sm">
                      Votre plan
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-red-600 mb-2">Illimité</h3>
                  
                  <div className="flex items-center justify-center gap-1 mb-2 flex-col">
                    {discountedPrice || activePromoPrice ? (
                        <div className="flex items-center gap-2">
                            <span className="text-xl font-bold text-slate-400 line-through decoration-red-500 decoration-2">9,99€</span>
                            <div className="flex items-baseline">
                                <span className="text-4xl font-extrabold text-red-600">
                                    {(activePromoPrice || discountedPrice)?.toFixed(2).replace('.', ',')}€
                                </span>
                                <span className="text-slate-500 text-sm ml-1">/mois</span>
                            </div>
                        </div>
                    ) : (
                        <div className="flex items-center justify-center gap-1">
                            <span className="text-4xl font-extrabold text-slate-900">9,99€</span>
                            <span className="text-slate-500 text-sm">/mois</span>
                        </div>
                    )}
                  </div>

                  {/* Promo Code Input Desktop - Hide if already subscribed to Illimité */}
                  {!isCurrentPlan('Illimité') && (
                      <div className="mb-4 max-w-[200px] mx-auto">
                            <div className="relative">
                                <input 
                                    type="text" 
                                    value={promoCode}
                                    onChange={handlePromoCodeChange}
                                    placeholder="Code promo ?"
                                    className={`w-full px-3 py-1.5 text-sm text-center bg-white border rounded-md focus:outline-none focus:ring-1 focus:ring-red-500 ${isValidPromo ? 'border-green-500 text-green-600 bg-green-50' : 'border-slate-300'}`}
                                />
                                {isVerifyingPromo && (
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2">
                                        <div className="w-3 h-3 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                                    </div>
                                )}
                                {isValidPromo && (
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2 text-green-500">
                                        <CheckIcon className="w-3 h-3" />
                                    </div>
                                )}
                            </div>
                      </div>
                  )}

                  <button
                    onClick={() => handleChoosePlan({ name: 'Illimité', price: 9.99 })}
                    className={`${getButtonClasses('Illimité', true)} ${isCurrentPlan("Illimité") ? "" : "cursor-pointer"}`}
                    disabled={isCurrentPlan('Illimité')}
                  >
                    {getButtonText('Illimité')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {featuresList.map((feature, idx) => (
                <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                  <td className="p-6 font-medium text-slate-700 pl-8">
                    {feature.name === "Tchat en direct" ? (
                      <div className="flex items-center gap-2">
                        <MessageCircleIcon className="w-4 h-4 text-red-500" />
                        <span>{feature.name}</span>
                      </div>
                    ) : (
                      feature.name
                    )}
                  </td>
                  <td className="p-6 text-center border-r border-slate-100">
                    <div className="flex justify-center">{renderFeatureValue(feature.essential)}</div>
                  </td>
                  <td className="p-6 text-center bg-red-50/10">
                    <div className="flex justify-center">{renderFeatureValue(feature.unlimited)}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer notes */}
        <div className="mt-8 text-center text-sm text-slate-500 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-2">
            <ShieldCheckIcon className="w-5 h-5 text-slate-400" />
            <span>Paiement sécurisé par Stripe. Annulation possible à tout moment.</span>
          </div>
          <p>En souscrivant, vous acceptez nos conditions d'utilisation. Le renouvellement est automatique sauf annulation.</p>
        </div>

      </div>
    </div>
  );
}