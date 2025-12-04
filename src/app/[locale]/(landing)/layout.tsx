// src/app/[locale]/(landing)/layout.tsx


"use client";

import React, { useState } from 'react';
import AuthModal from '@/components/AuthModal';
import { Toaster } from '@/components/ui/sonner';
import { AuthProvider } from '@/context/context/AuthContext';
import { ModalProvider } from '@/context/context/ModalContext';
import Header from '@/components/layout/Header';
import FeaturesSection from '@/components/layout/FeaturesSection';
import Footer from '@/components/layout/Footer';

type Props = {
  children: React.ReactNode;
}

const LandingLayoutContent = ({ children }: Props) => {
  const [isFeaturesOpen, setIsFeaturesOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    // SUPPRIMER tout backdrop-blur sur le parent
    <div className="bg-slate-950 text-white font-sans min-h-screen relative">
      
      {/* Header avec fond solide */}
      <Header 
        isFeaturesOpen={isFeaturesOpen}
        onToggleFeatures={() => setIsFeaturesOpen(!isFeaturesOpen)}
        onCloseFeatures={() => setIsFeaturesOpen(false)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />

      {/* Section des fonctionnalités */}
      <FeaturesSection
        isOpen={isFeaturesOpen}
        onClose={() => setIsFeaturesOpen(false)}
      />

      {/* Contenu principal - SANS flou */}
      <main className="relative z-10">
        {children}
      </main>

      <Footer />
      
      {/* Modale d'authentification */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />
      
      <Toaster />
    </div>
  );
}

const LandingLayout = ({ children }: Props) => {
  return (
    <AuthProvider>
      <ModalProvider>
        <LandingLayoutContent>{children}</LandingLayoutContent>
      </ModalProvider>
    </AuthProvider>
  );
}

export default LandingLayout;