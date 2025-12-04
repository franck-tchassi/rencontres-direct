import React from 'react';
import { XMarkIcon } from '@/components/Icons';

interface TermsOfServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TermsOfServiceModal: React.FC<TermsOfServiceModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-[60] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-3xl h-[90vh] flex flex-col transform transition-all duration-300 ease-out scale-95 animate-modal-enter" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b border-slate-700 flex-shrink-0">
          <h2 className="text-xl font-bold text-white">Conditions d'Utilisation</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 md:p-8 overflow-y-auto text-slate-300">
            <p className="mb-4 text-sm text-slate-400">Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')}</p>

            <p className="mb-6">
                Ces Conditions d'Utilisation ("Conditions") régissent votre accès et votre utilisation de l'application Rencontre Directe ("Service"). Veuillez lire attentivement ces Conditions avant d'utiliser notre Service. Votre accès et votre utilisation du Service sont conditionnés par votre acceptation et votre respect de ces Conditions.
            </p>

            <h3 className="text-lg font-bold text-white mb-3">1. Éligibilité</h3>
            <p className="mb-6">
                Vous devez avoir au moins 18 ans pour créer un compte sur Rencontre Directe et utiliser le Service. En créant un compte, vous déclarez et garantissez que vous avez la capacité juridique de conclure un contrat exécutoire.
            </p>

            <h3 className="text-lg font-bold text-white mb-3">2. Votre Compte</h3>
            <p className="mb-4">
                Vous êtes responsable de la confidentialité de vos informations de connexion et de toutes les activités qui se déroulent sous votre compte. Vous acceptez de :
            </p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li>Fournir des informations exactes, à jour et complètes lors de l'inscription.</li>
                <li>Ne pas utiliser le Service à des fins illégales ou interdites.</li>
                <li>Notifier immédiatement Rencontre Directe de toute utilisation non autorisée de votre compte.</li>
            </ul>

            <h3 className="text-lg font-bold text-white mb-3">3. Abonnements et Paiements</h3>
            <p className="mb-4">
                L'accès à certaines fonctionnalités du Service nécessite un abonnement payant.
            </p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li><strong>Facturation :</strong> Les abonnements sont facturés sur une base récurrente (mensuelle). Le paiement sera débité de votre méthode de paiement au moment de la confirmation de l'achat.</li>
                <li><strong>Renouvellement automatique :</strong> Votre abonnement sera automatiquement renouvelé à la fin de chaque période, sauf si vous l'annulez au moins 24 heures avant la date de renouvellement.</li>
                <li><strong>Annulation :</strong> Vous pouvez annuler votre abonnement à tout moment via les paramètres de votre compte. L'annulation prendra effet à la fin de la période de facturation en cours.</li>
                <li><strong>Remboursements :</strong> Les paiements ne sont pas remboursables, sauf si la loi l'exige.</li>
            </ul>

            <h3 className="text-lg font-bold text-white mb-3">4. Conduite de l'utilisateur et Contenu</h3>
            <p className="mb-4">
                Vous êtes seul responsable de vos interactions avec les autres utilisateurs et du contenu que vous publiez. Vous vous engagez à ne pas :
            </p>
            <ul className="list-disc list-inside space-y-2 mb-6 pl-4 text-slate-400">
                <li>Publier du contenu illégal, haineux, menaçant, diffamatoire ou pornographique.</li>
                <li>Usurper l'identité d'une autre personne.</li>
                <li>Harceler, intimider ou menacer d'autres utilisateurs.</li>
                <li>Utiliser le Service à des fins commerciales non autorisées ou pour la sollicitation de services illégaux.</li>
                <li>Publier des informations privées ou confidentielles d'autrui sans leur consentement.</li>
            </ul>
             <p className="mb-6">
                Nous nous réservons le droit de supprimer tout contenu et de suspendre ou résilier votre compte sans préavis pour toute violation de ces règles.
            </p>
            
            <h3 className="text-lg font-bold text-white mb-3">5. Résiliation</h3>
            <p className="mb-6">
                Nous pouvons résilier ou suspendre votre accès à notre Service immédiatement, sans préavis ni responsabilité, pour quelque raison que ce soit, y compris, sans s'y limiter, si vous ne respectez pas les Conditions.
            </p>

            <h3 className="text-lg font-bold text-white mb-3">6. Limitation de Responsabilité</h3>
            <p className="mb-6">
                Le Service est fourni "TEL QUEL". Rencontre Directe ne garantit pas que le service sera ininterrompu, sécurisé ou exempt d'erreurs. En aucun cas, Rencontre Directe, ses dirigeants ou ses employés ne pourront être tenus responsables de tout dommage indirect, accidentel, spécial, consécutif ou punitif.
            </p>

            <h3 className="text-lg font-bold text-white mb-3">7. Modifications des Conditions</h3>
            <p className="mb-6">
                Nous nous réservons le droit, à notre seule discrétion, de modifier ou de remplacer ces Conditions à tout moment. Nous vous informerons des changements importants. En continuant à utiliser notre Service après l'entrée en vigueur de ces révisions, vous acceptez d'être lié par les conditions révisées.
            </p>
            
            <h3 className="text-lg font-bold text-white mb-3">8. Contact</h3>
            <p>
                Pour toute question concernant ces Conditions, veuillez nous contacter à : <a href="mailto:support@rencontre-directe.com" className="text-red-500 hover:underline">support@rencontre-directe.com</a>.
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

export default TermsOfServiceModal;
