
"use client";

import React from 'react';
import Link from 'next/link';
import { useModal } from '@/context/context/ModalContext';
import { FireIcon } from '@/components/Icons';

const Footer: React.FC = () => {
  const { onOpenPrivacyModal, onOpenTermsModal, onOpenContactModal } = useModal();

  return (
    <footer className="bg-slate-950 border-t border-slate-900 pt-16 pb-8 font-sans">
      <div className="container max-w-6xl mx-auto px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-12">
          {/* Marque et Description */}
          <div className="space-y-4">
            <Link 
              href="/"
            >
              <div className="flex items-center space-x-2 group">
                <FireIcon className="w-8 h-8 p-1 bg-red-500/10 group-hover:bg-red-500/20 rounded-lg  text-red-600 group-hover:text-red-500 transition-colors" />
                <span className="text-xl font-bold text-white tracking-tight">rencontres-direct</span>
              </div>
            </Link>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              La plateforme de rencontres directe et sans tabou. Annoncez la couleur, trouvez ce que vous cherchez vraiment, sans détour.
            </p>
          </div>


          {/* Légal */}
          <div>
            <h3 className="text-white font-bold mb-4 text-lg">Légal</h3>
            <ul className="space-y-3  text-sm text-slate-400 list-none">
              <li>
                <button onClick={onOpenTermsModal} className="hover:text-red-500 cursor-pointer transition-colors text-left flex items-center group">
                 
                  Conditions d'utilisation
                </button>
              </li>
              <li>
                <button onClick={onOpenPrivacyModal} className="hover:text-red-500 cursor-pointer transition-colors text-left flex items-center group">
                  
                  Politique de confidentialité
                </button>
              </li>
            </ul>
          </div>

          {/* Aide & Support */}
          <div>
            <h3 className="text-white font-bold mb-4 text-lg">Aide</h3>
            <ul className="space-y-3 text-sm text-slate-400 ">
              <li>
                <Link href="#faq" className="hover:text-red-500 transition-colors cursor-pointer flex items-center group">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Barre inférieure */}
        <div className="border-t border-slate-900 pt-8 flex justify-center">
          <p className="text-slate-600 text-sm font-medium text-center">
            &copy; {new Date().getFullYear()} rencontres-direct. Tous droits réservés.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;