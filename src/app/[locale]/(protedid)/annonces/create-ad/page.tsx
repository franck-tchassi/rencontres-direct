// app/[locale]/(protected)/annonces/create-ad/page.tsx

"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload, X, Plus, Sparkles, CheckCircle2 } from 'lucide-react';
import { Intention } from '@/types/types';
import { useAuth } from '@/context/context/AuthContext';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface SubscriptionData {
  isActive: boolean;
  plan: string | null;
}

// Fonction pour vérifier l'abonnement
const checkSubscription = async (): Promise<SubscriptionData> => {
  const response = await fetch('/api/user/subscription');
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Erreur vérification abonnement');
  }
  return response.json();
};

// Fonction pour uploader les images
const uploadImages = async (files: File[]): Promise<string[]> => {
  if (files.length === 0) return [];
  const uploadedUrls: string[] = [];
  
  for (const file of files) {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) throw new Error('Upload failed');
    const data = await response.json();
    if (data.fileUrl) uploadedUrls.push(data.fileUrl);
  }
  return uploadedUrls;
};

// Fonction pour créer l'annonce
const createAd = async (adData: {
  title: string;
  content: string;
  intentions: Intention[];
  imageUrls: string[];
}) => {
  const response = await fetch('/api/ads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(adData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || 'Erreur lors de la création');
  }

  return response.json();
};

export default function CreateAdPage() {
  const router = useRouter();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  // Vérification de l'abonnement avec React Query - avec gestion d'erreur plus permissive
  const { 
    data: subscriptionData, 
    isLoading: isCheckingSubscription,
    isError: subscriptionError,
    error: subscriptionErrorDetail
  } = useQuery({
    queryKey: ['subscription-status'],
    queryFn: checkSubscription,
    retry: 1,
    staleTime: 5 * 60 * 1000,
    // Ne pas refetch automatiquement sur window focus
    refetchOnWindowFocus: false,
  });

  // Mutation pour créer l'annonce
  const createAdMutation = useMutation({
    mutationFn: async (adData: {
      title: string;
      content: string;
      intentions: Intention[];
      imageFiles: File[];
    }) => {
      // Upload des images d'abord
      const imageUrls = await uploadImages(adData.imageFiles);
      
      // Création de l'annonce
      return createAd({
        title: adData.title,
        content: adData.content,
        intentions: adData.intentions,
        imageUrls,
      });
    },
    onSuccess: () => {
      // Invalider et refetch les queries liées aux annonces
      queryClient.invalidateQueries({ queryKey: ['user-ads'] });
      queryClient.invalidateQueries({ queryKey: ['ads'] });
      
      // Redirection après succès
      router.push('/annonces?created=true');
    },
    onError: (error: any) => {
      console.error('Error creating ad:', error);
      alert(error.message);
    }
  });

  // Form States
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedIntentions, setSelectedIntentions] = useState<Intention[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // DEBUG: Log pour voir l'état de la query
  useEffect(() => {
    console.log('Subscription check state:', {
      isCheckingSubscription,
      subscriptionData,
      subscriptionError,
      subscriptionErrorDetail
    });
  }, [isCheckingSubscription, subscriptionData, subscriptionError, subscriptionErrorDetail]);

  // Redirection si pas d'abonnement - avec délai pour éviter les boucles
  useEffect(() => {
    if (isCheckingSubscription) return;
    
    if (subscriptionError) {
      console.log('Subscription error, redirecting...');
      // Petit délai pour éviter les boucles de redirection
      const timer = setTimeout(() => {
        router.push('/annonces/subscription');
      }, 100);
      return () => clearTimeout(timer);
    }
    
    if (subscriptionData && !subscriptionData.isActive) {
      console.log('No active subscription, redirecting...');
      const timer = setTimeout(() => {
        router.push('/annonces/subscription');
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [subscriptionData, subscriptionError, isCheckingSubscription, router]);

  const handleIntentionToggle = (intention: Intention) => {
    setSelectedIntentions(prev =>
      prev.includes(intention)
        ? prev.filter(i => i !== intention)
        : [...prev, intention]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      const currentImageCount = imagePreviews.length;
      const remainingSlots = 5 - currentImageCount;
      
      if (files.length > remainingSlots) {
        alert(`Vous ne pouvez ajouter que ${remainingSlots} photo(s) de plus.`);
        return;
      }

      const newFiles = files.slice(0, remainingSlots);
      const newPreviews = newFiles.map(file => URL.createObjectURL(file));
      
      setImageFiles(prev => [...prev, ...newFiles]);
      setImagePreviews(prev => [...prev, ...newPreviews]);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    URL.revokeObjectURL(imagePreviews[indexToRemove]);
    setImageFiles(prev => prev.filter((_, index) => index !== indexToRemove));
    setImagePreviews(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim() || selectedIntentions.length === 0) {
      alert('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Vérifier une dernière fois l'abonnement avant de soumettre
    if (!subscriptionData?.isActive) {
      alert('Vous devez avoir un abonnement actif pour créer une annonce');
      router.push('/annonces/subscription');
      return;
    }

    // Utiliser la mutation React Query
    createAdMutation.mutate({
      title: title.trim(),
      content: content.trim(),
      intentions: selectedIntentions,
      imageFiles,
    });
  };

  const intentionOptions = Object.values(Intention) as Intention[];
  const isSubmitting = createAdMutation.isPending;
  const hasActiveSubscription = subscriptionData?.isActive;

  // Si on est en train de vérifier l'abonnement, afficher le spinner
  if (isCheckingSubscription) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium">Vérification de votre accès...</p>
        </div>
      </div>
    );
  }

  // Si erreur de vérification d'abonnement, afficher message d'erreur
  if (subscriptionError) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6">
          <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">
            Erreur de vérification
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            Impossible de vérifier votre abonnement. Veuillez réessayer.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  // Si pas d'abonnement actif, ne rien afficher (la redirection va se faire)
  if (!hasActiveSubscription) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mb-2"></div>
          <p className="text-slate-600 dark:text-slate-400 text-sm">Redirection...</p>
        </div>
      </div>
    );
  }

  // Si tout est bon, afficher le formulaire
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 pb-20">
      {/* Header Simplifié */}
      <header className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button 
            onClick={() => router.back()}
            className="flex items-center cursor-pointer text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors p-2"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            <span className="font-medium">Retour</span>
          </button>
          
          <h1 className="text-lg font-bold text-slate-900 dark:text-white">
            Nouvelle annonce
          </h1>
          
          {/* Bouton vide pour l'alignement */}
          <div className="w-20"></div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        <div className="space-y-6">
          
          {/* Introduction */}
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              Créez votre annonce
            </h2>
            <p className="text-slate-500 dark:text-slate-400">
              Partagez ce que vous recherchez en toute simplicité
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* Titre */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-3">
                Titre de votre annonce <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Soirée détente entre amis..."
                  className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400"
                  maxLength={80}
                  disabled={isSubmitting}
                />
                <div className="absolute right-3 top-3 text-xs text-slate-400">
                  {title.length}/80
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-3">
                Votre message <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Décrivez ce que vous recherchez, vos centres d'intérêt, l'ambiance que vous souhaitez..."
                  className="w-full h-40 p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 resize-none"
                  maxLength={600}
                  disabled={isSubmitting}
                />
                <div className="absolute right-3 bottom-3 text-xs text-slate-400">
                  {content.length}/600
                </div>
              </div>
            </div>

            {/* Photos */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <label className="block text-sm font-bold text-slate-700 dark:text-slate-200">
                  Photos <span className="text-slate-400 font-normal">(optionnel)</span>
                </label>
                <span className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 rounded-full">
                  {imagePreviews.length}/5
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {imagePreviews.map((src, index) => (
                  <div key={index} className="relative aspect-square group rounded-lg overflow-hidden">
                    <img 
                      src={src} 
                      className="w-full h-full object-cover"
                      alt={`Upload ${index + 1}`} 
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      disabled={isSubmitting}
                      className="absolute top-2 right-2 bg-black/50 text-white p-1 rounded-full hover:bg-red-500 transition-colors disabled:opacity-50"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
                
                {imagePreviews.length < 5 && (
                  <button
                    type="button"
                    onClick={triggerFileInput}
                    disabled={isSubmitting}
                    className="aspect-square cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-slate-400 hover:border-red-500 hover:text-red-500 transition-colors disabled:opacity-50"
                  >
                    <Plus className="w-6 h-6 mb-1" />
                    <span className="text-xs">Ajouter</span>
                  </button>
                )}
              </div>
              
              <input
                type="file"
                multiple
                accept="image/png, image/jpeg, image/webp"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                disabled={isSubmitting}
              />
            </div>

            {/* Intentions */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-800">
              <label className="block text-sm font-bold text-slate-700 dark:text-slate-200 mb-4">
                Vos intentions <span className="text-red-500">*</span>
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {intentionOptions.map(intention => {
                  const isSelected = selectedIntentions.includes(intention);
                  return (
                    <button
                      key={intention}
                      type="button"
                      onClick={() => handleIntentionToggle(intention)}
                      disabled={isSubmitting}
                      className={`p-3 rounded-lg text-sm font-medium transition-all border ${
                        isSelected 
                          ? 'bg-red-600 text-white border-red-600' 
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-red-300 dark:hover:border-red-700'
                      } disabled:opacity-50`}
                    >
                      {intention}
                    </button>
                  )
                })}
              </div>
              
              {selectedIntentions.length === 0 && (
                <p className="text-xs text-red-500 mt-3 font-medium">
                  Sélectionnez au moins une intention
                </p>
              )}
            </div>

          </form>

          {/* Conseils */}
          <div className="bg-slate-100 dark:bg-slate-800/50 rounded-xl p-4 text-sm text-slate-600 dark:text-slate-400">
            <p className="font-medium mb-2">💡 Conseils pour une bonne annonce :</p>
            <ul className="space-y-1 text-xs">
              <li>• Soyez clair et honnête dans votre description</li>
              <li>• Ajoutez des photos récentes pour plus de visibilité</li>
              <li>• Choisissez des intentions qui correspondent vraiment à vos attentes</li>
            </ul>
          </div>

          {/* Bouton Publier en bas fixe */}
          <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 shadow-lg">
            <div className="max-w-2xl mx-auto">
              <button
                type="submit"
                onClick={handleSubmit}
                disabled={isSubmitting || !title || !content || selectedIntentions.length === 0}
                className="w-full py-4 cursor-pointer bg-red-600 hover:bg-red-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-all duration-200 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:shadow-none"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span className="text-lg">Publication en cours...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5" />
                    <span className="text-lg">Publier mon annonce</span>
                  </>
                )}
              </button>
              
              {/* Indicateur de validation */}
              <div className="flex justify-center items-center gap-4 mt-3 text-xs text-slate-500 dark:text-slate-400">
                <div className={`flex items-center gap-1 ${title ? 'text-green-500' : ''}`}>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Titre</span>
                </div>
                <div className={`flex items-center gap-1 ${content ? 'text-green-500' : ''}`}>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Description</span>
                </div>
                <div className={`flex items-center gap-1 ${selectedIntentions.length > 0 ? 'text-green-500' : ''}`}>
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Intentions</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}