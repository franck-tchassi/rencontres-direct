// vidsnap/src/app/[locale]/(protected)/annonces/components/ProfileEditModal.tsx

import React, { useState, useEffect } from 'react';
import { Profile, Gender, Orientation, Country, citiesByCountry } from '@/types/types';
import { PencilSquareIcon } from '@/components/Icons';
import { MapPin, Calendar, User, Heart, Globe } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedProfile: Profile) => void;
  user: Profile;
}

const ProfileEditModal: React.FC<ProfileEditModalProps> = ({ isOpen, onClose, onSave, user }) => {
  const [formData, setFormData] = useState<Profile>({
    id: user.id,
    name: user.name || '',
    email: user.email,
    image: user.image,
    age: user.age || undefined,
    bio: user.bio || '',
    gender: user.gender || undefined,
    orientation: user.orientation || undefined,
    country: user.country || undefined,
    city: user.city || '',
    phoneNumber: user.phoneNumber,
    hasCompletedOnboarding: user.hasCompletedOnboarding,
    isVerified: user.isVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  });

  const [availableCities, setAvailableCities] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setFormData({
      id: user.id,
      name: user.name || '',
      email: user.email,
      image: user.image,
      age: user.age || undefined,
      bio: user.bio || '',
      gender: user.gender || undefined,
      orientation: user.orientation || undefined,
      country: user.country || undefined,
      city: user.city || '',
      phoneNumber: user.phoneNumber,
      hasCompletedOnboarding: user.hasCompletedOnboarding,
      isVerified: user.isVerified,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    });
  }, [user]);

  useEffect(() => {
    if (formData.country) {
      const cities = citiesByCountry[formData.country as Country] || [];
      setAvailableCities(cities);
    } else {
      setAvailableCities([]);
    }
  }, [formData.country]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? (value ? parseInt(value, 10) : undefined) : value
    }));
  };

  const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newCountry = e.target.value as Country;
    setFormData(prev => ({ ...prev, country: newCountry, city: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          age: formData.age,
          bio: formData.bio,
          gender: formData.gender,
          orientation: formData.orientation,
          country: formData.country,
          city: formData.city,
        }),
      });

      if (!response.ok) {
        throw new Error('Erreur lors de la mise à jour du profil');
      }

      const updatedProfile = await response.json();
      onSave(updatedProfile);
      onClose();

    } catch (error) {
      console.error('Erreur mise à jour profil:', error);
      alert('Erreur lors de la mise à jour du profil');
    } finally {
      setIsLoading(false);
    }
  };

  const getInputValue = (value: string | null | undefined): string => {
    return value || '';
  };

  const getNumberValue = (value: number | null | undefined): string => {
    return value?.toString() || '';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col p-0 rounded-2xl overflow-hidden">
        <DialogHeader className="px-4 sm:px-6 py-4 border-b border-slate-100 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="bg-red-50 dark:bg-red-900/20 p-2 rounded-lg text-red-600 dark:text-red-400">
              <PencilSquareIcon className="w-5 h-5" />
            </div>
            <DialogTitle>Modifier mon profil</DialogTitle>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-6">
          {/* Section 1: Identité */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              Identité
              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="name" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Prénom</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={getInputValue(formData.name)}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 font-medium"
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="age" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Âge</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Calendar className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    value={getNumberValue(formData.age)}
                    onChange={handleChange}
                    min="18"
                    max="99"
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 font-medium"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: À propos */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              À propos
              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
            </h3>
            <div className="space-y-1.5">
              <label htmlFor="bio" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Ma description</label>
              <textarea
                id="bio"
                name="bio"
                value={getInputValue(formData.bio)}
                onChange={handleChange}
                rows={4}
                maxLength={500}
                className="w-full p-4 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white placeholder-slate-400 resize-none leading-relaxed"
                placeholder="Dites-en un peu plus sur ce que vous recherchez..."
              />
              <div className="flex justify-end">
                <span className="text-[10px] font-medium text-slate-400">{formData.bio?.length || 0}/500</span>
              </div>
            </div>
          </div>

          {/* Section 3: Détails */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              Détails
              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="gender" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Genre</label>
                <div className="relative">
                  <select
                    id="gender"
                    name="gender"
                    value={getInputValue(formData.gender)}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white appearance-none cursor-pointer"
                  >
                    <option value="">Sélectionnez</option>
                    {(Object.values(Gender) as string[]).map(g => (
                      <option key={g} value={g}>{g}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="orientation" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Orientation</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Heart className="h-4 w-4 text-slate-400" />
                  </div>
                  <select
                    id="orientation"
                    name="orientation"
                    value={getInputValue(formData.orientation)}
                    onChange={handleChange}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white appearance-none cursor-pointer"
                  >
                    <option value="">Sélectionnez</option>
                    {(Object.values(Orientation) as string[]).map(o => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 4: Localisation */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              Localisation
              <div className="h-px flex-1 bg-slate-100 dark:bg-slate-800"></div>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <div className="space-y-1.5">
                <label htmlFor="country" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Pays</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Globe className="h-4 w-4 text-slate-400" />
                  </div>
                  <select
                    id="country"
                    name="country"
                    value={getInputValue(formData.country)}
                    onChange={handleCountryChange}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white appearance-none cursor-pointer"
                  >
                    <option value="">Sélectionnez</option>
                    {(Object.values(Country) as string[]).map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="city" className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-1">Ville</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <MapPin className="h-4 w-4 text-slate-400" />
                  </div>
                  <select
                    id="city"
                    name="city"
                    value={getInputValue(formData.city)}
                    onChange={handleChange}
                    disabled={availableCities.length === 0}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-red-500/20 focus:border-red-500 outline-none transition-all text-slate-900 dark:text-white appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="">Sélectionnez</option>
                    {availableCities.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <div className="absolute inset-y-0 right-0 flex items-center px-3 pointer-events-none text-slate-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Footer with centered button - Fixed at bottom */}
        <div className="px-4 sm:px-6 py-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-center shrink-0">
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full sm:w-auto bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold py-4 px-12 text-lg rounded-xl transition-all shadow-lg shadow-red-500/30 hover:shadow-red-500/40 disabled:shadow-none disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Enregistrement...</span>
              </div>
            ) : 'Enregistrer les modifications'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileEditModal;