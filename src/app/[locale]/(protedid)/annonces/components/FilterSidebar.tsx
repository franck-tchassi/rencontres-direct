import React, { useState, useEffect } from 'react';
import { Intention, Gender, Country, citiesByCountry } from '@/types/types';
import { AdjustmentsHorizontalIcon } from '@/components/Icons';

interface Filters {
    intentions: Intention[];
    gender: Gender | null;
    ageRange: [number, number];
    country: Country | null;
    city: string | null;
}

interface FilterSidebarProps {
    onFilterChange: (filters: Filters) => void;
    currentFilters: Filters;
}

const initialFilters: Filters = {
    intentions: [],
    gender: null,
    ageRange: [18, 99],
    country: null,
    city: null,
};


const FilterSidebar: React.FC<FilterSidebarProps> = ({ onFilterChange, currentFilters }) => {
    const [filters, setFilters] = useState<Filters>(currentFilters);
    const [availableCities, setAvailableCities] = useState<string[]>([]);

    useEffect(() => {
        setFilters(currentFilters);
    }, [currentFilters]);


    useEffect(() => {
        if (filters.country) {
            setAvailableCities(citiesByCountry[filters.country] || []);
        } else {
            setAvailableCities([]);
        }
        if (currentFilters.country !== filters.country) {
            setFilters(prev => ({ ...prev, city: null }));
        }
    }, [filters.country, currentFilters.country]);

    const handleIntentionToggle = (intention: Intention) => {
        setFilters(prev => {
            const newIntentions = prev.intentions.includes(intention)
                ? prev.intentions.filter(i => i !== intention)
                : [...prev.intentions, intention];
            return { ...prev, intentions: newIntentions };
        });
    };

    const handleApply = () => {
        onFilterChange(filters);
    };
    
    const handleReset = () => {
        setFilters(initialFilters);
        onFilterChange(initialFilters);
    };

    return (
        <aside className="sticky top-24">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow p-5">
                <div className="flex items-center justify-between mb-4">
                     <h3 className="font-bold text-lg text-gray-900 dark:text-white">Filtres</h3>
                     <AdjustmentsHorizontalIcon className="w-6 h-6 text-gray-500" />
                </div>

                <div className="space-y-6">
                    {/* Intentions */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Intentions</label>
                        <div className="flex flex-wrap gap-2">
                            {Object.values(Intention).map(intention => (
                                <button
                                    key={intention}
                                    onClick={() => handleIntentionToggle(intention)}
                                    className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-all duration-200 ${
                                        filters.intentions.includes(intention)
                                        ? 'bg-red-500 border-red-500 text-white'
                                        : 'bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600'
                                    }`}
                                >
                                    {intention}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Genre</label>
                        <div className="grid grid-cols-3 gap-2">
                             {(Object.values(Gender) as Gender[]).map((gender) => (
                                <button
                                    key={gender}
                                    onClick={() => setFilters({ ...filters, gender: filters.gender === gender ? null : gender })}
                                    className={`px-2 py-1.5 text-sm font-medium rounded-md border text-center transition-colors ${
                                        filters.gender === gender 
                                        ? 'bg-red-500 border-red-500 text-white' 
                                        : 'bg-white dark:bg-slate-700 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-600'
                                    }`}
                                >
                                    {gender}
                                </button>
                             ))}
                        </div>
                    </div>

                    {/* Age Range */}
                    <div>
                         <label htmlFor="ageRange" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                            Âge : {filters.ageRange[0]} - {filters.ageRange[1]} ans
                        </label>
                        {/* Note: A proper range slider would be better, but this is simpler to implement */}
                        <div className="flex items-center space-x-2">
                            <input type="number" min="18" max="99" value={filters.ageRange[0]} onChange={e => setFilters({...filters, ageRange: [Number(e.target.value), filters.ageRange[1]]})} className="w-full p-1.5 text-center bg-slate-100 dark:bg-slate-700 rounded-md border-transparent focus:border-red-500 focus:ring-0" />
                            <span className="text-gray-500">-</span>
                            <input type="number" min="18" max="99" value={filters.ageRange[1]} onChange={e => setFilters({...filters, ageRange: [filters.ageRange[0], Number(e.target.value)]})} className="w-full p-1.5 text-center bg-slate-100 dark:bg-slate-700 rounded-md border-transparent focus:border-red-500 focus:ring-0" />
                        </div>
                    </div>
                    
                    
                    {/* Location */}
                    <div className="space-y-2">
                        <div>
                             <label htmlFor="country" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Pays</label>
                             <select id="country" value={filters.country || ''} onChange={e => setFilters({...filters, country: e.target.value as Country || null})} className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md border-transparent focus:border-red-500 focus:ring-0">
                                 <option value="">Tous les pays</option>
                                 {Object.values(Country).map(c => <option key={c} value={c}>{c}</option>)}
                             </select>
                        </div>
                         <div>
                             <label htmlFor="city" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Ville</label>
                             <select id="city" value={filters.city || ''} onChange={e => setFilters({...filters, city: e.target.value || null})} disabled={!filters.country} className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-md border-transparent focus:border-red-500 focus:ring-0 disabled:opacity-50">
                                 <option value="">Toutes les villes</option>
                                 {availableCities.map(c => <option key={c} value={c}>{c}</option>)}
                             </select>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-700 flex flex-col space-y-2">
                        <button 
                            onClick={handleApply}
                            className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2.5 px-4 rounded-lg transition-transform transform hover:scale-105">
                            Appliquer
                        </button>
                         <button 
                            onClick={handleReset}
                            className="w-full text-sm text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-500 transition">
                            Réinitialiser les filtres
                        </button>
                    </div>

                </div>
            </div>
        </aside>
    );
};

export default FilterSidebar;