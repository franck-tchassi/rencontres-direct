import React from 'react';
import { XMarkIcon } from './Icons';

interface PrivacyPolicyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PrivacyPolicyModal: React.FC<PrivacyPolicyModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0  bg-opacity-70 z-[60] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl h-[90vh] flex flex-col transform transition-all duration-300 ease-out scale-95 animate-modal-enter" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b border-slate-700 flex-shrink-0">
          <h2 className="text-xl font-bold text-white">Politique de Confidentialité</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 md:p-8 overflow-y-auto text-slate-300">
            <p className="mb-4 text-sm text-slate-400">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>

            <p className="mb-6">
                Bienvenue sur Sexe Intense. Votre vie privée est notre priorité. Cette Politique de Confidentialité explique comment nous collectons, utilisons, partageons et protégeons vos informations personnelles lorsque vous utilisez nos services. En vous inscrivant, vous acceptez les pratiques décrites dans ce document.
            </p>

            <h3 className="text-lg font-bold text-white mb-3">1. Informations que nous collectons</h3>
            <p className="mb-4">Nous collectons plusieurs types d'informations pour fournir et améliorer notre service :</p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li><strong>Informations fournies par vous :</strong> Lors de votre inscription et de la création de votre profil, vous nous fournissez des données telles que votre nom, âge, genre, orientation sexuelle, photos, bio, et intentions. Toutes les communications avec d'autres utilisateurs via notre service sont également stockées.</li>
                <li><strong>Informations de localisation :</strong> Avec votre consentement, nous collectons votre géolocalisation pour vous montrer des profils à proximité. Vous pouvez désactiver cette fonction à tout moment dans les paramètres de votre appareil.</li>
                <li><strong>Informations d'utilisation :</strong> Nous enregistrons votre activité sur notre service, comme vos likes, vos filtres de recherche, la date et l'heure de vos connexions, et les fonctionnalités que vous utilisez.</li>
                <li><strong>Informations sur l'appareil :</strong> Nous collectons des informations sur votre appareil, y compris le modèle, le système d'exploitation, et les identifiants uniques.</li>
            </ul>

            <h3 className="text-lg font-bold text-white mb-3">2. Comment nous utilisons vos informations</h3>
            <p className="mb-4">Vos informations sont utilisées pour :</p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li>Créer et gérer votre compte et vous fournir notre service.</li>
                <li>Vous mettre en relation avec d'autres utilisateurs.</li>
                <li>Personnaliser votre expérience et afficher du contenu pertinent.</li>
                <li>Communiquer avec vous concernant des mises à jour, des offres ou la sécurité de votre compte.</li>
                <li>Assurer la sécurité de notre plateforme, prévenir la fraude et faire respecter nos conditions d'utilisation.</li>
                <li>Analyser l'utilisation de notre service pour l'améliorer.</li>
            </ul>

            <h3 className="text-lg font-bold text-white mb-3">3. Partage de vos informations</h3>
            <p className="mb-4">Nous ne partageons vos informations personnelles qu'aux fins suivantes :</p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li><strong>Avec d'autres utilisateurs :</strong> Votre profil (photos, nom, âge, bio, etc.) est visible par les autres membres de la communauté.</li>
                <li><strong>Avec nos prestataires de services :</strong> Nous faisons appel à des tiers pour l'hébergement des données, l'analyse, le support client et le traitement des paiements. Ils n'ont accès à vos données que pour effectuer ces tâches en notre nom.</li>
                <li><strong>Pour des raisons légales :</strong> Nous pouvons divulguer vos informations si la loi l'exige, ou pour protéger les droits, la propriété ou la sécurité de Sexe Intense, de nos utilisateurs ou du public.</li>
            </ul>

            <h3 className="text-lg font-bold text-white mb-3">4. Vos droits et contrôle</h3>
            <p className="mb-4">Vous avez le contrôle sur vos données personnelles :</p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li><strong>Accès et modification :</strong> Vous pouvez accéder et modifier les informations de votre profil à tout moment via les paramètres de votre compte.</li>
                <li><strong>Suppression de compte :</strong> Vous pouvez supprimer votre compte à tout moment. Cette action est irréversible et entraînera la suppression de votre profil et de vos messages de nos serveurs, sous réserve de nos obligations légales de conservation.</li>
            </ul>

            <h3 className="text-lg font-bold text-white mb-3">5. Sécurité des données</h3>
            <p className="mb-6">
                Nous mettons en œuvre des mesures de sécurité techniques et organisationnelles robustes pour protéger vos informations contre l'accès non autorisé, la modification, la divulgation ou la destruction. Cependant, aucune méthode de transmission sur Internet ou de stockage électronique n'est sûre à 100%.
            </p>

            <h3 className="text-lg font-bold text-white mb-3">6. Modifications de cette politique</h3>
            <p className="mb-6">
                Nous pouvons mettre à jour cette Politique de Confidentialité de temps à autre. Nous vous informerons de tout changement important en publiant la nouvelle politique sur cette page et, si nécessaire, par e-mail.
            </p>
            
            <h3 className="text-lg font-bold text-white mb-3">7. Nous contacter</h3>
            <p>
                Si vous avez des questions concernant cette Politique de Confidentialité, veuillez nous contacter à l'adresse suivante : <a href="mailto:confidentialite@rencontre-directe.com" className="text-red-500 hover:underline">confidentialite@rencontre-directe.com</a>.
            </p>
        </div>
      </div>
       <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out forwards;
        }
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

export default PrivacyPolicyModal;
