// vidsnap/src/app/[locale]/(landing)/(auth)/auth/page.tsx

"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, ArrowLeft, Mail, Lock, User, Eye, EyeOff, Loader2, Shield } from 'lucide-react';
import { useAuth } from '@/context/context/AuthContext';
import { GoogleIcon, FireIcon } from '@/components/Icons';

type AuthView = 'login' | 'signup' | 'forgot' | 'verifyCode' | 'newPassword';

const AuthPage: React.FC = () => {
  const { signIn, signUp, sendResetCode, verifyResetCode, resetPassword, isLoading: authLoading } = useAuth();
  const router = useRouter();
  
  const [view, setView] = useState<AuthView>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleViewChange = (newView: AuthView) => {
    setView(newView);
    setEmailSent(false);
    setMessage('');
    setError('');
    setName('');
    setEmail('');
    setPassword('');
    setCode('');
    setNewPassword('');
    setShowPassword(false);
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      if (view === 'forgot') {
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
            setView('login');
          }, 2000);
        } else {
          setError(result.message);
        }
      } else if (view === 'signup') {
        await signUp({ name, email, password });
      } else {
        await signIn('credentials', { email, password });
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
  }

  const getTitle = () => {
    switch (view) {
      case 'signup': return 'Créer un compte';
      case 'forgot': return 'Mot de passe oublié';
      case 'verifyCode': return 'Vérification';
      case 'newPassword': return 'Nouveau mot de passe';
      case 'login':
      default:
        return 'Bon retour';
    }
  };

  const getSubtitle = () => {
    switch (view) {
      case 'signup': return 'Rejoignez la communauté sans tabou.';
      case 'forgot': return 'Entrez votre email pour recevoir un code.';
      case 'verifyCode': return 'Entrez le code reçu par email';
      case 'newPassword': return 'Choisissez votre nouveau mot de passe';
      case 'login': return 'Connectez-vous pour continuer.';
      default: return '';
    }
  };

  const isFormLoading = isLoading || authLoading;

  return (
    <div className="min-h-screen bg-slate-950 flex">
      
      {/* Left Side - Form Area */}
      <div className="flex-1 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-20 xl:px-24 relative z-10">
        
        {/* Mobile Background Decoration */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-red-900/20 via-slate-950 to-slate-950 lg:hidden -z-10"></div>

        <div className="mx-auto w-full max-w-sm lg:w-96">
          
          {/* Header / Logo */}
          <div className="mb-8">
            <Link href="/" className="inline-flex items-center space-x-2 group mb-8">
               <div className="p-2 bg-slate-900 rounded-xl border border-slate-800 group-hover:border-red-500/50 transition-colors">
                 <ArrowLeft className="w-5 h-5 text-slate-400 group-hover:text-white" />
               </div>
               <span className="text-sm font-medium text-slate-400 group-hover:text-white transition-colors">Retour à l'accueil</span>
            </Link>

            <div className="flex items-center space-x-3 mb-6">
                <div className="p-3 bg-red-500/10 rounded-2xl">
                    <FireIcon className="w-8 h-8 text-red-500" />
                </div>
                <span className="text-2xl font-bold text-white">rencontres-direct</span>
            </div>

            <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
              {getTitle()}
            </h2>
            <p className="mt-3 text-slate-400">
              {emailSent && view === 'newPassword' ? 'Mot de passe réinitialisé !' : getSubtitle()}
            </p>
          </div>

          {/* Content */}
          {view === 'newPassword' && emailSent ? (
            <div className="bg-slate-900/50 border border-green-500/20 rounded-2xl p-8 text-center animate-fade-in">
              <div className="w-16 h-16 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-green-500" />
              </div>
              <h3 className="text-white font-semibold mb-2">Mot de passe réinitialisé !</h3>
              <p className="text-slate-400 text-sm mb-6">
                Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.
              </p>
              <button
                onClick={() => handleViewChange('login')}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-xl transition-all"
              >
                Se connecter
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              
              {/* Social Login */}
              {view === 'login' && (
                <>
                  <button 
                    onClick={handleGoogleSignIn} 
                    disabled={isFormLoading}
                    className="w-full flex cursor-pointer items-center justify-center space-x-3 py-3.5 px-4 rounded-xl bg-slate-900 border border-slate-800 text-white font-medium hover:bg-slate-800 hover:border-slate-700 transition-all disabled:opacity-50 group"
                  >
                    <GoogleIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                    <span>Continuer avec Google</span>
                  </button>

                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-slate-800"></div>
                    <span className="flex-shrink mx-4 text-slate-600 text-xs uppercase font-bold tracking-wider">Ou par email</span>
                    <div className="flex-grow border-t border-slate-800"></div>
                  </div>
                </>
              )}

              {/* Messages et erreurs */}
              {message && (
                <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
                  <p className="text-blue-400 text-sm">{message}</p>
                </div>
              )}

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-5">
                {view === 'signup' && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-slate-500" />
                    </div>
                    <input 
                      id="name" 
                      type="text" 
                      placeholder="Votre nom" 
                      required 
                      value={name} 
                      onChange={e => setName(e.target.value)}
                      className="block w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all"
                    />
                  </div>
                )}
                
                {(view === 'login' || view === 'signup' || view === 'forgot') && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Mail className="h-5 w-5 text-slate-500" />
                    </div>
                    <input 
                        id="email" 
                        type="email" 
                        placeholder="adresse@email.com" 
                        required 
                        value={email} 
                        onChange={e => setEmail(e.target.value)}
                        className="block w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all"
                    />
                  </div>
                )}
                
                {view === 'verifyCode' && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Shield className="h-5 w-5 text-slate-500" />
                    </div>
                    <input 
                      id="code" 
                      type="text" 
                      placeholder="Code à 6 chiffres" 
                      required 
                      value={code} 
                      onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      maxLength={6}
                      className="block w-full pl-11 pr-4 py-3.5 bg-slate-900/50 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all text-center text-lg tracking-widest"
                    />
                  </div>
                )}
                
                {(view === 'login' || view === 'signup' || view === 'newPassword') && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-slate-500" />
                    </div>
                    <input 
                      id="password" 
                      type={view === 'login' || view === 'signup' ? (showPassword ? "text" : "password") : "password"}
                      placeholder={view === 'newPassword' ? "Nouveau mot de passe" : "Mot de passe"} 
                      required 
                      value={view === 'newPassword' ? newPassword : password} 
                      onChange={e => view === 'newPassword' ? setNewPassword(e.target.value) : setPassword(e.target.value)}
                      className="block w-full pl-11 pr-11 py-3.5 bg-slate-900/50 border border-slate-800 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50 focus:border-red-500 transition-all"
                    />
                    {(view === 'login' || view === 'signup') && (
                      <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute cursor-pointer inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-slate-300 focus:outline-none"
                      >
                          {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-2">
                    <button
                    type="submit"
                    disabled={isFormLoading}
                    className="w-full flex cursor-pointer items-center justify-center py-3.5 px-4 rounded-xl text-white font-bold bg-gradient-to-r from-red-600 to-red-500 hover:from-red-500 hover:to-red-400 shadow-lg shadow-red-900/20 transition-all transform active:scale-[0.98] disabled:opacity-70 disabled:cursor-wait disabled:transform-none"
                    >
                    {isFormLoading ? (
                        <>
                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                            Traitement...
                        </>
                    ) : (
                        view === 'signup' ? "Créer mon compte" : 
                        view === 'forgot' ? "Envoyer le code" :
                        view === 'verifyCode' ? "Vérifier le code" :
                        view === 'newPassword' ? "Réinitialiser le mot de passe" : 
                        'Se connecter'
                    )}
                    </button>
                </div>
              </form>

              {/* Footer Links */}
              <div className="text-center space-y-4 pt-4">
                {view === 'login' && (
                  <>
                    <p className="text-slate-400 text-sm">
                      Pas encore de compte ?{' '}
                      <button 
                        onClick={() => handleViewChange('signup')} 
                        className="font-bold cursor-pointer text-red-500 hover:text-red-400 transition-colors hover:underline decoration-2 underline-offset-4"
                      >
                        S'inscrire gratuitement
                      </button>
                    </p>
                    <button 
                      onClick={() => handleViewChange('forgot')} 
                      className="text-sm text-slate-500 cursor-pointer hover:text-slate-300 transition-colors"
                    >
                      Mot de passe oublié ?
                    </button>
                  </>
                )}
                {view === 'signup' && (
                  <p className="text-slate-400 text-sm">
                    Vous avez déjà un compte ?{' '}
                    <button 
                      onClick={() => handleViewChange('login')} 
                      className="font-bold text-red-500 cursor-pointer hover:text-red-400 transition-colors hover:underline decoration-2 underline-offset-4"
                    >
                      Se connecter
                    </button>
                  </p>
                )}
                {(view === 'forgot' || view === 'verifyCode' || view === 'newPassword') && (
                  <button 
                    onClick={() => handleViewChange('login')} 
                    className="text-sm font-medium cursor-pointer text-slate-400 hover:text-white flex items-center justify-center mx-auto space-x-2 transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Retour à la connexion</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Side - Visual Area (Desktop) */}
      <div className="hidden lg:block relative w-0 flex-1 bg-slate-900 overflow-hidden">
        {/* Decorative Background */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-950 to-slate-950"></div>
        <div className="absolute inset-0 bg-grid-slate-800/[0.2] [mask-image:linear-gradient(to_bottom,white_0%,transparent_100%)]"></div>
        
        {/* Blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-[128px] animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[128px] animate-pulse delay-1000"></div>

        <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center z-10">
            <div className="max-w-lg space-y-8">
                <div className="relative">
                    {/* Card visual styling */}
                    <div className="absolute -inset-1 bg-gradient-to-r from-red-500 to-pink-600 rounded-2xl blur opacity-30"></div>
                    <div className="relative bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
                        <div className="flex justify-center mb-6">
                            <div className="flex -space-x-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <img key={i} className="w-12 h-12 rounded-full border-2 border-slate-900" src={`https://picsum.photos/seed/${i+10}/100`} alt={`User ${i}`} />
                                ))}
                                <div className="w-12 h-12 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-xs font-bold text-white">
                                    +2k
                                </div>
                            </div>
                        </div>
                        <blockquote className="text-xl font-medium text-white mb-4">
                            "Enfin une application où l'on sait à quoi s'attendre. Les rencontres sont directes, respectueuses et sans perte de temps."
                        </blockquote>
                        <div className="font-bold text-red-500">Alexandre, Membre depuis 2025</div>
                    </div>
                </div>
                
                <div>
                    <h3 className="text-2xl font-bold text-white mb-2">Rejoignez l'élite</h3>
                    <p className="text-slate-400">
                        Une communauté vérifiée qui partage vos envies.
                        <br />Sécurité maximale, discrétion assurée.
                    </p>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;