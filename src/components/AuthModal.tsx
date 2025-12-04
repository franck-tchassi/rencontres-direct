// vidsnap/src/components/AuthModal.tsx

"use client";

import React, { useState } from 'react';
import { X, CheckCircle, Shield } from 'lucide-react';
import { useAuth } from '@/context/context/AuthContext';
import { GoogleIcon } from './Icons';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthView = 'login' | 'signup' | 'forgot' | 'verifyCode' | 'newPassword';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signUp, sendResetCode, verifyResetCode, resetPassword, isLoading: authLoading } = useAuth();
  const [view, setView] = useState<AuthView>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;
  
  const handleViewChange = (newView: AuthView) => {
    setView(newView);
    setEmailSent(false);
    setMessage('');
    setError('');
    // Clear form fields
    setName('');
    setEmail('');
    setPassword('');
    setCode('');
    setNewPassword('');
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (view === 'forgot') {
        // Utiliser la vraie API
        const result = await sendResetCode(email);
        if (result.success) {
          setMessage(result.message);
          setView('verifyCode');
        } else {
          setError(result.message);
        }
      } else if (view === 'verifyCode') {
        const result = await verifyResetCode(email, code);
        if (result.success) {
          setView('newPassword');
        } else {
          setError(result.message);
        }
      } else if (view === 'newPassword') {
        const result = await resetPassword(email, code, newPassword);
        if (result.success) {
          setEmailSent(true);
          setTimeout(() => {
            onClose();
            setView('login');
          }, 2000);
        } else {
          setError(result.message);
        }
      } else if (view === 'signup') {
        await signUp({ name, email, password });
        onClose();
      } else {
        await signIn('credentials', { email, password });
        onClose();
      }
    } catch (error) {
      console.error("Authentication failed:", error);
      setError('Une erreur est survenue');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    await signIn('google');
    onClose();
  }

  const getTitle = () => {
    switch (view) {
      case 'signup': return 'Créer un compte';
      case 'forgot': return 'Mot de passe oublié';
      case 'verifyCode': return 'Vérification';
      case 'newPassword': return 'Nouveau mot de passe';
      case 'login':
      default:
        return 'Se connecter';
    }
  };

  const getSubtitle = () => {
    switch (view) {
      case 'signup': return 'Rejoignez la communauté la plus directe.';
      case 'forgot': return 'Entrez votre email pour recevoir un code.';
      case 'verifyCode': return 'Entrez le code reçu par email';
      case 'newPassword': return 'Choisissez votre nouveau mot de passe';
      case 'login': return 'Heureux de vous revoir !';
      default: return '';
    }
  };

  const isFormLoading = isLoading || authLoading;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="relative bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 ease-out scale-95 animate-modal-enter" onClick={e => e.stopPropagation()}>
        
        <div className="text-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{getTitle()}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {getSubtitle()}
          </p>
        </div>
        
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <X className="w-6 h-6" />
        </button>

        <div className="p-8">
            {view === 'newPassword' && emailSent ? (
                <div className="text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-300">
                        Mot de passe réinitialisé avec succès !
                    </p>
                    <button
                        onClick={onClose}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-all mt-6"
                    >
                        Fermer
                    </button>
                </div>
            ) : (
            <>
                {view === 'login' && (
                    <>
                    <div className="flex flex-col space-y-3 mb-6">
                        <button onClick={handleGoogleSignIn} disabled={isFormLoading} className="w-full flex items-center justify-center space-x-3 py-3 px-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50">
                            <GoogleIcon />
                            <span>Continuer avec Google</span>
                        </button>
                    </div>

                    <div className="relative flex py-2 items-center">
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                        <span className="flex-shrink mx-4 text-slate-400 dark:text-slate-500 text-xs uppercase font-semibold">Ou par e-mail</span>
                        <div className="flex-grow border-t border-slate-200 dark:border-slate-700"></div>
                    </div>
                    </>
                )}

                {/* Messages et erreurs */}
                {message && (
                  <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-3 mb-4">
                    <p className="text-blue-400 text-sm">{message}</p>
                  </div>
                )}

                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4">
                    <p className="text-red-400 text-sm">{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    {view === 'signup' && (
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nom</label>
                            <input id="name" type="text" placeholder="Votre nom" required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition" />
                        </div>
                    )}
                    
                    {(view === 'login' || view === 'signup' || view === 'forgot') && (
                      <div>
                          <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Adresse e-mail</label>
                          <input id="email" type="email" placeholder="vous@exemple.com" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition" />
                      </div>
                    )}
                    
                    {view === 'verifyCode' && (
                      <div>
                          <label htmlFor="code" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Code de vérification</label>
                          <div className="relative">
                            <Shield className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500 w-5 h-5" />
                            <input 
                              id="code" 
                              type="text" 
                              placeholder="000000" 
                              required 
                              value={code} 
                              onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                              maxLength={6}
                              className="w-full pl-11 pr-4 p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition text-center text-lg tracking-widest"
                            />
                          </div>
                      </div>
                    )}
                    
                    {(view === 'login' || view === 'signup' || view === 'newPassword') && (
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                              {view === 'newPassword' ? 'Nouveau mot de passe' : 'Mot de passe'}
                            </label>
                            <input 
                              id="password" 
                              type="password" 
                              placeholder={view === 'newPassword' ? "Votre nouveau mot de passe" : "••••••••"} 
                              required 
                              value={view === 'newPassword' ? newPassword : password} 
                              onChange={e => view === 'newPassword' ? setNewPassword(e.target.value) : setPassword(e.target.value)} 
                              className="w-full p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition" 
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isFormLoading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 disabled:bg-red-800 disabled:cursor-wait mt-2"
                    >
                        {isFormLoading ? 'Chargement...' : 
                         view === 'signup' ? "Créer mon compte" : 
                         view === 'forgot' ? "Envoyer le code" :
                         view === 'verifyCode' ? "Vérifier le code" :
                         view === 'newPassword' ? "Réinitialiser le mot de passe" : 
                         'Se connecter'}
                    </button>
                </form>

                <div className="text-center mt-6 text-sm">
                    {view === 'login' && (
                        <>
                            <p className="text-slate-500 dark:text-slate-400">
                                Pas encore de compte ?{' '}
                                <button onClick={() => handleViewChange('signup')} className="font-semibold text-red-600 hover:text-red-500 transition-colors">S'inscrire</button>
                            </p>
                            <button onClick={() => handleViewChange('forgot')} className="mt-2 text-slate-500 dark:text-slate-400 hover:text-red-500 transition-colors">Mot de passe oublié ?</button>
                        </>
                    )}
                    {view === 'signup' && (
                        <p className="text-slate-500 dark:text-slate-400">
                            Vous avez déjà un compte ?{' '}
                            <button onClick={() => handleViewChange('login')} className="font-semibold text-red-600 hover:text-red-500 transition-colors">Se connecter</button>
                        </p>
                    )}
                    {(view === 'forgot' || view === 'verifyCode' || view === 'newPassword') && (
                        <p className="text-slate-500 dark:text-slate-400">
                            Retour à la{' '}
                            <button onClick={() => handleViewChange('login')} className="font-semibold text-red-600 hover:text-red-500 transition-colors">connexion</button>
                        </p>
                    )}
                </div>
            </>
            )}
        </div>
      </div>
    </div>
  );
};

export default AuthModal;