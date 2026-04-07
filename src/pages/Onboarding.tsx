import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Capacitor } from '@capacitor/core';
import { cn } from '../lib/utils';
import {
  auth, googleProvider, signInWithPopup, getRedirectResult, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updateProfile as updateFirebaseProfile, getAdditionalUserInfo,
  sendPasswordResetEmail, sendEmailVerification, db
} from '../firebase';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  Camera, Mail, Lock, Eye, EyeOff, ChevronRight, ChevronLeft,
  ArrowLeft, Trash2, CheckCircle2, ShieldCheck, RefreshCcw
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { triggerHaptic } from '../utils/haptic';

import Logo from '../assets/logo.svg?url';
import LogoSplash from '../assets/logo-v.svg?url';
import GoogleIcon from '../assets/google.svg?url';

// ─────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────

const ONBOARDING_SLIDES = [
  {
    title: "O que é ZenFit?",
    subtitle: "O ecossistema definitivo que une Evolução Física, Saúde Mental e Nutrição em uma única plataforma inteligente.",
    image: "/onboarding/slide-1-ecosystem.png",
    mode: 'neutral'
  },
  {
    title: "Diário de Força",
    subtitle: "Crie treinos altamente personalizados, registre seu histórico de cargas e analise sua hipertrofia em gráficos de progressão.",
    image: "/onboarding/slide-2-strength.png",
    mode: 'physical'
  },
  {
    title: "Nutrição e Jejum",
    subtitle: "Acompanhe dietas em painéis de vidro e utilize nosso Tracker Circular para monitorar seu ciclo de Jejum Intermitente ao vivo.",
    image: "/onboarding/slide-3-nutrition.png",
    mode: 'physical'
  },
  {
    title: "Recuperação Plena",
    subtitle: "Desacelere o ritmo. Avalie a qualidade do seu Sono semanal, rastreie suas emoções e traga máxima clareza para a sua mente.",
    image: "/onboarding/slide-4-recovery.png",
    mode: 'mental'
  },
  {
    title: "Análise de Desempenho",
    subtitle: "Consulte relatórios matemáticos automáticos sobre seu progresso. Visualize seus recordes totais e fortaleça sua consistência.",
    image: "/onboarding/slide-5-analytics.png",
    mode: 'neutral'
  },
  {
    title: "Gamifique sua Rotina",
    subtitle: "Transforme disciplina num jogo atrativo. Ganhe experiência (XP) diária, complete Missões e suba de Patente.",
    image: "/onboarding/slide-6-gamification.png",
    mode: 'neutral'
  },
];

const GRADIENT_COLOR = 'bg-gradient-to-b from-[#2EC4B6] to-[#3A86FF]';
const LOGO_COLORS = { color1: '#2EC4B6', color2: '#3A86FF' };

// Fields that go into private Firestore subcollection
const PRIVATE_FIELDS = ['weight', 'height', 'weightGoal', 'hydrationGoal', 'weightHistory', 'healthHistory', 'supplementLogs', 'diary'];
const GOOGLE_REDIRECT_PENDING_KEY = 'zenfit_google_redirect_pending';

function isGoogleUserCancelledError(err: any) {
  const code = String(err?.code || '').toLowerCase();
  const message = String(err?.message || '').toLowerCase();
  return code === 'auth/popup-closed-by-user'
    || code === 'auth/cancelled-popup-request'
    || message.includes('cancel')
    || message.includes('canceled')
    || message.includes('12501');
}

function getGoogleLoginErrorMessage(err: any, isNativePlatform: boolean) {
  const code = String(err?.code || '');
  const message = String(err?.message || '').toLowerCase();
  const isNativeGoogleConfigError = isNativePlatform
    && (message.includes('default_web_client_id')
      || message.includes('developer_error')
      || message.includes('api exception: 10')
      || message.includes('12500')
      || code === '10');

  if (isNativeGoogleConfigError) {
    return 'Configuracao do Google Login Android incompleta. Confira pacote com.zenfit.life, SHA-1 e google-services.json.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Erro de conexao. Verifique sua internet.';
  }
  if (code === 'auth/invalid-credential' || message.includes('invalid credential') || message.includes('invalid id_token')) {
    return 'Credencial Google invalida. Reabra o app e tente novamente.';
  }
  if (code === 'native/google-token-missing') {
    return 'Nao foi possivel obter token do Google. Verifique configuracao OAuth no Firebase.';
  }
  return 'Erro ao fazer login com Google. Tente novamente.';
}

function sanitizeForFirestore(value: unknown): unknown {
  if (value === undefined || typeof value === 'function' || typeof value === 'symbol') return undefined;
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => sanitizeForFirestore(item))
      .filter((item) => item !== undefined);
  }

  if (typeof value === 'object') {
    if (value && '$$typeof' in (value as Record<string, unknown>)) {
      return undefined;
    }

    const next: Record<string, unknown> = {};
    for (const [key, nestedValue] of Object.entries(value as Record<string, unknown>)) {
      // UI-only field that cannot be persisted to Firestore.
      if (key === 'icon') continue;
      const sanitized = sanitizeForFirestore(nestedValue);
      if (sanitized !== undefined) {
        next[key] = sanitized;
      }
    }
    return next;
  }

  return undefined;
}

// ─────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────

function LogoBadge({ size = 16, colors = LOGO_COLORS }: { size?: number; colors?: typeof LOGO_COLORS }) {
  const id = `grad-logo-${Math.random().toString(36).slice(2)}`;
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id={id} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={colors.color1} />
          <stop offset="100%" stopColor={colors.color2} />
        </linearGradient>
      </defs>
      <path d="M20 2C10.06 2 2 10.06 2 20C2 29.94 10.06 38 20 38C29.94 38 38 29.94 38 20C38 10.06 29.94 2 20 2ZM20 34C12.28 34 6 27.72 6 20C6 12.28 12.28 6 20 6C27.72 6 34 12.28 34 20C34 27.72 27.72 34 20 34Z" fill={`url(#${id})`}/>
      <path d="M20 10C15 10 10 15 10 20C10 25 15 30 20 30C25 30 30 25 30 20C30 15 25 10 20 10ZM20 26C17.24 26 15 23.76 15 21C15 18.24 17.24 16 20 16C22.76 16 25 18.24 25 21C25 23.76 22.76 26 20 26Z" fill={`url(#${id})`}/>
      <path d="M20 10V30" stroke={`url(#${id})`} strokeWidth="2"/>
    </svg>
  );
}

function GoogleButton({ onClick, disabled, label }: { onClick: () => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="w-full bg-white text-gray-700 py-4 rounded-full font-bold text-sm hover:bg-gray-50 transition-all flex items-center justify-center gap-3 disabled:opacity-50 border border-gray-200 shadow-sm"
    >
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
      {label}
    </button>
  );
}

function Divider() {
  return (
    <div className="relative flex items-center py-2">
      <div className="flex-grow border-t border-white/10" />
      <span className="flex-shrink-0 mx-4 text-white/30 text-[10px] font-bold uppercase tracking-widest">OU</span>
      <div className="flex-grow border-t border-white/10" />
    </div>
  );
}

function NavButtons({
  onBack, onNext, nextLabel = 'Próximo', nextDisabled = false, isLoading = false, isSubmit = false
}: {
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  isLoading?: boolean;
  isSubmit?: boolean;
}) {
  return (
    <div className="flex gap-3 pt-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex-1 bg-white/10 text-white py-4 rounded-full font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-all border border-white/10"
        >
          Voltar
        </button>
      )}
      <button
        type={isSubmit ? 'submit' : 'button'}
        onClick={!isSubmit ? onNext : undefined}
        disabled={nextDisabled || isLoading}
        className={cn(
          'flex-[2] text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50',
          GRADIENT_COLOR
        )}
      >
        {isLoading ? 'Aguarde...' : nextLabel}
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────

type Mode = 'welcome' | 'choice' | 'login' | 'signup' | 'forgot-password' | 'verify-email';

export function Onboarding({ onComplete }: { onComplete?: () => void }) {
  const { updateState, user, state, isDataLoaded, setError: setGlobalError } = useAppContext();

  // ── UI State ──
  const [mode, setMode] = useState<Mode>('welcome');
  const [step, setStep] = useState(1);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // ── Form State ──
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [experienceLevel, setExperienceLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [photoBase64, setPhotoBase64] = useState('');
  const [resetEmailSent, setResetEmailSent] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isGoogleUser = !!user?.providerData.some(p => p.providerId === 'google.com');
  const isNativePlatform = Capacitor.isNativePlatform();

  const completeGoogleAuth = useCallback((result: any) => {
    const googleUser = result.user;
    const additionalInfo = getAdditionalUserInfo(result);
    const createdAt = googleUser.metadata?.creationTime ? new Date(googleUser.metadata.creationTime).getTime() : 0;
    const lastSignInAt = googleUser.metadata?.lastSignInTime ? new Date(googleUser.metadata.lastSignInTime).getTime() : 0;
    const isLikelyNewByMetadata = createdAt > 0 && lastSignInAt > 0 && Math.abs(createdAt - lastSignInAt) < 10000;
    const isNewUser = additionalInfo?.isNewUser ?? isLikelyNewByMetadata;

    if (googleUser.displayName) setName(googleUser.displayName);
    if (googleUser.email) setEmail(googleUser.email);
    if (googleUser.photoURL) setPhotoBase64(googleUser.photoURL);

    if (!isNewUser) {
      onComplete?.();
      return;
    }

    setMode('signup');
    setStep(1);
  }, [onComplete]);

  const finalizePendingGoogleFromCurrentUser = useCallback(() => {
    const hasPending = localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
    const currentUser = auth.currentUser;
    if (!hasPending || !currentUser) return false;

    const isGoogleAccount = currentUser.providerData.some(p => p.providerId === 'google.com');
    if (!isGoogleAccount) return false;

    localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);

    if (currentUser.displayName) setName(currentUser.displayName);
    if (currentUser.email) setEmail(currentUser.email);
    if (currentUser.photoURL) setPhotoBase64(currentUser.photoURL);

    const createdAt = currentUser.metadata?.creationTime ? new Date(currentUser.metadata.creationTime).getTime() : 0;
    const lastSignInAt = currentUser.metadata?.lastSignInTime ? new Date(currentUser.metadata.lastSignInTime).getTime() : 0;
    const isLikelyNewUser = createdAt > 0 && lastSignInAt > 0 && Math.abs(createdAt - lastSignInAt) < 10000;

    if (isLikelyNewUser || !state.name) {
      setMode('signup');
      setStep(1);
    } else {
      onComplete?.();
    }

    setIsLoading(false);
    return true;
  }, [onComplete, state.name]);

  // ── Slide Carousel Auto-advance ──
  useEffect(() => {
    if (mode !== 'welcome' || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % ONBOARDING_SLIDES.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [mode, isPaused]);

  // ── Restore state for already-authenticated users ──
  useEffect(() => {
    if (!user || !isDataLoaded) return;

    // Email user who hasn't verified yet
    if (!user.emailVerified && !isGoogleUser) {
      setMode('verify-email');
      return;
    }

    // Authenticated user without a profile name → fill form from Firebase profile
    if (!state.name && mode !== 'signup') {
      if (user.displayName && !name) setName(user.displayName);
      if (user.photoURL && !photoBase64) setPhotoBase64(user.photoURL);
      if (user.email && !email) setEmail(user.email);
      setMode('signup');
      setStep(1);
    }
  }, [user, isDataLoaded]);

  // Handle Google redirect result for native builds (Capacitor Android/iOS)
  useEffect(() => {
    if (!isNativePlatform) return;

    let isMounted = true;
    const hadPendingRedirect = localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
    if (hadPendingRedirect) setIsLoading(true);

    const resolveGoogleRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (!isMounted) return;

        if (result) {
          localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          completeGoogleAuth(result);
          setIsLoading(false);
          return;
        }

        if (finalizePendingGoogleFromCurrentUser()) return;
        if (hadPendingRedirect) {
          localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          setGlobalError('Login com Google cancelado ou não concluído.');
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!isMounted) return;
        localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
        setGlobalError(getGoogleLoginErrorMessage(err, isNativePlatform));
        setIsLoading(false);
        return;
        const message = String(err?.message || '').toLowerCase();
        const isNativeGoogleConfigError = isNativePlatform
          && (message.includes('default_web_client_id')
            || message.includes('developer_error')
            || message.includes('api exception: 10')
            || message.includes('12500'));
        const msg = isNativeGoogleConfigError
          ? 'Configuração do Google Login no Android incompleta. Verifique o google-services.json.'
          : err.code === 'auth/network-request-failed'
          ? 'Configuração do Google Login no Android incompleta. Verifique o google-services.json.'
          : err.code === 'auth/network-request-failed'
          ? 'Erro de conexão. Verifique sua internet.'
          : 'Erro ao concluir login com Google.';
        setGlobalError(
          err.code === 'auth/network-request-failed'
            ? 'Erro de conexão. Verifique sua internet.'
            : 'Erro ao concluir login com Google.'
        );
        setIsLoading(false);
      }
    };

    resolveGoogleRedirect();

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'visible') return;
      if (localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) !== '1') return;
      setTimeout(() => {
        if (!isMounted) return;
        if (finalizePendingGoogleFromCurrentUser()) return;
        if (localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1') {
          localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          setIsLoading(false);
        }
      }, 1200);
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      isMounted = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isNativePlatform, completeGoogleAuth, finalizePendingGoogleFromCurrentUser, setGlobalError]);

  useEffect(() => {
    if (!isNativePlatform) return;
    finalizePendingGoogleFromCurrentUser();
  }, [isNativePlatform, user, finalizePendingGoogleFromCurrentUser]);

  // ── Helpers ──
  const handleSwipe = useCallback((dir: number) => {
    setIsPaused(true);
    setCurrentSlide(prev => (prev + dir + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length);
    setTimeout(() => setIsPaused(false), 10000);
  }, []);

  const formatHeight = (val: string) => {
    const v = val.replace(',', '.');
    const num = parseFloat(v);
    if (isNaN(num)) return v;
    return num > 3 ? (num / 100).toString() : v;
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const img = new Image();
      img.onload = () => {
        const MAX = 200;
        let { width, height } = img;
        if (width > height) { if (width > MAX) { height = (height * MAX) / width; width = MAX; } }
        else { if (height > MAX) { width = (width * MAX) / height; height = MAX; } }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
        setPhotoBase64(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  // ── Immediate Firestore Save (bypass 800ms debounce) ──
  const immediatelySaveProfile = async (uid: string, partialState: Record<string, any>) => {
    try {
      const mergedState: Record<string, unknown> = { ...state, ...partialState };
      const publicRaw: Record<string, unknown> = {};
      const privateRaw: Record<string, unknown> = {};

      for (const [field, value] of Object.entries(mergedState)) {
        if (PRIVATE_FIELDS.includes(field)) {
          privateRaw[field] = value;
          continue;
        }
        publicRaw[field] = value;
      }

      const publicData = (sanitizeForFirestore(publicRaw) as Record<string, unknown>) || {};
      const privateData = (sanitizeForFirestore(privateRaw) as Record<string, unknown>) || {};
      await Promise.all([
        setDoc(doc(db, 'users', uid), publicData, { merge: true }),
        setDoc(doc(db, 'users', uid, 'private', 'data'), privateData, { merge: true }),
      ]);
    } catch (err) {
      console.error('[Onboarding] Immediate save failed (non-fatal):', err);
    }
  };

  // ── Auth Handlers ──
  const handleGoogleLogin = async () => {
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
      if (isNativePlatform) {
        let nativeResult: any;
        try {
          nativeResult = await FirebaseAuthentication.signInWithGoogle({
            skipNativeAuth: true,
            scopes: ['email', 'profile'],
            useCredentialManager: true,
          });
        } catch (firstErr: any) {
          if (isGoogleUserCancelledError(firstErr)) throw firstErr;
          nativeResult = await FirebaseAuthentication.signInWithGoogle({
            skipNativeAuth: true,
            scopes: ['email', 'profile'],
            useCredentialManager: false,
          });
        }

        const idToken = nativeResult.credential?.idToken ?? null;
        const accessToken = nativeResult.credential?.accessToken ?? null;
        if (!idToken && !accessToken) {
          throw { code: 'native/google-token-missing' };
        }

        const credential = GoogleAuthProvider.credential(idToken, accessToken);
        const result = await signInWithCredential(auth, credential);
        completeGoogleAuth(result);
        return;
      }
      const result = await signInWithPopup(auth, googleProvider);
      completeGoogleAuth(result);
    } catch (err: any) {
      if (!isGoogleUserCancelledError(err)) {
        setGlobalError(getGoogleLoginErrorMessage(err, isNativePlatform));
      }
      return;
      const code = err?.code || '';
      const message = String(err?.message || '').toLowerCase();
      const isUserCancelled = code === 'auth/popup-closed-by-user'
        || code === 'auth/cancelled-popup-request'
        || message.includes('cancel');

      if (!isUserCancelled) {
        const msg = err.code === 'auth/network-request-failed'
          ? 'Erro de conexão. Verifique sua internet.'
          : 'Erro ao fazer login com Google. Tente novamente.';
        setGlobalError(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      await signInWithEmailAndPassword(auth, email, password);
      onComplete?.();
    } catch (err: any) {
      const msgs: Record<string, string> = {
        'auth/wrong-password': 'Senha incorreta.',
        'auth/user-not-found': 'Usuário não encontrado.',
        'auth/invalid-credential': 'Email ou senha inválidos.',
      };
      setGlobalError(msgs[err.code] || 'Erro ao fazer login. Verifique seu email e senha.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      await sendPasswordResetEmail(auth, email);
      setResetEmailSent(true);
    } catch (err: any) {
      const msgs: Record<string, string> = {
        'auth/user-not-found': 'Usuário não encontrado.',
        'auth/invalid-email': 'Email inválido.',
      };
      setGlobalError(msgs[err.code] || 'Erro ao enviar email de recuperação.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      triggerHaptic('success');
      setIsLoading(true);

      // Step 1: Create email account (only for non-Google, non-authenticated users)
      if (!auth.currentUser) {
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
          setGlobalError('A senha deve ter pelo menos 8 caracteres, incluindo maiúsculas, minúsculas, números e símbolos.');
          return;
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await sendEmailVerification(cred.user);
        setMode('verify-email');
        return; // ← stop here until user verifies email
      }

      // Step 2: Update Firebase Auth profile
      const finalPhoto = isGoogleUser
        ? (auth.currentUser?.photoURL || '')
        : photoBase64;

      await updateFirebaseProfile(auth.currentUser!, {
        displayName: name,
        photoURL: finalPhoto || null,
      });

      // Step 3: Build profile update
      const h = parseFloat(formatHeight(height));
      const w = parseFloat(weight);
      const tw = parseFloat(targetWeight);

      const profileUpdate = {
        name,
        dob,
        height: isNaN(h) ? 0 : h,
        weight: isNaN(w) ? 0 : w,
        weightGoal: isNaN(tw) ? undefined : tw,
        experienceLevel,
        gender,
        startDate: new Date().toISOString().split('T')[0],
        photoURL: finalPhoto || '',
      };

      // Step 4: Update local state
      updateState(profileUpdate);

      // Step 5: Immediate Firestore save (bypass debounce)
      const uid = auth.currentUser!.uid;
      void immediatelySaveProfile(uid, profileUpdate);

      onComplete?.();
    } catch (err: any) {
      const msgs: Record<string, string> = {
        'auth/email-already-in-use': 'Este email já está em uso.',
        'auth/weak-password': 'A senha é muito fraca.',
        'auth/invalid-email': 'Email inválido.',
      };
      setGlobalError(msgs[err.code] || 'Erro ao criar conta. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const goToStep = (n: number) => { triggerHaptic('light'); setStep(n); };

  // ─────────────────────────────────────────────
  // Render Modes
  // ─────────────────────────────────────────────

  const renderWelcome = () => (
    <motion.div key="welcome" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="space-y-6 md:space-y-8 flex flex-col w-full h-full justify-center">
      <AnimatePresence mode="wait">
        <motion.div key={currentSlide} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.3 }} className="text-center space-y-3 lg:hidden">
          <h1 className="text-3xl sm:text-4xl font-serif font-black text-white leading-tight tracking-tight">
            {currentSlide === 0 && user
              ? (state.gender === 'female' ? 'Bem-vinda' : 'Bem-vindo')
              : ONBOARDING_SLIDES[currentSlide].title}
          </h1>
          <p className="text-sm sm:text-base text-white/70 font-medium leading-relaxed max-w-sm mx-auto">
            {ONBOARDING_SLIDES[currentSlide].subtitle}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="flex items-center justify-between gap-4 pt-2 lg:hidden">
        <button onClick={() => handleSwipe(-1)} className="p-2 text-white/50 hover:text-white transition-colors"><ChevronLeft size={24} /></button>
        <div className="flex gap-2">
          {ONBOARDING_SLIDES.map((_, i) => (
            <button key={i} onClick={() => { setCurrentSlide(i); setIsPaused(true); }}
              className={cn('h-1.5 rounded-full transition-all duration-500', currentSlide === i ? cn('w-8', GRADIENT_COLOR) : 'w-1.5 bg-white/20')}
            />
          ))}
        </div>
        <button onClick={() => handleSwipe(1)} className="p-2 text-white/50 hover:text-white transition-colors"><ChevronRight size={24} /></button>
      </div>

      <div className="space-y-4 lg:space-y-6 pt-4 lg:pt-0 w-full lg:max-w-sm mx-auto">
        <button onClick={() => setMode('choice')} className={cn('w-full text-dk py-4 rounded-full font-black text-sm md:text-base uppercase tracking-widest transition-all shadow-xl active:scale-95', GRADIENT_COLOR)}>
          Evoluir Agora
        </button>
        <button onClick={() => setMode('login')} className="w-full bg-white/5 text-white py-4 rounded-full font-bold text-sm md:text-base hover:bg-white/10 transition-all active:scale-95 border border-white/10 onboarding-secondary-btn">
          Já tenho uma conta
        </button>
      </div>
    </motion.div>
  );

  const renderChoice = () => (
    <motion.div key="choice" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="space-y-6">
      <div className="text-center mb-8">
        <p className="text-white/60 text-sm mt-2">Escolha como deseja continuar</p>
      </div>
      <div className="space-y-4">
        <GoogleButton onClick={handleGoogleLogin} disabled={isLoading} label="Continuar com Google" />
        <Divider />
        <button onClick={() => setMode('login')} className="w-full bg-white/10 backdrop-blur-md text-white py-4 rounded-full font-bold text-sm hover:bg-white/20 transition-all border border-white/10 onboarding-secondary-btn">
          Entrar com Email
        </button>
        <button onClick={() => { setMode('signup'); setStep(1); }} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg', GRADIENT_COLOR)}>
          Criar Nova Conta
        </button>
      </div>
      <button onClick={() => setMode('welcome')} className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest mt-4 hover:text-white transition-colors">
        Voltar ao início
      </button>
    </motion.div>
  );

  const renderLogin = () => (
    <motion.div key="login" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-serif font-black text-white tracking-tight">Bem-vindo de volta</h2>
        <p className="text-white/60 text-sm mt-2">Entre com seus dados para continuar</p>
      </div>
      <div className="space-y-4 mb-6">
        <GoogleButton onClick={handleGoogleLogin} disabled={isLoading} label="Continuar com Google" />
        <Divider />
      </div>
      <form onSubmit={handleEmailLogin} className="space-y-4">
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
          <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
            className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
            placeholder="seu@email.com" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center ml-4">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Senha</label>
            <button type="button" onClick={() => setMode('forgot-password')} className="text-[10px] font-bold text-gl uppercase tracking-widest hover:text-white transition-colors">
              Esqueceu a senha?
            </button>
          </div>
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
              className="w-full bg-white/5 border border-white/10 text-white p-4 pr-12 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
              placeholder="••••••••" />
            <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors p-1">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <div className="pt-4 space-y-4">
          <button type="submit" disabled={isLoading || !email || !password} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50', GRADIENT_COLOR)}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
          <button type="button" onClick={() => setMode('choice')} className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">
            Voltar
          </button>
        </div>
      </form>
    </motion.div>
  );

  const renderForgotPassword = () => (
    <motion.div key="forgot-password" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-gl/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/20 onboarding-icon-surface">
          <Mail className="text-gl w-8 h-8" />
        </div>
        <h2 className="text-3xl font-serif font-black text-white tracking-tight">Recuperar Senha</h2>
        <p className="text-white/60 text-sm mt-2">
          {resetEmailSent ? 'Email enviado! Verifique sua caixa de entrada.' : 'Enviaremos um link para você redefinir sua senha.'}
        </p>
      </div>
      {!resetEmailSent ? (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium"
              placeholder="seu@email.com" />
          </div>
          <div className="pt-4 space-y-4">
            <button type="submit" disabled={isLoading || !email} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50', GRADIENT_COLOR)}>
              {isLoading ? 'Enviando...' : 'Enviar Link'}
            </button>
            <button type="button" onClick={() => setMode('login')} className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors flex items-center justify-center gap-2">
              <ArrowLeft size={12} /> Voltar para o login
            </button>
          </div>
        </form>
      ) : (
        <div className="pt-4">
          <button onClick={() => { setMode('login'); setResetEmailSent(false); }} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg', GRADIENT_COLOR)}>
            Voltar para o login
          </button>
        </div>
      )}
    </motion.div>
  );

  const renderVerifyEmail = () => (
    <motion.div key="verify-email" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }} className="space-y-6">
      <div className="text-center mb-8">
        <div className="w-16 h-16 bg-blue-500/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-4 border border-blue-500/20 onboarding-icon-surface">
          <ShieldCheck className="text-[#3A86FF] w-8 h-8" />
        </div>
        <h2 className="text-3xl font-serif font-black text-white tracking-tight">Verifique seu E-mail</h2>
        <p className="text-white/60 text-sm mt-2">
          Enviamos um link de confirmação para <strong>{user?.email || email}</strong>. Verifique sua caixa de entrada e spam.
        </p>
      </div>
      <div className="space-y-4">
        <button onClick={() => window.location.reload()} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg flex items-center justify-center gap-2', GRADIENT_COLOR)}>
          <RefreshCcw size={16} /> Já verifiquei
        </button>
        <button
          onClick={async () => {
            try {
              setIsLoading(true);
              if (auth.currentUser) await sendEmailVerification(auth.currentUser);
              setGlobalError('Email re-enviado com sucesso!');
            } catch {
              setGlobalError('Aguarde um pouco antes de tentar novamente.');
            } finally {
              setIsLoading(false);
            }
          }}
          disabled={isLoading}
          className="w-full bg-white/10 backdrop-blur-md text-white py-4 rounded-full font-bold text-sm hover:bg-white/20 transition-all border border-white/10 onboarding-secondary-btn"
        >
          {isLoading ? 'Enviando...' : 'Reenviar E-mail'}
        </button>
      </div>
      <button onClick={() => { signOut(auth); setMode('welcome'); }} className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest mt-4 hover:text-white transition-colors">
        Sair e usar outro e-mail
      </button>
    </motion.div>
  );

  const renderSignup = () => {
    const isGoogle = isGoogleUser;

    return (
      <motion.div key="signup" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.3 }}
        className="space-y-6 max-h-[75vh] md:max-h-[85vh] overflow-y-auto pr-2">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-serif font-black text-white tracking-tight">
            {isGoogle && step === 1 ? 'Complete seu Perfil' : user ? (state.gender === 'female' ? 'Bem-vinda' : 'Bem-vindo') : 'Criar Conta'}
          </h2>
          {isGoogle && step === 1 && <p className="text-white/50 text-xs mt-1">Finalize seu cadastro para começar</p>}
          <div className="flex justify-center gap-1 mt-3">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className={cn('h-1 rounded-full transition-all duration-300', step === s ? 'w-6 bg-gl' : 'w-2 bg-white/20')} />
            ))}
          </div>
        </div>

        <form onSubmit={handleSignupSubmit} className="space-y-6">
          {/* Step 1: Credentials */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              {isGoogle && (
                <div className="flex items-center gap-3 px-5 py-3.5 bg-white/10 border border-white/20 rounded-2xl mb-2">
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-white/90">Conta Google conectada</p>
                    <p className="text-[10px] text-white/40">Email e senha gerenciados pelo Google</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
                <div className="relative">
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    disabled={isGoogle}
                    className={cn('w-full bg-white/5 border border-white/10 text-white p-4 rounded-full outline-none transition-all font-medium',
                      isGoogle ? 'opacity-60 cursor-not-allowed pr-12' : 'focus:border-gl focus:bg-white/10')}
                  />
                  {isGoogle && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30"><Lock size={16} /></div>}
                </div>
              </div>

              {!isGoogle ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Senha</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={6}
                      className="w-full bg-white/5 border border-white/10 text-white p-4 pr-12 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium" />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition-colors p-1">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Senha</label>
                  <div className="relative">
                    <input type="password" value="placeholder" disabled placeholder="••••••••••••"
                      className="w-full bg-white/5 border border-white/10 text-white/30 p-4 pr-12 rounded-full outline-none font-medium opacity-60 cursor-not-allowed" />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30"><Lock size={16} /></div>
                  </div>
                </div>
              )}

              <NavButtons
                onBack={async () => {
                  if (user) { await signOut(auth); }
                  setMode('choice');
                  setStep(1);
                }}
                onNext={() => goToStep(2)}
                nextDisabled={!email || (!isGoogle && password.length < 6)}
              />
            </motion.div>
          )}

          {/* Step 2: Name & Photo */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="flex flex-col items-center gap-4 mb-6">
                <div className="relative group">
                  <div className="w-24 h-24 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center overflow-hidden cursor-pointer hover:border-gl transition-colors relative"
                    onClick={() => fileInputRef.current?.click()}>
                    {photoBase64 ? (
                      <img src={photoBase64} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Camera className="text-white/40 group-hover:text-gl transition-colors" />
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="text-white text-[10px] font-bold uppercase tracking-wider">Alterar</span>
                    </div>
                  </div>
                  {photoBase64 && (
                    <button type="button" onClick={e => { e.stopPropagation(); setPhotoBase64(''); }}
                      className="absolute -bottom-2 -right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors z-10">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
                <p className="text-[10px] text-white/40 text-center uppercase tracking-widest">Foto de perfil (opcional)</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Como podemos te chamar?</label>
                <input type="text" placeholder="Seu nome" value={name} onChange={e => setName(e.target.value)} required
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium" />
              </div>

              <NavButtons
                onBack={async () => {
                  if (isGoogle) { await signOut(auth); setMode('welcome'); setStep(1); }
                  else { goToStep(1); }
                }}
                onNext={() => goToStep(3)}
                nextDisabled={!name}
              />
            </motion.div>
          )}

          {/* Step 3: DOB & Gender */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Quando você nasceu?</label>
                <DatePicker value={dob} onChange={setDob} placeholder="Selecione sua data de nascimento"
                  className="bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Qual seu gênero?</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['male', 'female', 'other'] as const).map(g => (
                    <button key={g} type="button" onClick={() => setGender(g)}
                      className={cn('p-4 rounded-2xl border transition-all font-bold text-xs',
                        gender === g ? 'bg-gl border-gl text-dk' : 'bg-white/5 border-white/10 text-white/60')}>
                      {g === 'male' ? 'Masc' : g === 'female' ? 'Fem' : 'Outro'}
                    </button>
                  ))}
                </div>
              </div>
              <NavButtons onBack={() => goToStep(2)} onNext={() => goToStep(4)} nextDisabled={!dob} />
            </motion.div>
          )}

          {/* Step 4: Body Metrics */}
          {step === 4 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Altura (cm)</label>
                  <input type="text" inputMode="decimal" placeholder="170" value={height}
                    onChange={e => setHeight(e.target.value.replace(',', '.'))}
                    className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Peso Atual (kg)</label>
                  <input type="text" inputMode="decimal" placeholder="70" value={weight}
                    onChange={e => setWeight(e.target.value.replace(',', '.'))}
                    className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium" required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Meta de Peso (kg)</label>
                <input type="text" inputMode="decimal" placeholder="65" value={targetWeight}
                  onChange={e => setTargetWeight(e.target.value.replace(',', '.'))}
                  className="w-full bg-white/5 border border-white/10 text-white p-4 rounded-full focus:border-gl focus:bg-white/10 outline-none transition-all font-medium" required />
              </div>
              <NavButtons onBack={() => goToStep(3)} onNext={() => goToStep(5)} nextDisabled={!height || !weight || !targetWeight} />
            </motion.div>
          )}

          {/* Step 5: Experience Level + Submit */}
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
                  <button key={lvl} type="button" onClick={() => setExperienceLevel(lvl)}
                    className={cn('p-4 rounded-2xl border transition-all text-left flex items-center justify-between',
                      experienceLevel === lvl ? 'bg-gl border-gl text-dk' : 'bg-white/5 border-white/10 text-white/60')}>
                    <div>
                      <div className="font-black uppercase tracking-widest text-xs">
                        {lvl === 'beginner' ? 'Iniciante' : lvl === 'intermediate' ? 'Intermediário' : 'Avançado'}
                      </div>
                      <div className="text-[10px] opacity-70 font-medium">
                        {lvl === 'beginner' ? 'Nunca treinei ou treino pouco.' : lvl === 'intermediate' ? 'Já treino há alguns meses.' : 'Treino pesado há anos.'}
                      </div>
                    </div>
                    {experienceLevel === lvl && <CheckCircle2 size={20} />}
                  </button>
                ))}
              </div>
              <NavButtons onBack={() => goToStep(4)} isSubmit isLoading={isLoading} nextLabel="Concluir" />
            </motion.div>
          )}
        </form>
      </motion.div>
    );
  };

  const renderContent = () => {
    switch (mode) {
      case 'welcome': return renderWelcome();
      case 'choice': return renderChoice();
      case 'login': return renderLogin();
      case 'forgot-password': return renderForgotPassword();
      case 'verify-email': return renderVerifyEmail();
      case 'signup': return renderSignup();
      default: return null;
    }
  };

  // ─────────────────────────────────────────────
  // Layout
  // ─────────────────────────────────────────────

  return (
    <div className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-black font-sans dark flex items-end md:items-center justify-center">
      {/* Background Image Carousel */}
      <AnimatePresence mode="wait">
        <motion.div key={currentSlide} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}
          className={cn('absolute inset-0 transition-all duration-700',
            ['login', 'signup', 'forgot-password', 'choice', 'verify-email'].includes(mode) && 'blur-md scale-110')}>
          <div className="absolute inset-0 bg-cover bg-center transition-transform duration-[10000ms]"
            style={{ backgroundImage: `url(${ONBOARDING_SLIDES[currentSlide].image})`, transform: isPaused ? 'scale(1.1)' : 'scale(1.2)' }} />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10 md:bg-black/20" />
        </motion.div>
      </AnimatePresence>

      {/* Content Container */}
      <div className="relative z-10 w-full p-0 md:p-8 flex flex-col items-center justify-center transition-all duration-700 max-w-[100%] sm:max-w-md md:max-w-2xl lg:max-w-5xl mx-auto">
        {/* Mobile Logo (Welcome only) */}
        <AnimatePresence>
          {mode === 'welcome' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.3 }}
              className="flex justify-center mb-6 lg:hidden">
              <div className="w-16 h-16 bg-white/10 backdrop-blur-xl rounded-2xl flex items-center justify-center border border-white/20 shadow-xl relative onboarding-icon-surface">
                <LogoBadge size={40} />
                <div className="absolute -bottom-2 opacity-80 bg-white text-black px-1.5 rounded text-[8px] font-black tracking-widest uppercase">Beta</div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Glass Panel */}
        <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }}
          className="w-full transition-all duration-500 shadow-2xl relative overflow-hidden bg-black/30 backdrop-blur-[40px] border border-white/10 border-b-0 rounded-t-[2.5rem] rounded-b-none md:rounded-[3rem] flex flex-col lg:flex-row theme-frosted-surface onboarding-surface">

          {/* Desktop Left Panel */}
          <div className="hidden lg:flex w-1/2 p-12 lg:p-16 flex-col justify-center border-r border-white/10 space-y-10 relative">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
            </div>
            <div className="relative z-10 flex justify-start">
              <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-3xl flex items-center justify-center border border-white/20 shadow-xl relative onboarding-icon-surface">
                <LogoBadge size={48} />
                <div className="absolute -bottom-2 opacity-80 bg-white text-black px-2 py-0.5 rounded text-[10px] font-black tracking-widest uppercase">Beta</div>
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={currentSlide} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.4 }} className="space-y-4 relative z-10">
                <h1 className="text-4xl xl:text-5xl font-serif font-black text-white leading-tight tracking-tight">
                  {ONBOARDING_SLIDES[currentSlide].title}
                </h1>
                <p className="text-lg text-white/70 font-medium leading-relaxed max-w-sm">
                  {ONBOARDING_SLIDES[currentSlide].subtitle}
                </p>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center gap-4 pt-4 relative z-10">
              <button onClick={() => handleSwipe(-1)} className="p-2 text-white/50 hover:text-white transition-colors"><ChevronLeft size={28} /></button>
              <div className="flex gap-2">
                {ONBOARDING_SLIDES.map((_, i) => (
                  <button key={i} onClick={() => { setCurrentSlide(i); setIsPaused(true); }}
                    className={cn('h-1.5 rounded-full transition-all duration-500',
                      currentSlide === i ? cn('w-10', GRADIENT_COLOR) : 'w-2 bg-white/20')} />
                ))}
              </div>
              <button onClick={() => handleSwipe(1)} className="p-2 text-white/50 hover:text-white transition-colors"><ChevronRight size={28} /></button>
            </div>
          </div>

          {/* Right Panel (Form) */}
          <div className="w-full lg:w-1/2 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center min-h-[400px] relative">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            </div>
            <div className="relative z-10 w-full h-full">
              <AnimatePresence mode="wait">
                {renderContent()}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Desktop click-zones for carousel */}
      {mode === 'welcome' && (
        <>
          <div className="absolute inset-y-0 left-0 w-1/4 z-30 hidden md:block cursor-pointer" onClick={() => handleSwipe(-1)} />
          <div className="absolute inset-y-0 right-0 w-1/4 z-30 hidden md:block cursor-pointer" onClick={() => handleSwipe(1)} />
        </>
      )}
    </div>
  );
}
