// vidsnap/src/app/[locale]/(protedid)/annonces/components/SubscriptionModal.tsx

import React, { useState } from 'react';
import { CheckIcon, XMarkIcon } from '@/components/Icons';
import CheckoutModal from './CheckoutModal';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubscribe: () => void;
}

interface Plan {
  name: string;
  price: number;
}

const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ isOpen, onClose, onSubscribe }) => {
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  if (!isOpen) return null;

  const handleChoosePlan = (plan: Plan) => {
    setSelectedPlan(plan);
  };

  const handleCloseCheckoutModal = () => {
    setSelectedPlan(null);
  };

  const handleSuccessfulSubscription = () => {
    onSubscribe();
    handleCloseCheckoutModal();
  };


  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      {selectedPlan && (
        <CheckoutModal
          isOpen={!!selectedPlan}
          onClose={handleCloseCheckoutModal}
          onSubscribe={handleSuccessfulSubscription}
          plan={selectedPlan}
        />
      )}
      
      <div className="relative bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 rounded-2xl shadow-2xl w-full max-w-4xl transform transition-all duration-300 ease-out scale-95 animate-modal-enter" onClick={e => e.stopPropagation()}>
        
        <div className="text-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Devenez Membre pour Publier</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
             Un abonnement est requis pour publier des annonces et contacter d'autres membres.
          </p>
        </div>
        
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <XMarkIcon className="w-6 h-6" />
        </button>

        <div className="p-6 md:p-8">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="border-b-2 border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="p-4 text-lg font-bold">Fonctionnalités</th>
                      <th className="p-4 text-center">
                        <h3 className="text-xl font-bold">Essentiel</h3>
                        <p className="text-2xl font-extrabold">3,99€<span className="text-sm font-medium text-slate-500 dark:text-slate-400">/mois</span></p>
                      </th>
                      <th className="p-4 text-center relative border-2 border-red-500 rounded-t-xl bg-slate-50 dark:bg-slate-800/50">
                        <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full uppercase">Le plus populaire</div>
                        <h3 className="text-xl font-bold">Illimité</h3>
                        <p className="text-2xl font-extrabold">9,99€<span className="text-sm font-medium text-slate-500 dark:text-slate-400">/mois</span></p>
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-4 font-semibold">Annonces à publier</td>
                      <td className="p-4 text-center text-slate-600 dark:text-slate-300">Jusqu'à 5 par mois</td>
                      <td className="p-4 text-center font-bold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-800/50">Illimitées</td>
                    </tr>
                    <tr className="bg-slate-100/50 dark:bg-slate-800/20 border-b border-slate-200 dark:border-slate-800">
                      <td className="p-4 font-semibold">Voir tous les profils</td>
                      <td className="p-4 text-center"><CheckIcon className="w-7 h-7 text-red-500 mx-auto" /></td>
                      <td className="p-4 text-center bg-slate-50 dark:bg-slate-800/50"><CheckIcon className="w-7 h-7 text-red-500 mx-auto" /></td>
                    </tr>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-4 font-semibold">Messagerie</td>
                      <td className="p-4 text-center text-slate-600 dark:text-slate-300">Basique</td>
                      <td className="p-4 text-center font-bold text-slate-800 dark:text-white bg-slate-50 dark:bg-slate-800/50">Complète</td>
                    </tr>
                    <tr className="bg-slate-100/50 dark:bg-slate-800/20 border-b border-slate-200 dark:border-slate-800">
                      <td className="p-4 font-semibold">Voir qui a liké votre profil</td>
                      <td className="p-4 text-center"><XMarkIcon className="w-7 h-7 text-slate-400 dark:text-slate-500 mx-auto" /></td>
                      <td className="p-4 text-center bg-slate-50 dark:bg-slate-800/50"><CheckIcon className="w-7 h-7 text-red-500 mx-auto" /></td>
                    </tr>
                    <tr className="border-b border-slate-200 dark:border-slate-800">
                      <td className="p-4 font-semibold">Filtres de recherche avancés</td>
                      <td className="p-4 text-center"><XMarkIcon className="w-7 h-7 text-slate-400 dark:text-slate-500 mx-auto" /></td>
                      <td className="p-4 text-center bg-slate-50 dark:bg-slate-800/50"><CheckIcon className="w-7 h-7 text-red-500 mx-auto" /></td>
                    </tr>
                    <tr>
                       <td className="p-4"></td>
                       <td className="p-4 text-center">
                           <button
                              onClick={() => handleChoosePlan({ name: 'Essentiel', price: 3.99 })}
                              className="w-full font-semibold border-2 border-red-500 text-red-500 px-5 py-3 rounded-lg hover:bg-red-500 hover:text-white transition-colors duration-300"
                            >
                              Choisir Essentiel
                            </button>
                       </td>
                       <td className="p-4 text-center bg-slate-50 dark:bg-slate-800/50 rounded-b-xl">
                           <button
                              onClick={() => handleChoosePlan({ name: 'Illimité', price: 9.99 })}
                              className="w-full bg-red-600 text-white font-bold px-5 py-3 rounded-lg hover:bg-red-700 transition-transform transform hover:scale-105"
                            >
                              Choisir Illimité
                            </button>
                       </td>
                    </tr>
                  </tbody>
                </table>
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

export default SubscriptionModal;