// vidsnap/src/components/Header.tsx

"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { Menu, ChevronDown, X } from 'lucide-react';
import { FireIcon, UserCircleIcon } from '@/components/Icons';

interface HeaderProps {
  isFeaturesOpen: boolean;
  onToggleFeatures: () => void;
  onCloseFeatures: () => void;
  onOpenAuthModal: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  isFeaturesOpen, 
  onToggleFeatures,
  onCloseFeatures,
  onOpenAuthModal
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLinkClick = () => {
    onCloseFeatures();
    setIsMobileMenuOpen(false);
  };

  const handleAuthClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onCloseFeatures();
    setIsMobileMenuOpen(false);
    onOpenAuthModal();
  };

  const handleFeaturesClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFeatures();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950"> {/* SUPPRIMÉ toute transparence */}
      <div className="container max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo à gauche */}
        <Link 
          href="/" 
          className="flex items-center space-x-2 group z-50 relative flex-shrink-0" 
          onClick={handleLinkClick}
        >
          <div className="bg-red-500/10 p-1.5 rounded-lg group-hover:bg-red-500/20 transition-colors">
             <FireIcon className="h-6 w-6 text-red-600 group-hover:text-red-500 transition-colors" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight group-hover:text-slate-200 transition-colors">rencontres-direct</span>
        </Link>

        {/* Navigation centrée */}
        <nav className="hidden md:flex items-center justify-center space-x-1 flex-1 mx-8">
          <button 
            onClick={handleFeaturesClick}
            className={`group inline-flex items-center px-4 py-2 text-sm font-medium rounded-full transition-all duration-200 ${
              isFeaturesOpen 
                ? 'text-white bg-slate-800' 
                : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
            }`}
          >
            <span>Fonctionnalités</span>
            <ChevronDown 
              className={`ml-1.5 h-4 w-4 transition-transform duration-300 ${
                isFeaturesOpen ? 'rotate-180 text-red-500' : 'text-slate-500 group-hover:text-slate-300'
              }`} 
            />
          </button>
          
          <Link 
            href="#pricing" 
            onClick={handleLinkClick}
            className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-full transition-all duration-200"
          >
            Tarifs
          </Link>
        </nav>

        {/* Bouton de connexion à droite */}
        <div className="hidden md:flex items-center z-50 relative flex-shrink-0">
          <Link href={"/auth"}>
            <button 
              className="bg-white cursor-pointer text-slate-900 hover:bg-slate-200 font-bold py-2 px-5 rounded-full transition-all duration-300 transform hover:-translate-y-0.5 flex items-center shadow-lg shadow-white/5 text-sm"
            >
              <UserCircleIcon className="w-4 h-4 mr-2" />
              Se connecter
            </button>
          </Link>
        </div>

        {/* Bouton de menu mobile */}
        <div className="md:hidden z-50 relative flex-shrink-0">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              setIsMobileMenuOpen(!isMobileMenuOpen);
              if (isFeaturesOpen) onCloseFeatures();
            }} 
            className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="md:hidden bg-slate-950 border-t border-slate-800 absolute w-full left-0 top-16 py-4 px-4 animate-fade-in shadow-2xl h-[calc(100vh-4rem)] overflow-y-auto z-40">
          <nav className="flex flex-col space-y-2">
            <button 
              onClick={(e) => { 
                handleFeaturesClick(e); 
                setIsMobileMenuOpen(false); 
              }} 
              className="flex items-center justify-between w-full px-4 py-3 text-left text-slate-300 hover:text-white hover:bg-slate-900 rounded-xl transition-colors"
            >
              <span className="font-medium text-lg">Fonctionnalités</span>
              <ChevronDown className={`w-5 h-5 transition-transform ${isFeaturesOpen ? 'rotate-180 text-red-500' : ''}`} />
            </button>
            <Link 
              href="#pricing" 
              onClick={() => setIsMobileMenuOpen(false)} 
              className="px-4 py-3 text-slate-300 hover:text-white hover:bg-slate-900 rounded-xl transition-colors font-medium text-lg block"
            >
              Tarifs
            </Link>
            <div className="h-px bg-slate-800 my-2 mx-4"></div>
            
            <Link href={"/auth"}>
              <button 
                className="w-full bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 text-white py-3.5 rounded-xl font-bold shadow-lg shadow-red-900/20 flex items-center justify-center text-lg mt-2"
              >
                <UserCircleIcon className="w-5 h-5 mr-2" />
                Se connecter
              </button>
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;