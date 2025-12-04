//app/[locale]/(protedid)/annonces/CreateAdModal.tsx

// app/[locale]/(protected)/annonces/components/CreateAdModal.tsx
import React, { useState, useRef } from 'react';
import type { Ad, Profile } from '@/types/types'; // Garder type pour les interfaces
import { Intention } from '@/types/types'; // Import régulier pour l'énumération
import { XMarkIcon, PlusIcon } from '@/components/Icons';

interface CreateAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPostAd: (newAd: Omit<Ad, 'id' | 'profile' | 'createdAt'>) => void;
  currentUser: Profile;
}

const CreateAdModal: React.FC<CreateAdModalProps> = ({ isOpen, onClose, onPostAd, currentUser }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedIntentions, setSelectedIntentions] = useState<Intention[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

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

  const uploadImages = async (files: File[]): Promise<string[]> => {
    if (files.length === 0) return [];

    const uploadedUrls: string[] = [];
    
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const response = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        });

        if (!response.ok) throw new Error('Upload failed');
        
        const data = await response.json();
        if (data.fileUrl) {
          uploadedUrls.push(data.fileUrl);
        }
      } catch (error) {
        console.error('Error uploading image:', error);
        throw new Error('Erreur lors de l\'upload des images');
      }
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !content.trim() || selectedIntentions.length === 0) {
      alert("Veuillez renseigner un titre, un message et sélectionner au moins une intention.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Upload des images si présentes
      let imageUrls: string[] = [];
      if (imageFiles.length > 0) {
        imageUrls = await uploadImages(imageFiles);
      }

      // Créer l'annonce via l'API
      const response = await fetch('/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          intentions: selectedIntentions,
          imageUrls: imageUrls,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Erreur lors de la création de l\'annonce');
      }

      const newAd = await response.json();
      
      // Appeler la callback parent
      onPostAd({
        title: newAd.title,
        content: newAd.content,
        intentions: newAd.intentions,
        imageUrls: newAd.imageUrls,
      });

      // Reset form
      setTitle('');
      setContent('');
      setSelectedIntentions([]);
      setImagePreviews([]);
      setImageFiles([]);
      
      onClose();
      
    } catch (error: any) {
      console.error('Error creating ad:', error);
      alert(error.message || 'Erreur lors de la création de l\'annonce');
    } finally {
      setIsSubmitting(false);
    }
  };

  const intentionOptions = Object.values(Intention);

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 ease-out scale-95 animate-modal-enter">
        <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isSubmitting ? 'Publication...' : 'Créer une annonce'}
          </h2>
          <button 
            onClick={onClose} 
            disabled={isSubmitting}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 disabled:opacity-50"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="p-6 max-h-[70vh] overflow-y-auto">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Titre de votre annonce"
              className="w-full p-3 bg-slate-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition"
              maxLength={60}
              disabled={isSubmitting}
            />
            <p className="text-right text-xs text-gray-500 mt-1 mb-4">{title.length} / 60</p>
            
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Qu'est-ce que vous recherchez en ce moment ?"
              className="w-full h-36 p-3 bg-slate-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition"
              maxLength={500}
              disabled={isSubmitting}
            />
            <p className="text-right text-xs text-gray-500 mt-1">{content.length} / 500</p>
            
            <div className="mt-4">
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">Vos photos (5 max) :</h3>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {imagePreviews.map((src, index) => (
                  <div key={index} className="relative aspect-square">
                    <img src={src} className="w-full h-full object-cover rounded-lg" alt={`Aperçu ${index + 1}`} />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute -top-1.5 -right-1.5 bg-red-600 text-white rounded-full p-0.5 shadow-md"
                      disabled={isSubmitting}
                    >
                      <XMarkIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
                {imagePreviews.length < 5 && (
                  <button
                    type="button"
                    onClick={triggerFileInput}
                    className="aspect-square flex items-center justify-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
                    aria-label="Ajouter une photo"
                    disabled={isSubmitting}
                  >
                    <PlusIcon className="w-6 h-6" />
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

            <div className="mt-4">
              <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">Vos intentions :</h3>
              <div className="flex flex-wrap gap-2">
                {intentionOptions.map(intention => {
                  const isSelected = selectedIntentions.includes(intention);
                  return (
                    <button
                      key={intention}
                      type="button"
                      onClick={() => handleIntentionToggle(intention)}
                      disabled={isSubmitting}
                      className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-all duration-200 ${
                        isSelected 
                          ? 'bg-red-500 border-red-500 text-white shadow-md' 
                          : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                      } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                      {intention}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          
          <div className="bg-slate-50 dark:bg-gray-700/50 px-6 py-4 rounded-b-2xl">
            <button
              type="submit"
              disabled={!title.trim() || !content.trim() || selectedIntentions.length === 0 || isSubmitting}
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Publication...
                </>
              ) : (
                'Publier'
              )}
            </button>
          </div>
        </form>
      </div>
      
      <style>{`
        @keyframes modal-enter {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-modal-enter {
          animation: modal-enter 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default CreateAdModal;