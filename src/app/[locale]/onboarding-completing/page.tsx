// vidsnap/src/app/[locale]/onboarding-completing/page.tsx

// vidsnap/src/app/[locale]/onboarding-completing/page.tsx
"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { LogOut, Loader2 } from 'lucide-react';
import { CheckCircleIcon, FireIcon } from '@/components/Icons';
import { Profile, Gender, Orientation, Country, citiesByCountry, ProfileFormData } from '@/types/types';
import { useAuth } from '@/context/context/AuthContext';
import ImageUpload from '@/components/ImageUpload';
import OnboardingGuard from '@/components/OnboardingGuard';

function OnboardingContent() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<ProfileFormData>({
    phoneNumber: '',
    age: undefined,
    gender: undefined,
    orientation: undefined,
    bio: '',
    country: undefined,
    city: '',
    photoUrl: undefined,
  });

  const { completeOnboarding, isLoading, signOut } = useAuth();
  const { data: session } = useSession();
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? (value ? parseInt(value) : undefined) : value
    }));
  };

  const handleSelectChange = (name: keyof ProfileFormData, value: any) => {
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageUpload = (imageUrl: string) => {
    setFormData(prev => ({ ...prev, photoUrl: imageUrl }));
  };

  const handleNext = () => {
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => prev - 1);
  };

  const handleSignOut = async () => {
    await signOut();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await completeOnboarding(formData);
    } catch (error) {
      console.error('Error completing onboarding:', error);
    }
  };

  const isStep1Valid = formData.photoUrl || true;
  const isStep2Valid = formData.phoneNumber && formData.phoneNumber.length >= 10;
  const isStep3Valid = formData.age && formData.age >= 18 && formData.gender && formData.orientation;
  const isStep4Valid = formData.country && formData.city;
  const isStep5Valid = formData.bio && formData.bio.length > 10;

  const availableCities = formData.country ? citiesByCountry[formData.country] || [] : [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* HEADER UNIQUE */}
      <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo et nom */}
            <div className="flex items-center space-x-2 group">
              <FireIcon className="w-9 h-8 p-1 bg-red-500/10 group-hover:bg-red-500/20 rounded-lg  text-red-600 group-hover:text-red-500 transition-colors" />
              <span className="text-xl font-bold text-white tracking-tight">SexeIntense</span>
            </div>

            {/* User info and logout */}
            <div className="flex items-center space-x-4">
              {session?.user && (
                <>
                  <span className="text-sm text-slate-600 dark:text-slate-300">
                    {session.user.name || session.user.email}
                  </span>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center cursor-pointer space-x-2 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Déconnexion</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* CONTENU PRINCIPAL */}
      <main className="flex-1 flex items-center justify-center p-4 py-8">
        <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 dark:border-slate-700">
          
          {/* Barre de progression */}
          <div className="bg-slate-50 dark:bg-slate-700/50 p-6 border-b border-slate-200 dark:border-slate-600 text-center">
            <FireIcon className="w-10 h-10 bg-red-500/10 group-hover:bg-red-500/20 rounded-lg text-red-500 mx-auto mb-3" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Complétez votre profil</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Quelques infos pour finaliser votre inscription.</p>
            
            <div className="flex justify-center space-x-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className={`h-1.5 w-8 rounded-full transition-colors ${i <= step ? 'bg-red-500' : 'bg-slate-200 dark:bg-slate-600'}`} />
              ))}
            </div>
          </div>

          <div className="p-8">
            <form onSubmit={handleSubmit}>
              
              {/* STEP 1: Photo de profil */}
              {step === 1 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Votre photo de profil</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      Une belle photo augmente vos chances de rencontres.
                    </p>
                  </div>
                  
                  <ImageUpload
                    onImageUpload={handleImageUpload}
                    currentImage={formData.photoUrl}
                  />

                  <div className="text-center">
                    <button 
                      type="button" 
                      onClick={handleNext} 
                      disabled={!isStep1Valid}
                      className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50"
                    >
                      Continuer
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: Phone Number */}
              {step === 2 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Votre numéro</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Pour vérifier que vous êtes une vraie personne.</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Téléphone mobile</label>
                    <input 
                      type="tel" 
                      name="phoneNumber" 
                      value={formData.phoneNumber} 
                      onChange={handleInputChange} 
                      placeholder="06 12 34 56 78"
                      className="w-full p-4 text-lg bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl border-2 border-transparent focus:border-red-500 focus:ring-0 transition text-center tracking-wider"
                      autoFocus
                    />
                  </div>
                  <div className="flex space-x-3">
                    <button type="button" onClick={handleBack} className="flex-1 py-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-600 font-semibold transition">
                      Retour
                    </button>
                    <button 
                      type="button" 
                      onClick={handleNext} 
                      disabled={!isStep2Valid}
                      className="flex-[2] bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Continuer
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: Identity */}
              {step === 3 && (
                <div className="space-y-5 animate-fade-in">
                  <div className="text-center mb-2">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Qui êtes-vous ?</h3>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Votre âge</label>
                    <input 
                      type="number" 
                      name="age" 
                      value={formData.age || ''} 
                      onChange={handleInputChange} 
                      placeholder="30"
                      min="18"
                      max="99"
                      className="w-full p-3 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Genre</label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.values(Gender).map(g => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => handleSelectChange('gender', g)}
                          className={`p-2 rounded-lg border-2 text-sm font-medium transition-all ${
                            formData.gender === g 
                              ? 'bg-red-500 border-red-500 text-white' 
                              : 'bg-white dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-600'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Orientation</label>
                    <select 
                      name="orientation" 
                      value={formData.orientation || ''} 
                      onChange={handleInputChange}
                      className="w-full p-3 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0"
                    >
                      <option value="">Sélectionner...</option>
                      {Object.values(Orientation).map(o => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button type="button" onClick={handleBack} className="flex-1 py-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-600 font-semibold transition">
                      Retour
                    </button>
                    <button 
                      type="button" 
                      onClick={handleNext} 
                      disabled={!isStep3Valid}
                      className="flex-[2] bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4: Location */}
              {step === 4 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Où habitez-vous ?</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Pour trouver des profils près de chez vous.</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Pays</label>
                    <select 
                      name="country" 
                      value={formData.country || ''} 
                      onChange={(e) => {
                        handleInputChange(e);
                        handleSelectChange('city', ''); // Reset city
                      }}
                      className="w-full p-3 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0"
                    >
                      <option value="">Choisir un pays...</option>
                      {Object.values(Country).map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Ville</label>
                    <select 
                      name="city" 
                      value={formData.city} 
                      onChange={handleInputChange}
                      disabled={!formData.country}
                      className="w-full p-3 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 disabled:opacity-50"
                    >
                      <option value="">Choisir une ville...</option>
                      {availableCities.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex space-x-3 pt-4">
                    <button type="button" onClick={handleBack} className="flex-1 py-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-600 font-semibold transition">
                      Retour
                    </button>
                    <button 
                      type="button" 
                      onClick={handleNext} 
                      disabled={!isStep4Valid}
                      className="flex-[2] bg-red-600 hover:bg-red-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50"
                    >
                      Suivant
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 5: Bio */}
              {step === 5 && (
                <div className="space-y-6 animate-fade-in">
                  <div className="text-center">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Dites-en un peu plus</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">Une bio originale attire plus l'attention.</p>
                  </div>

                  <div>
                    <textarea 
                      name="bio" 
                      value={formData.bio} 
                      onChange={handleInputChange}
                      placeholder="J'aime les voyages, les soirées improvisées et..."
                      rows={5}
                      className="w-full p-4 bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white rounded-xl border-2 border-transparent focus:border-red-500 focus:ring-0 resize-none"
                    />
                    <p className="text-right text-xs text-slate-400 mt-2">
                      {formData.bio?.length || 0} caractères (min 10)
                    </p>
                  </div>

                  <div className="flex space-x-3 pt-2">
                    <button type="button" onClick={handleBack} className="flex-1 py-3 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-600 font-semibold transition">
                      Retour
                    </button>
                    <button 
                      type="submit" 
                      disabled={!isStep5Valid || isLoading}
                      className="flex-[2] bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl transition disabled:opacity-50 flex items-center justify-center space-x-2"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Enregistrement...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircleIcon className="w-5 h-5" />
                          <span>Terminer</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <OnboardingGuard>
      <OnboardingContent />
    </OnboardingGuard>
  );
}