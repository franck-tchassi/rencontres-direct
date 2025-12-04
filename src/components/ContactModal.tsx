// components/ContactModal.tsx

import React, { useState } from 'react';
import { XMarkIcon, CheckCircleIcon } from './Icons';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ContactModal: React.FC<ContactModalProps> = ({ isOpen, onClose }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Question générale');
  const [message, setMessage] = useState('');
  const [isSent, setIsSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const recipient = 'franckraulin8@gmail.com';
    const emailSubject = `[Rencontre Directe] ${subject} - de ${name || 'un visiteur'}`;
    
    let body = `Vous avez reçu un nouveau message depuis le formulaire de contact de Rencontre Directe.\n\n`;
    body += `------------------------------------------------\n`;
    body += `Nom : ${name || 'Non spécifié'}\n`;
    body += `Email de l'expéditeur : ${email}\n`;
    body += `Sujet : ${subject}\n`;
    body += `------------------------------------------------\n\n`;
    body += `Message :\n${message}`;
    
    const mailtoLink = `mailto:${recipient}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(body)}`;
    
    window.open(mailtoLink);
    
    setIsSent(true);

    // Reset form after a delay to show success message, then close modal
    setTimeout(() => {
        onClose();
        // Use a timeout to reset state after the closing animation
        setTimeout(() => {
            setIsSent(false); 
            setName('');
            setEmail('');
            setSubject('Question générale');
            setMessage('');
        }, 300);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-[60] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl w-full max-w-lg transform transition-all duration-300 ease-out scale-95 animate-modal-enter" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-5 border-b border-slate-700">
          <h2 className="text-xl font-bold text-white">Nous Contacter</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {isSent ? (
            <div className="p-8 text-center">
                 <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white">Message Envoyé !</h3>
                <p className="text-slate-400 mt-2">Votre client de messagerie devrait s'ouvrir. Merci pour votre message.</p>
            </div>
        ) : (
            <form onSubmit={handleSubmit}>
              <div className="p-6 space-y-4">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-300 mb-1">Votre nom (optionnel)</label>
                  <input type="text" id="contact-name" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 bg-slate-800 text-slate-200 rounded-lg border-2 border-slate-700 focus:border-red-500 focus:ring-0 transition" />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-300 mb-1">Votre adresse e-mail</label>
                  <input type="email" id="contact-email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full p-3 bg-slate-800 text-slate-200 rounded-lg border-2 border-slate-700 focus:border-red-500 focus:ring-0 transition" placeholder="vous@exemple.com" />
                </div>
                <div>
                  <label htmlFor="contact-subject" className="block text-sm font-medium text-slate-300 mb-1">Sujet</label>
                  <select id="contact-subject" value={subject} onChange={e => setSubject(e.target.value)} className="w-full p-3 bg-slate-800 text-slate-200 rounded-lg border-2 border-slate-700 focus:border-red-500 focus:ring-0 transition">
                    <option>Question générale</option>
                    <option>Problème de facturation</option>
                    <option>Signaler un bug</option>
                    <option>Partenariat</option>
                    <option>Presse</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="contact-message" className="block text-sm font-medium text-slate-300 mb-1">Message</label>
                  <textarea id="contact-message" value={message} onChange={e => setMessage(e.target.value)} required rows={5} className="w-full p-3 bg-slate-800 text-slate-200 rounded-lg border-2 border-slate-700 focus:border-red-500 focus:ring-0 transition" placeholder="Comment pouvons-nous vous aider ?"></textarea>
                </div>
              </div>
              <div className="bg-slate-800/50 px-6 py-4 rounded-b-2xl">
                <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-transform transform hover:scale-105">
                  Envoyer le message
                </button>
              </div>
            </form>
        )}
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

export default ContactModal;