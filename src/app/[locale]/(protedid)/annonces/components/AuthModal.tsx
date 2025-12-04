// components/AuthModal.tsx

import React, { useState } from 'react';
import { XMarkIcon, GoogleIcon, CheckCircleIcon } from '@/components/Icons';
import { useAuth } from '@/context/context/AuthContext';


interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthView = 'login' | 'signup' | 'forgot';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
  const { signIn, signUp } = useAuth();
  const [view, setView] = useState<AuthView>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');


  if (!isOpen) return null;
  
  const handleViewChange = (newView: AuthView) => {
    setView(newView);
    setEmailSent(false);
    // Clear form fields
    setName('');
    setEmail('');
    setPassword('');
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
        if (view === 'forgot') {
            // Simulate sending a reset email
            setTimeout(() => {
                setEmailSent(true);
                setIsLoading(false);
            }, 1500);
        } else if (view === 'signup') {
            // Call the new signUp function for registration
            await signUp({ name, email, password });
            onClose();
        } else {
            // Use signIn for logging in
            await signIn('credentials', { email, password });
            onClose();
        }
    } catch (error) {
        console.error("Authentication failed:", error);
        // Here you would set an error message state to display to the user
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
      case 'forgot': return emailSent ? 'Vérifiez vos e-mails' : 'Mot de passe oublié';
      case 'login':
      default:
        return 'Se connecter';
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex justify-center items-center p-4 animate-fade-in" onClick={onClose}>
      <div className="relative bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-200 rounded-2xl shadow-2xl w-full max-w-md transform transition-all duration-300 ease-out scale-95 animate-modal-enter" onClick={e => e.stopPropagation()}>
        
        <div className="text-center p-6 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">{getTitle()}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
             {view === 'login' && "Heureux de vous revoir !"}
             {view === 'signup' && "Rejoignez la communauté la plus directe."}
             {view === 'forgot' && !emailSent && "Entrez votre e-mail pour recevoir un lien."}
             {view === 'forgot' && emailSent && "Un lien de réinitialisation a été envoyé."}
          </p>
        </div>
        
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
            <XMarkIcon className="w-6 h-6" />
        </button>

        <div className="p-8">
            {view === 'forgot' && emailSent ? (
                <div className="text-center">
                    <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <p className="text-slate-600 dark:text-slate-300">
                        Si un compte est associé à cette adresse, nous avons envoyé un lien pour réinitialiser votre mot de passe.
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
                {view !== 'forgot' && (
                    <>
                    <div className="flex flex-col space-y-3 mb-6">
                        <button onClick={handleGoogleSignIn} disabled={isLoading} className="w-full flex items-center justify-center space-x-3 py-3 px-4 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors disabled:opacity-50">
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

                <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                    {view === 'signup' && (
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nom</label>
                            <input id="name" type="text" placeholder="Votre nom" required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition" />
                        </div>
                    )}
                    
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Adresse e-mail</label>
                        <input id="email" type="email" placeholder="vous@exemple.com" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition" />
                    </div>
                    
                    {view !== 'forgot' && (
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Mot de passe</label>
                            <input id="password" type="password" placeholder="••••••••" required value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-lg border-2 border-transparent focus:border-red-500 focus:ring-0 transition" />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-4 rounded-lg transition-all transform hover:scale-105 disabled:bg-red-800 disabled:cursor-wait mt-2"
                    >
                        {isLoading ? 'Chargement...' : (view === 'signup' ? "Créer mon compte" : view === 'forgot' ? "Envoyer le lien" : 'Se connecter')}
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
                    {view === 'forgot' && (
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

export default AuthModal;
