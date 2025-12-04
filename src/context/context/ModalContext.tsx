// vidsnap/src/context/context/ModalContext.tsx


"use client";

import React, { createContext, useContext } from 'react';

interface ModalContextType {
  onOpenPrivacyModal: () => void;
  onOpenTermsModal: () => void;
  onOpenContactModal: () => void;
}

const ModalContext = createContext<ModalContextType | undefined>(undefined);

export const ModalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = React.useState(false);
  const [isTermsModalOpen, setIsTermsModalOpen] = React.useState(false);
  const [isContactModalOpen, setIsContactModalOpen] = React.useState(false);

  const value = {
    onOpenPrivacyModal: () => setIsPrivacyModalOpen(true),
    onOpenTermsModal: () => setIsTermsModalOpen(true),
    onOpenContactModal: () => setIsContactModalOpen(true),
  };

  return (
    <ModalContext.Provider value={value}>
      {children}
      
      {isPrivacyModalOpen && (
        <PrivacyPolicyModal
          isOpen={isPrivacyModalOpen}
          onClose={() => setIsPrivacyModalOpen(false)}
        />
      )}
      {isTermsModalOpen && (
        <TermsOfServiceModal
          isOpen={isTermsModalOpen}
          onClose={() => setIsTermsModalOpen(false)}
        />
      )}
      {isContactModalOpen && (
        <ContactModal
          isOpen={isContactModalOpen}
          onClose={() => setIsContactModalOpen(false)}
        />
      )}
    </ModalContext.Provider>
  );
};

export const useModal = () => {
  const context = useContext(ModalContext);
  if (context === undefined) {
    throw new Error('useModal must be used within a ModalProvider');
  }
  return context;
};

// Import necessary components for the modals
import PrivacyPolicyModal from '@/components/PrivacyPolicyModal';
import TermsOfServiceModal from '@/components/TermsOfServiceModal';
import ContactModal from '@/components/ContactModal';