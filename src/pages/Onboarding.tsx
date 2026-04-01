import React, { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { auth, googleProvider, signInWithPopup, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile as updateFirebaseProfile, getAdditionalUserInfo, sendPasswordResetEmail } from '../firebase';
import { Camera, Mail, Lock, User, Calendar, Ruler, Weight, CheckCircle2, Chrome, UserCircle2, ChevronRight, ChevronLeft, ArrowLeft, Trash2, Volume2, VolumeX } from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { useSoundContext } from '../context/SoundContext';
import Logo from '../assets/logo.svg?url';
import LogoSplash from '../assets/logo-v.svg?url';
import GoogleIcon from '../assets/google.svg?url';

import { triggerHaptic } from '../utils/haptic';

const ONBOARDING_SLIDES = [
  {
    title: "Bem-vindo ao FitRoutine!",
    subtitle: "Sua jornada completa de saúde física e mental em um só lugar.",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1920&auto=format&fit=crop",
    mode: 'neutral'
  },
  {
    title: "Treine onde Estiver",
    subtitle: "Com o Modo Físico, escolha entre treinos focados para fazer em casa ou rotinas completas para a academia.",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1920&auto=format&fit=crop",
    mode: 'physical'
  },
  {
    title: "Encontre seu Equilíbrio",
    subtitle: "Com o Modo Mental, você tem acesso a meditações guiadas, diário de gratidão e técnicas de respiração para sua paz interior.",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1920&auto=format&fit=crop",
    mode: 'mental'
  },
  {
    title: "Nutrição Inteligente",
    subtitle: "Registre suas refeições e monitore sua hidratação para atingir seus objetivos.",
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?q=80&w=1920&auto=format&fit=crop",
    mode: 'physical'
  },
  {
    title: "Evolua seu Nível",
    subtitle: "Ganhe XP, suba de nível e mantenha-se motivado com nosso sistema de gamificação.",
    image: "https://images.unsplash.com/photo-1574680178050-55c6a6a96e0a?q=80&w=1920&auto=format&fit=crop",
    mode: 'neutral'
  }
];

// Helper to get color based on mode
const getModeColor = (mode: string, index: number) => {
  // Bem-vindo (0): Gradient
  if (index === 0) return 'bg-gradient-to-r from-[#1d4ed8] to-[#f97316]';
  
  // Laranja: Treine onde Estiver (1), Nutrição (3), Evolua (4)
  if (index === 1 || index === 3 || index === 4) return 'bg-gradient-to-r from-[#f97316] to-[#f97316]';
  
  // Azul: Encontre seu Equilíbrio (2)
  if (index === 2) return 'bg-gradient-to-r from-[#3b82f6] to-[#3b82f6]';
  
  // Default fallback
  return 'bg-gradient-to-r from-[#f97316] to-[#f97316]';
};

// Helper to get SVG colors based on mode
const getLogoColors = (mode: string, index: number) => {
  if (index === 0) return { color1: '#1d4ed8', color2: '#f97316' };
  if (index === 2) return { color1: '#3b82f6', color2: '#3b82f6' };
  if (index === 4) return { color1: '#f97316', color2: '#f97316' };

  switch (mode) {
    case 'physical': return { color1: '#c2410c', color2: '#f97316' };
    case 'mental': return { color1: '#1d4ed8', color2: '#3b82f6' };
    default: return { color1: '#FFFFFF', color2: '#a8d55a' };
  }
};

export function Onboarding({ onComplete }: { onComplete?: () => void }) {
  const { updateState, user, state, isDataLoaded, setError: setGlobalError } = useAppContext();
  const { playSound, isSoundEnabled, toggleSound } = useSoundContext();
  const [mode, setMode] = useState<'welcome' | 'choice' | 'login' | 'signup' | 'forgot-password'>('welcome');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Carousel Logic
  useEffect(() => {
    if (mode !== 'welcome' || isPaused) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % ONBOARDING_SLIDES.length);
    }, 8000);

    return () => clearInterval(timer);
  }, [mode, isPaused]);

  useEffect(() => {
    // If user is already authenticated but onboarding is shown,
    // it means they haven't completed their profile.
    if (user && mode !== 'signup' && !state.name && isDataLoaded) {
      setMode('signup');
      // If user came from Google, skip step 1 (email/password)
      setStep(user.providerData.some(p => p.providerId === 'google.com') ? 2 : 1);
      if (user.displayName && !name) setName(user.displayName);
      if (user.photoURL && !photoBase64) setPhotoBase64(user.photoURL);
    }
  }, [user, mode, name, photoBase64, state.name, isDataLoaded]);

  const handleSwipe = (direction: number) => {
    setIsPaused(true);
    if (direction > 0) {
      setCurrentSlide((prev) => (prev + 1) % ONBOARDING_SLIDES.length);
    } else {
      setCurrentSlide((prev) => (prev - 1 + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length);
    }
    // Resume after 10s of inactivity
    setTimeout(() => setIsPaused(false), 10000);
  };

  const formatHeight = (val: string) => {
    let v = val.replace(',', '.');
    if (v.length === 3 && !v.includes('.')) {
      v = v[0] + '.' + v.slice(1);
    }
    const num = parseFloat(v);
    if (num > 3) return (num / 100).toString();
    return v;
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 200;
          const MAX_HEIGHT = 200;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          setPhotoBase64(canvas.toDataURL('image/jpeg', 0.7));
        };
        img.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      await signInWithPopup(auth, googleProvider);
      if (onComplete) onComplete();
    } catch (err: any) {
      console.error('Google login error:', err);
      let friendlyMessage = 'Erro ao fazer login com Google. Tente novamente.';
      if (err.code === 'auth/popup-closed-by-user') {
        friendlyMessage = 'O login foi cancelado.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'Erro de conexão. Verifique sua internet.';
      }
      setGlobalError(friendlyMessage);
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await sendPasswordResetEmail(auth, email);
      setResetEmailSent(true);
      setIsLoading(false);
    } catch (err: any) {
      console.error('Password reset error:', err);
      let friendlyMessage = 'Erro ao enviar email de recuperação.';
      if (err.code === 'auth/user-not-found') {
        friendlyMessage = 'Usuário não encontrado.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'Email inválido.';
      }
      setGlobalError(friendlyMessage);
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      if (onComplete) onComplete();
    } catch (err: any) {
      console.error('Email login error:', err);
      let friendlyMessage = 'Erro ao fazer login. Verifique seu email e senha.';
      if (err.code === 'auth/wrong-password') {
        friendlyMessage = 'Senha incorreta.';
      } else if (err.code === 'auth/user-not-found') {
        friendlyMessage = 'Usuário não encontrado.';
      }
      setGlobalError(friendlyMessage);
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      triggerHaptic('success');
      setIsLoading(true);
      
      if (!auth.currentUser) {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      
      // Update profile
      if (auth.currentUser) {
        await updateFirebaseProfile(auth.currentUser, {
          displayName: name,
          photoURL: photoBase64 || null
        });
      }

      const h = parseFloat(formatHeight(height));
      const w = parseFloat(weight);
      const tw = parseFloat(targetWeight);
      
      updateState({
        name,
        dob,
        height: h,
        weight: w,
        weightGoal: tw,
        experienceLevel,
        gender,
        startDate: new Date().toISOString().split('T')[0],
        photoURL: photoBase64 || ''
      });

      if (onComplete) onComplete();
    } catch (err: any) {
      console.error('Signup error:', err);
      let friendlyMessage = 'Erro ao criar conta.';
      if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'Este email já está em uso.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = 'A senha é muito fraca.';
      } else if (err.code === 'auth/invalid-email') {
        friendlyMessage = 'Email inválido.';
      }
      setGlobalError(friendlyMessage);
      setIsLoading(false);
    }
  };

  const nextStep = () => {
    triggerHaptic('light');
    playSound('UI');
    setStep(prev => prev + 1);
  };
  const prevStep = () => {
    triggerHaptic('light');
    playSound('UI');
    setStep(prev => prev - 1);
  };

  const renderContent = () => {
    if (mode === 'welcome') {
      return (
        <div className="space-y-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentSlide}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="space-y-4 lg:hidden"
              style={{ willChange: 'transform, opacity', transform: 'translateZ(0)' }}
            >
              <h1 className="text-3xl sm:text-4xl font-serif font-black text-white leading-[1.1] tracking-tight">
                {ONBOARDING_SLIDES[currentSlide].title}
              </h1>
              <p className="text-base sm:text-lg text-white/80 font-medium leading-relaxed">
                {ONBOARDING_SLIDES[currentSlide].subtitle}
              </p>
            </motion.div>
          </AnimatePresence>

          <div className="flex gap-2 lg:hidden">
            {ONBOARDING_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  playSound('UI');
                  setCurrentSlide(i);
                  setIsPaused(true);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-500",
                  currentSlide === i ? cn("w-8", getModeColor(ONBOARDING_SLIDES[i].mode, i)) : "w-1.5 bg-white/30"
                )}
              />
            ))}
          </div>

          <div className="space-y-4 pt-4 lg:pt-8">
            <button
              onClick={() => {
                playSound('UI');
                setMode('choice');
              }}
              className={cn(
                "w-full text-dk py-4 lg:py-5 rounded-full font-black text-sm lg:text-base uppercase tracking-widest transition-all duration-500 shadow-xl active:scale-95 hover:scale-[1.02] hover:shadow-2xl", 
                getModeColor(ONBOARDING_SLIDES[currentSlide].mode, currentSlide)
              )}
            >
              Começar
            </button>
            <button
              onClick={() => {
                playSound('UI');
                setMode('login');
              }}
              className="w-full bg-white/10 backdrop-blur-md text-white py-4 lg:py-5 rounded-full font-bold text-sm lg:text-base hover:bg-white/20 transition-all duration-500 active:scale-95 border border-white/10 hover:border-white/30"
            >
              Entrar
            </button>
          </div>
        </div>
      );
    }

    if (mode === 'choice') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 lg:bg-white/5 lg:backdrop-blur-xl lg:p-10 lg:rounded-[40px] lg:border lg:border-white/10"
        >
          <div className="text-center mb-8">
            <p className="text-white/60 text-sm mt-2">Escolha como deseja continuar</p>
          </div>

          <div className="space-y-4">
            <button 
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full bg-white text-gray-700 py-4 rounded-full font-bold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-3 disabled:opacity-50 border border-gray-200 shadow-sm"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              Continuar com Google
            </button>
            
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-white/30 text-[10px] font-bold uppercase tracking-widest">OU</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>

            <button 
              onClick={() => setMode('login')}
              className="w-full bg-white/10 backdrop-blur-md text-white py-4 rounded-full font-bold text-sm hover:bg-white/20 transition-all border border-white/10"
            >
              Entrar com Email
            </button>
            <button 
              onClick={() => {
                setMode('signup');
                setStep(1);
              }}
              className={cn("w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg", getModeColor('neutral', 0))}
            >
              Criar Nova Conta
            </button>
          </div>
          <button 
            onClick={() => {
              if (user) {
                signOut(auth);
              }
              setMode('welcome');
            }}
            className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest mt-4 hover:text-white transition-colors"
          >
            Voltar ao início
          </button>
        </motion.div>
      );
    }

    if (mode === 'login') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6 lg:bg-white/5 lg:backdrop-blur-xl lg:p-10 lg:rounded-[40px] lg:border lg:border-white/10"
        >
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-black text-white tracking-tight">Bem-vindo de volta</h2>
            <p className="text-white/60 text-sm mt-2">Entre com seus dados para continuar</p>
          </div>

          <div className="space-y-4 mb-6">
            <button 
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full bg-white text-gray-700 py-4 rounded-full font-bold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-3 disabled:opacity-50 border border-gray-200 shadow-sm"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
              Continuar com Google
            </button>
            
            <div className="relative flex items-center py-2">
              <div className="flex-grow border-t border-white/10"></div>
              <span className="flex-shrink-0 mx-4 text-white/30 text-[10px] font-bold uppercase tracking-widest">OU</span>
              <div className="flex-grow border-t border-white/10"></div>
            </div>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                placeholder="seu@email.com"
                required 
              />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center ml-4">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Senha</label>
                <button 
                  type="button" 
                  onClick={() => setMode('forgot-password')}
                  className="text-[10px] font-bold text-gl uppercase tracking-widest hover:text-white transition-colors"
                >
                  Esqueceu a senha?
                </button>
              </div>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                placeholder="••••••••"
                required 
              />
            </div>
            
            <div className="pt-4 space-y-4">
              <button 
                type="submit" 
                disabled={isLoading || !email || !password} 
                className="w-full bg-gl text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest hover:bg-gl/80 transition-all shadow-lg disabled:opacity-50"
              >
                {isLoading ? 'Entrando...' : 'Entrar'}
              </button>
              <button 
                type="button" 
                onClick={() => setMode('choice')} 
                className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors"
              >
                Voltar
              </button>
            </div>
          </form>
        </motion.div>
      );
    }

    if (mode === 'forgot-password') {
      return (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gl/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20">
              <Mail className="text-gl w-8 h-8" />
            </div>
            <h2 className="text-3xl font-serif font-black text-white tracking-tight">Recuperar Senha</h2>
            <p className="text-white/60 text-sm mt-2">
              {resetEmailSent 
                ? 'Email enviado! Verifique sua caixa de entrada.' 
                : 'Enviaremos um link para você redefinir sua senha.'}
            </p>
          </div>

          {!resetEmailSent ? (
            <form onSubmit={handleForgotPassword} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                  placeholder="seu@email.com"
                  required 
                />
              </div>
              
              <div className="pt-4 space-y-4">
                <button 
                  type="submit" 
                  disabled={isLoading || !email} 
                  className="w-full bg-gl text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest hover:bg-gl/80 transition-all shadow-lg disabled:opacity-50"
                >
                  {isLoading ? 'Enviando...' : 'Enviar Link'}
                </button>
                <button 
                  type="button" 
                  onClick={() => setMode('login')} 
                  className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors flex items-center justify-center gap-2"
                >
                  <ArrowLeft size={12} />
                  Voltar para o login
                </button>
              </div>
            </form>
          ) : (
            <div className="pt-4">
              <button 
                onClick={() => {
                  setMode('login');
                  setResetEmailSent(false);
                }} 
                className="w-full bg-gl text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest hover:bg-gl/80 transition-all shadow-lg"
              >
                Voltar para o login
              </button>
            </div>
          )}
        </motion.div>
      );
    }

    // Signup Mode
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6 max-h-[80vh] overflow-y-auto pr-2 custom-scrollbar lg:bg-white/5 lg:backdrop-blur-xl lg:p-10 lg:rounded-[40px] lg:border lg:border-white/10"
      >
        <div className="text-center mb-6">
          <h2 className="text-2xl font-serif font-black text-white tracking-tight">Criar Conta</h2>
          <div className="flex justify-center gap-1 mt-3">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className={cn("h-1 rounded-full transition-all duration-300", step === s ? "w-6 bg-gl" : "w-2 bg-white/20")} />
            ))}
          </div>
        </div>

        <form onSubmit={handleSignupSubmit} className="space-y-6">
          {step === 1 && !user && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
                <input 
                  type="email" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                  required 
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Senha</label>
                <input 
                  type="password" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                  required 
                  minLength={6}
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setMode('choice')} className="flex-1 bg-white/10 text-white py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10">
                  Voltar
                </button>
                <button type="button" onClick={nextStep} disabled={!email || password.length < 6} className={cn("flex-[2] text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50", getModeColor('neutral', 1))}>
                  Próximo
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="flex flex-col items-center gap-4 mb-6">
                <div className="relative group">
                  <div 
                    className="w-24 h-24 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center overflow-hidden cursor-pointer hover:border-gl transition-colors relative"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {photoBase64 ? (
                      <img src={photoBase64} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className="text-white/40 group-hover:text-gl transition-colors" />
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-[10px] font-bold uppercase tracking-wider">Alterar</span>
                    </div>
                  </div>
                  {photoBase64 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPhotoBase64('');
                      }}
                      className="absolute -bottom-2 -right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors z-10"
                      title="Remover foto"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handlePhotoUpload} 
                  accept="image/*" 
                  className="hidden" 
                />
                <p className="text-[10px] text-white/40 text-center uppercase tracking-widest">Foto de perfil (opcional)</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Como podemos te chamar?</label>
                <input 
                  type="text" 
                  placeholder="Seu nome" 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                  required 
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button" 
                  onClick={async () => {
                    if (user) {
                      await signOut(auth);
                      setMode('welcome');
                      setStep(1);
                    } else {
                      prevStep();
                    }
                  }} 
                  className="flex-1 bg-white/10 text-white py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10"
                >
                  Voltar
                </button>
                <button type="button" onClick={nextStep} disabled={!name} className={cn("flex-[2] text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50", getModeColor('neutral', 2))}>
                  Próximo
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Quando você nasceu?</label>
                <DatePicker 
                  value={dob} 
                  onChange={setDob} 
                  placeholder="Selecione sua data de nascimento"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Qual seu gênero?</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['male', 'female', 'other'] as const).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGender(g)}
                      className={cn(
                        "p-4 rounded-2xl border transition-all font-bold text-xs",
                        gender === g ? "bg-gl border-gl text-dk" : "bg-white/5 border-white/10 text-white/60"
                      )}
                    >
                      {g === 'male' ? 'Masc' : g === 'female' ? 'Fem' : 'Outro'}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={prevStep} className="flex-1 bg-white/10 text-white py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10">
                  Voltar
                </button>
                <button type="button" onClick={nextStep} disabled={!dob} className={cn("flex-[2] text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50", getModeColor('neutral', 3))}>
                  Próximo
                </button>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Altura (cm)</label>
                  <input 
                    type="text" 
                    inputMode="decimal"
                    placeholder="170" 
                    value={height} 
                    onChange={e => setHeight(e.target.value.replace(',', '.'))} 
                    className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Peso Atual (kg)</label>
                  <input 
                    type="text" 
                    inputMode="decimal"
                    placeholder="70" 
                    value={weight} 
                    onChange={e => setWeight(e.target.value.replace(',', '.'))} 
                    className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                    required 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Meta de Peso (kg)</label>
                <input 
                  type="text" 
                  inputMode="decimal"
                  placeholder="65" 
                  value={targetWeight} 
                  onChange={e => setTargetWeight(e.target.value.replace(',', '.'))} 
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
                  required 
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={prevStep} className="flex-1 bg-white/10 text-white py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10">
                  Voltar
                </button>
                <button type="button" onClick={nextStep} disabled={!height || !weight || !targetWeight} className={cn("flex-[2] text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50", getModeColor('neutral', 4))}>
                  Próximo
                </button>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-1 ml-4">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Nível de Experiência</label>
                <div className="text-[9px] text-gl font-black uppercase tracking-wider opacity-80 animate-pulse">
                  * Aplica-se apenas ao Modo Físico
                </div>
              </div>
                <div className="grid grid-cols-1 gap-3">
                  {(['beginner', 'intermediate', 'advanced'] as const).map(lvl => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setExperienceLevel(lvl)}
                      className={cn(
                        "p-4 rounded-2xl border transition-all text-left flex items-center justify-between",
                        experienceLevel === lvl ? "bg-gl border-gl text-dk" : "bg-white/5 border-white/10 text-white/60"
                      )}
                    >
                      <div>
                        <div className="font-black uppercase tracking-widest text-xs">{lvl === 'beginner' ? 'Iniciante' : lvl === 'intermediate' ? 'Intermediário' : 'Avançado'}</div>
                        <div className="text-[10px] opacity-70 font-medium">
                          {lvl === 'beginner' ? 'Nunca treinei ou treino pouco.' : lvl === 'intermediate' ? 'Já treino há alguns meses.' : 'Treino pesado há anos.'}
                        </div>
                      </div>
                      {experienceLevel === lvl && <CheckCircle2 size={20} />}
                    </button>
                  ))}
                </div>

              <div className="flex gap-3 pt-4">
                <button type="button" onClick={prevStep} className="flex-1 bg-white/10 text-white py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10">
                  Voltar
                </button>
                <button type="submit" disabled={isLoading} className={cn("flex-[2] text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50", getModeColor('neutral', 5))}>
                  {isLoading ? 'Criando...' : 'Concluir'}
                </button>
              </div>
            </motion.div>
          )}
        </form>
      </motion.div>
    );
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-black font-sans dark">
      {/* Sound Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <button
          onClick={() => {
            toggleSound();
            if (!isSoundEnabled) playSound('UI');
          }}
          className="p-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl text-white hover:bg-white/20 transition-all shadow-lg"
          title={isSoundEnabled ? "Desativar sons" : "Ativar sons"}
        >
          {isSoundEnabled ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className={cn("absolute inset-0 transition-all duration-700", (mode === 'login' || mode === 'signup' || mode === 'forgot-password' || mode === 'choice') && "blur-md scale-105 lg:blur-none lg:scale-100")}
        >
          <div 
            className="absolute inset-0 bg-cover bg-center bg-no-nowrap transition-transform duration-[10000ms] scale-110"
            style={{ 
              backgroundImage: `url(${ONBOARDING_SLIDES[currentSlide].image})`,
              transform: isPaused ? 'scale(1.1)' : 'scale(1.2)'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Logo Overlay */}
      {mode === 'welcome' && (
        <div className="absolute top-12 left-0 w-full flex flex-col items-center z-20 lg:hidden">
          <div className="w-16 h-16 bg-gl/20 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20">
            <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <motion.stop 
                    offset="0%" 
                    animate={{ stopColor: getLogoColors(ONBOARDING_SLIDES[currentSlide].mode, currentSlide).color1 }} 
                    transition={{ duration: 0.5 }} 
                  />
                  <motion.stop 
                    offset="100%" 
                    animate={{ stopColor: getLogoColors(ONBOARDING_SLIDES[currentSlide].mode, currentSlide).color2 }} 
                    transition={{ duration: 0.5 }} 
                  />
                </linearGradient>
              </defs>
              <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#grad)"/>
              <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#grad)"/>
              <path d="M20 10V30" stroke="url(#grad)" strokeWidth="2"/>
            </svg>
          </div>
          <span className="text-gl text-[10px] font-black uppercase tracking-widest mt-2">BETA</span>
        </div>
      )}

      {/* Content */}
      <div className="absolute inset-0 flex flex-col lg:flex-row items-center lg:items-stretch justify-end lg:justify-between z-10">
        {/* Left Visual Panel (Desktop) */}
        <div className={cn(
          "hidden flex-col justify-center p-20 w-1/2 space-y-12 transition-all duration-700",
          mode === 'welcome' ? "lg:flex" : "lg:hidden"
        )}>
          {mode === 'welcome' && (
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-12 flex flex-col items-start"
            >
              <div className="flex flex-col items-center">
                <span className="text-gl text-[12px] font-black uppercase tracking-[0.2em] mb-2">BETA</span>
                <motion.div 
                  className="w-24 h-24 bg-gl/20 backdrop-blur-2xl rounded-[32px] flex items-center justify-center border border-white/20 shadow-2xl relative"
                >
                  <div className="absolute inset-0 bg-gl/10 blur-2xl rounded-full" />
                  <svg width="56" height="56" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="relative z-10">
                    <defs>
                      <linearGradient id="grad-lg-ref-2" x1="0%" y1="0%" x2="100%" y2="100%">
                        <motion.stop 
                          offset="0%" 
                          animate={{ stopColor: getLogoColors(ONBOARDING_SLIDES[currentSlide].mode, currentSlide).color1 }} 
                          transition={{ duration: 0.5 }} 
                        />
                        <motion.stop 
                          offset="100%" 
                          animate={{ stopColor: getLogoColors(ONBOARDING_SLIDES[currentSlide].mode, currentSlide).color2 }} 
                          transition={{ duration: 0.5 }} 
                        />
                      </linearGradient>
                    </defs>
                    <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill="url(#grad-lg-ref-2)"/>
                    <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill="url(#grad-lg-ref-2)"/>
                    <path d="M20 10V30" stroke="url(#grad-lg-ref-2)" strokeWidth="2"/>
                  </svg>
                </motion.div>
              </div>
              
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -40 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-8 max-w-2xl"
                >
                  <h1 className="text-7xl xl:text-8xl font-serif font-black text-white leading-[0.9] tracking-tighter drop-shadow-2xl">
                    {ONBOARDING_SLIDES[currentSlide].title.split(" ").map((word, i) => (
                      <span key={i} className="block">{word}</span>
                    ))}
                  </h1>
                  <p className="text-xl xl:text-2xl text-white/60 font-medium leading-relaxed max-w-lg">
                    {ONBOARDING_SLIDES[currentSlide].subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex gap-4">
                {ONBOARDING_SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      playSound('UI');
                      setCurrentSlide(i);
                      setIsPaused(true);
                    }}
                    className="group relative h-1 bg-white/10 rounded-full overflow-hidden transition-all duration-300 w-12 hover:w-16"
                  >
                    <motion.div 
                      className={cn("absolute inset-0", getModeColor(ONBOARDING_SLIDES[i].mode, i))}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: currentSlide === i ? 1 : 0 }}
                      transition={{ duration: currentSlide === i ? 0.3 : 0 }}
                      style={{ originX: 0 }}
                    />
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Right Interactive Area (Desktop/Tablet/Mobile) */}
        <div className={cn(
          "w-full flex-1 flex flex-col items-center p-6 md:p-8 lg:p-12 lg:h-screen transition-all duration-700 relative",
          mode === 'welcome' 
            ? "justify-end pb-12 lg:justify-center lg:pb-0 lg:w-1/2" 
            : "justify-end pb-8 md:justify-center md:pb-8 lg:w-full lg:bg-black/10"
        )}>

          <div className={cn(
            "w-full transition-all duration-500 relative z-10",
            "max-w-md mx-auto md:max-w-xl lg:max-w-md"
          )}>
            <div className={cn(
              "w-full transition-all duration-500 shadow-2xl relative z-20",
              "bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[32px] md:rounded-[40px]",
              mode === 'welcome' 
                ? "bg-transparent backdrop-blur-none border-none p-6 md:p-0"
                : "p-8 md:p-10"
            )}>
              {renderContent()}
            </div>
          </div>
        </div>
      </div>

      {/* Swipe Areas (Only in welcome mode) */}
      {mode === 'welcome' && (
        <>
          <div 
            className="absolute inset-y-0 left-0 w-1/4 z-30" 
            onClick={() => handleSwipe(-1)}
          />
          <div 
            className="absolute inset-y-0 right-0 w-1/4 z-30" 
            onClick={() => handleSwipe(1)}
          />
        </>
      )}
    </div>
  );
}
