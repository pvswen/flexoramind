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
  ArrowLeft, Trash2, CheckCircle2, ShieldCheck, RefreshCcw, AlertTriangle
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { triggerHaptic } from '../utils/haptic';

import Logo from '../assets/logo.svg?url';

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Constants
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const ONBOARDING_SLIDES = [
  {
    eyebrow: 'ZenFit Mobile',
    title: 'Seu fitness no celular',
    subtitle: 'Acesse rotina, treinos e saúde em qualquer lugar.',
    tags: ['mobile', 'acesso', 'flexibilidade'],
    glowA: 'rgba(46,196,182,0.28)',
    glowB: 'rgba(58,134,255,0.3)',
  },
  {
    eyebrow: 'Treino',
    title: 'Registre treinos com facilidade',
    subtitle: 'Cargas, séries e progresso direto no app.',
    tags: ['treinos', 'cargas', 'progresso'],
    glowA: 'rgba(124,198,255,0.28)',
    glowB: 'rgba(46,196,182,0.24)',
  },
  {
    eyebrow: 'Saúde',
    title: 'Monitore saúde diariamente',
    subtitle: 'Água, alimentação e metas no seu bolso.',
    tags: ['água', 'alimentação', 'metas'],
    glowA: 'rgba(58,134,255,0.3)',
    glowB: 'rgba(148,163,184,0.22)',
  },
  {
    eyebrow: 'Mente',
    title: 'Equilíbrio mental integrado',
    subtitle: 'Diário, humor e clareza em um só lugar.',
    tags: ['diário', 'mente', 'equilíbrio'],
    glowA: 'rgba(46,196,182,0.22)',
    glowB: 'rgba(96,165,250,0.28)',
  },
  {
    eyebrow: 'Evolução',
    title: 'Acompanhe sua transformação',
    subtitle: 'Passos, XP e resumo para manter o ritmo.',
    tags: ['passos', 'xp', 'transformação'],
    glowA: 'rgba(250,204,21,0.2)',
    glowB: 'rgba(58,134,255,0.28)',
  },
];

const GRADIENT_COLOR = 'bg-gradient-to-r from-[#D8FFF4] via-[#6EE7D9] to-[#3A86FF]';
const INPUT_CLASS = 'w-full rounded-[1.35rem] border border-white/10 bg-[#0D182B] p-4 text-white placeholder:text-white/40 outline-none transition focus:border-[#7CC6FF] focus:bg-[#12203A] font-medium';
const SECONDARY_BTN_CLASS = 'w-full rounded-full border border-white/10 bg-[#0D182B] px-5 py-4 text-sm font-bold text-white transition hover:border-white/20 hover:bg-[#12203A] active:scale-[0.99]';
// Fields that go into private Firestore subcollection
const PRIVATE_FIELDS = ['weight', 'height', 'weightGoal', 'hydrationGoal', 'weightHistory', 'healthHistory', 'supplementLogs', 'diary'];
const GOOGLE_REDIRECT_PENDING_KEY = 'zenfit_google_redirect_pending';
const ATTEMPT_KEY = 'zenfit:onboarding:attempt:';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,64}$/;
const SIGNUP_FILL_MIN_MS = 2500;

type AuthAction = 'google' | 'login' | 'forgot' | 'signup' | 'verify';

const normalizeEmail = (value: string) => value.trim().toLowerCase();
const normalizeName = (value: string) => value.replace(/\s+/g, ' ').trim().slice(0, 60);
const readAttemptState = (action: AuthAction) => {
  if (typeof window === 'undefined') return { count: 0, lockUntil: 0, lastAt: 0 };
  try {
    return JSON.parse(window.localStorage.getItem(`${ATTEMPT_KEY}${action}`) || '{"count":0,"lockUntil":0,"lastAt":0}');
  } catch {
    return { count: 0, lockUntil: 0, lastAt: 0 };
  }
};
const writeAttemptState = (action: AuthAction, payload: { count: number; lockUntil: number; lastAt: number }) => {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(`${ATTEMPT_KEY}${action}`, JSON.stringify(payload));
    } catch {}
  }
};
const getLockMs = (action: AuthAction) => Math.max(0, readAttemptState(action).lockUntil - Date.now());
const registerAuthSuccess = (action: AuthAction) => writeAttemptState(action, { count: 0, lockUntil: 0, lastAt: Date.now() });
const registerAuthFailure = (action: AuthAction) => {
  const now = Date.now();
  const prev = readAttemptState(action);
  const count = now - prev.lastAt > 8 * 60 * 1000 ? 1 : prev.count + 1;
  const lockMs = count >= 4 ? [30_000, 60_000, 180_000, 300_000, 600_000][Math.min(count - 4, 4)] : 0;
  writeAttemptState(action, { count, lockUntil: lockMs ? now + lockMs : 0, lastAt: now });
  return lockMs;
};
const lockText = (ms: number) => {
  const seconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  return minutes > 0 ? `${minutes}m ${String(seconds % 60).padStart(2, '0')}s` : `${seconds}s`;
};
const authErrorMessage = (err: unknown, fallback: string) => {
  const code = String((err as { code?: string })?.code || '');
  if (code === 'auth/invalid-email') return 'Email invalido.';
  if (code === 'auth/network-request-failed') return 'Sem internet no momento.';
  if (code === 'auth/popup-blocked') return 'Popup bloqueado pelo navegador.';
  if (code === 'auth/too-many-requests') return 'Muitas tentativas. Aguarde.';
  if (['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential'].includes(code)) return 'Email ou senha invalidos.';
  if (code === 'auth/email-already-in-use') return 'Este email ja esta em uso.';
  if (code === 'auth/weak-password') return 'Senha fraca para o padrao exigido.';
  return fallback;
};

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

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Sub-components
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

function GoogleButton({ onClick, disabled, label }: { onClick: () => void; disabled?: boolean; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white px-4 py-4 text-sm font-bold text-slate-900 transition hover:bg-white/90 disabled:opacity-50"
    >
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5" />
      {label}
    </button>
  );
}

function Divider() {
  return (
    <div className="relative flex items-center py-2">
      <div className="flex-grow border-t border-[#334155]" />
      <span className="mx-4 flex-shrink-0 text-[10px] font-bold uppercase tracking-widest text-white/45">OU</span>
      <div className="flex-grow border-t border-[#334155]" />
    </div>
  );
}

function NavButtons({
  onBack, onNext, nextLabel = 'PrÃ³ximo', nextDisabled = false, isLoading = false, isSubmit = false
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
          className="flex-1 rounded-2xl border border-[#334155] bg-[#111827] py-4 text-xs font-bold uppercase tracking-widest text-white transition hover:bg-[#1F2937]"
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

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Main Component
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

type Mode = 'welcome' | 'choice' | 'login' | 'signup' | 'forgot-password' | 'verify-email';

export function Onboarding({ onComplete }: { onComplete?: () => void }) {
  const { updateState, user, state, isDataLoaded, setError: setGlobalError } = useAppContext();

  // â”€â”€ UI State â”€â”€
  const [mode, setMode] = useState<Mode>('welcome');
  const [step, setStep] = useState(1);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // â”€â”€ Form State â”€â”€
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
  const [onboardingInfo, setOnboardingInfo] = useState<string | null>(null);
  const [onboardingError, setOnboardingError] = useState<string | null>(null);
  const [signupStartedAt, setSignupStartedAt] = useState(Date.now());
  const [securityTrap, setSecurityTrap] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  const isGoogleUser = !!user?.providerData.some(p => p.providerId === 'google.com');
  const isNativePlatform = Capacitor.isNativePlatform();

  const clearFeedback = useCallback(() => {
    setOnboardingError(null);
    setOnboardingInfo(null);
    setGlobalError(null);
  }, [setGlobalError]);

  const setErrorFeedback = useCallback((message: string) => {
    setOnboardingInfo(null);
    setOnboardingError(message);
    setGlobalError(message);
  }, [setGlobalError]);

  const setInfoFeedback = useCallback((message: string) => {
    setOnboardingError(null);
    setOnboardingInfo(message);
    setGlobalError(null);
  }, [setGlobalError]);

  const canProceed = useCallback((action: AuthAction) => {
    const lockMs = getLockMs(action);
    if (!lockMs) return true;
    setErrorFeedback(`Muitas tentativas detectadas. Aguarde ${lockText(lockMs)}.`);
    return false;
  }, [setErrorFeedback]);

  const handleAuthFailure = useCallback((action: AuthAction, caught: unknown, fallback: string) => {
    const cooldown = registerAuthFailure(action);
    const base = authErrorMessage(caught, fallback);
    setErrorFeedback(`${base}${cooldown ? ` Novo bloqueio: ${lockText(cooldown)}.` : ''}`);
  }, [setErrorFeedback]);

  const completeGoogleAuth = useCallback((result: any) => {
    clearFeedback();
    const googleUser = result.user;
    const additionalInfo = getAdditionalUserInfo(result);
    const createdAt = googleUser.metadata?.creationTime ? new Date(googleUser.metadata.creationTime).getTime() : 0;
    const lastSignInAt = googleUser.metadata?.lastSignInTime ? new Date(googleUser.metadata.lastSignInTime).getTime() : 0;
    const isLikelyNewByMetadata = createdAt > 0 && lastSignInAt > 0 && Math.abs(createdAt - lastSignInAt) < 10000;
    const isNewUser = additionalInfo?.isNewUser ?? isLikelyNewByMetadata;
    registerAuthSuccess('google');

    if (googleUser.displayName) setName(normalizeName(googleUser.displayName));
    if (googleUser.email) setEmail(normalizeEmail(googleUser.email));
    if (googleUser.photoURL) setPhotoBase64(googleUser.photoURL);

    if (!isNewUser) {
      onComplete?.();
      return;
    }

    setMode('signup');
    setStep(1);
    setSignupStartedAt(Date.now());
    setInfoFeedback('Complete seu perfil para finalizar o cadastro.');
  }, [clearFeedback, onComplete, setInfoFeedback]);

  const finalizePendingGoogleFromCurrentUser = useCallback(() => {
    const hasPending = localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
    const currentUser = auth.currentUser;
    if (!hasPending || !currentUser) return false;

    const isGoogleAccount = currentUser.providerData.some(p => p.providerId === 'google.com');
    if (!isGoogleAccount) return false;

    localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);

    if (currentUser.displayName) setName(normalizeName(currentUser.displayName));
    if (currentUser.email) setEmail(normalizeEmail(currentUser.email));
    if (currentUser.photoURL) setPhotoBase64(currentUser.photoURL);

    const createdAt = currentUser.metadata?.creationTime ? new Date(currentUser.metadata.creationTime).getTime() : 0;
    const lastSignInAt = currentUser.metadata?.lastSignInTime ? new Date(currentUser.metadata.lastSignInTime).getTime() : 0;
    const isLikelyNewUser = createdAt > 0 && lastSignInAt > 0 && Math.abs(createdAt - lastSignInAt) < 10000;

    if (isLikelyNewUser || !state.name) {
      setMode('signup');
      setStep(1);
      setSignupStartedAt(Date.now());
    } else {
      onComplete?.();
    }

    setIsLoading(false);
    return true;
  }, [onComplete, state.name]);

  // â”€â”€ Slide Carousel Auto-advance â”€â”€
  useEffect(() => {
    if (mode !== 'welcome' || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % ONBOARDING_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [mode, isPaused]);

  useEffect(() => {
    if (mode === 'signup' && step === 1) {
      setSignupStartedAt(Date.now());
    }
  }, [mode, step]);

  // â”€â”€ Restore state for already-authenticated users â”€â”€
  useEffect(() => {
    if (!user || !isDataLoaded) return;

    // Email user who hasn't verified yet
    if (!user.emailVerified && !isGoogleUser) {
      setMode('verify-email');
      return;
    }

    // Authenticated user without a profile name â†’ fill form from Firebase profile
    if (!state.name && mode !== 'signup') {
      if (user.displayName && !name) setName(normalizeName(user.displayName));
      if (user.photoURL && !photoBase64) setPhotoBase64(user.photoURL);
      if (user.email && !email) setEmail(normalizeEmail(user.email));
      setMode('signup');
      setStep(1);
      setSignupStartedAt(Date.now());
    }
  }, [user, isDataLoaded, mode, state.name, name, photoBase64, email]);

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
          setErrorFeedback('Login com Google cancelado ou nao concluido.');
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!isMounted) return;
        localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
        setErrorFeedback(getGoogleLoginErrorMessage(err, isNativePlatform));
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
  }, [isNativePlatform, completeGoogleAuth, finalizePendingGoogleFromCurrentUser, setErrorFeedback]);

  useEffect(() => {
    if (!isNativePlatform) return;
    finalizePendingGoogleFromCurrentUser();
  }, [isNativePlatform, user, finalizePendingGoogleFromCurrentUser]);

  // â”€â”€ Helpers â”€â”€
  const handleSwipe = useCallback((dir: number) => {
    setIsPaused(true);
    setCurrentSlide(prev => (prev + dir + ONBOARDING_SLIDES.length) % ONBOARDING_SLIDES.length);
    setTimeout(() => setIsPaused(false), 5000);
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

  // â”€â”€ Immediate Firestore Save (bypass 800ms debounce) â”€â”€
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

  // â”€â”€ Auth Handlers â”€â”€
  const handleGoogleLogin = async () => {
    clearFeedback();
    if (!canProceed('google')) return;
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
      if (isGoogleUserCancelledError(err)) {
        setInfoFeedback('Login com Google cancelado.');
      } else {
        handleAuthFailure('google', err, getGoogleLoginErrorMessage(err, isNativePlatform));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setErrorFeedback('Informe um email valido.');
      return;
    }
    if (!password) {
      setErrorFeedback('Informe sua senha.');
      return;
    }
    if (!canProceed('login')) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorFeedback('Sem internet no momento.');
      return;
    }
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      registerAuthSuccess('login');
      setEmail(normalizedEmail);
      const isGoogleAccount = credential.user.providerData.some((provider) => provider.providerId === 'google.com');
      if (!credential.user.emailVerified && !isGoogleAccount) {
        setMode('verify-email');
        setInfoFeedback('Confirme seu email para continuar.');
        return;
      }
      onComplete?.();
    } catch (err: any) {
      handleAuthFailure('login', err, 'Erro ao fazer login. Verifique seu email e senha.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setErrorFeedback('Informe um email valido para recuperar a senha.');
      return;
    }
    if (!canProceed('forgot')) return;
    try {
      setIsLoading(true);
      await sendPasswordResetEmail(auth, normalizedEmail);
      registerAuthSuccess('forgot');
      setResetEmailSent(true);
      setInfoFeedback('Se o email existir, enviaremos o link de recuperacao em instantes.');
    } catch (err: any) {
      if (err?.code === 'auth/user-not-found') {
        registerAuthSuccess('forgot');
        setResetEmailSent(true);
        setInfoFeedback('Se o email existir, enviaremos o link de recuperacao em instantes.');
      } else {
        handleAuthFailure('forgot', err, 'Erro ao enviar email de recuperacao.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (securityTrap.trim()) {
      setErrorFeedback('Nao foi possivel validar a solicitacao.');
      return;
    }
    if (Date.now() - signupStartedAt < SIGNUP_FILL_MIN_MS) {
      setErrorFeedback('Validacao de seguranca ativa. Aguarde alguns segundos.');
      return;
    }
    if (!canProceed('signup')) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorFeedback('Sem internet no momento.');
      return;
    }

    const normalizedEmail = normalizeEmail(email);
    const normalizedDisplayName = normalizeName(name);
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setErrorFeedback('Informe um email valido.');
      return;
    }
    if (!normalizedDisplayName || normalizedDisplayName.length < 2) {
      setErrorFeedback('Informe seu nome completo.');
      return;
    }
    if (!dob) {
      setErrorFeedback('Informe sua data de nascimento.');
      return;
    }
    if (!height || !weight || !targetWeight) {
      setErrorFeedback('Preencha altura, peso atual e meta de peso.');
      return;
    }

    if (!auth.currentUser && !PASSWORD_REGEX.test(password)) {
      setErrorFeedback('Use uma senha forte com 8+ caracteres, maiuscula, minuscula, numero e simbolo.');
      return;
    }

    try {
      triggerHaptic('success');
      setIsLoading(true);

      // Step 1: Create email account (only for non-Google, non-authenticated users)
      if (!auth.currentUser) {
        const cred = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
        await sendEmailVerification(cred.user);
        registerAuthSuccess('signup');
        setMode('verify-email');
        setInfoFeedback('Conta criada. Verifique seu email para concluir o cadastro.');
        return;
      }

      // Step 2: Update Firebase Auth profile
      const finalPhoto = isGoogleUser
        ? (auth.currentUser?.photoURL || '')
        : photoBase64;

      await updateFirebaseProfile(auth.currentUser!, {
        displayName: normalizedDisplayName,
        photoURL: finalPhoto || null,
      });

      // Step 3: Build profile update
      const h = parseFloat(formatHeight(height));
      const w = parseFloat(weight);
      const tw = parseFloat(targetWeight);

      const profileUpdate = {
        name: normalizedDisplayName,
        email: normalizedEmail,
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

      registerAuthSuccess('signup');
      onComplete?.();
    } catch (err: any) {
      handleAuthFailure('signup', err, 'Erro ao criar conta. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyNow = async () => {
    clearFeedback();
    if (!canProceed('verify')) return;
    try {
      setIsLoading(true);
      if (!auth.currentUser) {
        setErrorFeedback('Sessao expirada. Faca login novamente.');
        return;
      }
      await auth.currentUser.reload();
      const isGoogleAccount = auth.currentUser.providerData.some((provider) => provider.providerId === 'google.com');
      if (!auth.currentUser.emailVerified && !isGoogleAccount) {
        setErrorFeedback('Ainda nao identificamos a verificacao do email.');
        return;
      }
      registerAuthSuccess('verify');
      setInfoFeedback('Email confirmado com sucesso.');
      onComplete?.();
    } catch (err) {
      handleAuthFailure('verify', err, 'Nao foi possivel confirmar o email agora.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    clearFeedback();
    if (!canProceed('verify')) return;
    try {
      setIsLoading(true);
      if (!auth.currentUser) {
        setErrorFeedback('Sessao expirada. Faca login novamente.');
        return;
      }
      await sendEmailVerification(auth.currentUser);
      registerAuthSuccess('verify');
      setInfoFeedback('Email de verificacao reenviado com sucesso.');
    } catch (err) {
      handleAuthFailure('verify', err, 'Nao foi possivel reenviar o email agora.');
    } finally {
      setIsLoading(false);
    }
  };

  const goToStep = (n: number) => {
    clearFeedback();
    triggerHaptic('light');
    setStep(n);
  };

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Render Modes
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  const renderWelcome = () => (
    <motion.div key="welcome" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="flex h-full w-full flex-col justify-center space-y-6 md:space-y-8">
      <AnimatePresence mode="wait">
        <motion.div key={`image-${currentSlide}`} initial={{ opacity: 0, y: 10, scale: 0.99 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.99 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="lg:hidden">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#09131F] p-5 shadow-xl">
            <div className="relative z-10 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[#334155] bg-[#111827] p-2 shadow-xl">
                    <img src={Logo} alt="ZenFit" className="h-full w-full object-contain" />
                    <div className="absolute -bottom-2 rounded bg-white px-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-black">BETA</div>
                  </div>
                  <div className="font-serif text-[2rem] font-black leading-none tracking-tighter text-white">
                    <span>Zen<span className="text-routine-gradient">Fit</span></span>
                  </div>
                </div>
                <div className="rounded-full border border-[#334155] bg-[#111827]/90 px-2.5 py-1 text-[10px] font-bold tracking-[0.2em] text-white/90">
                  {currentSlide + 1} / {ONBOARDING_SLIDES.length}
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {ONBOARDING_SLIDES[currentSlide].tags.map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-[#0D1A2B] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">{tag}</span>
                ))}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleSwipe(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-[#334155] bg-[#111827]/90 p-1.5 text-white/90 transition hover:bg-[#1F2937]"
              aria-label="Slide anterior"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => handleSwipe(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-[#334155] bg-[#111827]/90 p-1.5 text-white/90 transition hover:bg-[#1F2937]"
              aria-label="PrÃ³ximo slide"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </motion.div>
      </AnimatePresence>

      <AnimatePresence mode="wait">
        <motion.div key={currentSlide} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="space-y-3 text-center lg:hidden">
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

      <div className="flex items-center justify-center gap-2 pt-1 lg:hidden">
        {ONBOARDING_SLIDES.map((_, i) => (
          <button
            key={i}
            onClick={() => { setCurrentSlide(i); setIsPaused(true); }}
            className={cn('h-1.5 rounded-full transition-all duration-300', currentSlide === i ? cn('w-8', GRADIENT_COLOR) : 'w-1.5 bg-[#334155]')}
            aria-label={`Ir para slide ${i + 1}`}
          />
        ))}
      </div>

      <div className="space-y-4 lg:space-y-6 pt-4 lg:pt-0 w-full lg:max-w-sm mx-auto">
        <button onClick={() => setMode('choice')} className={cn('w-full text-dk py-4 rounded-full font-black text-sm md:text-base uppercase tracking-widest transition-all shadow-xl active:scale-95', GRADIENT_COLOR)}>
          Comecar agora
        </button>
        <button onClick={() => setMode('login')} className={SECONDARY_BTN_CLASS}>
          Ja tenho uma conta
        </button>
      </div>
    </motion.div>
  );

  const renderChoice = () => (
    <motion.div key="choice" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="space-y-6">
      <div className="text-center mb-8">
        <p className="mt-2 text-sm text-white/60">Escolha como deseja continuar</p>
      </div>
      <div className="space-y-4">
        <GoogleButton onClick={handleGoogleLogin} disabled={isLoading} label="Continuar com Google" />
        <Divider />
        <button onClick={() => setMode('login')} className={SECONDARY_BTN_CLASS}>
          Entrar com Email
        </button>
        <button onClick={() => { clearFeedback(); setMode('signup'); setStep(1); setSignupStartedAt(Date.now()); }} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg', GRADIENT_COLOR)}>
          Criar Nova Conta
        </button>
      </div>
      <button onClick={() => { clearFeedback(); setMode('welcome'); }} className="mt-4 w-full text-[10px] font-bold uppercase tracking-widest text-white/40 transition-colors hover:text-white">
        Voltar ao inÃ­cio
      </button>
    </motion.div>
  );

  const renderLogin = () => (
    <motion.div key="login" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="space-y-6">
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
            className={INPUT_CLASS}
            placeholder="seu@email.com" />
        </div>
        <div className="space-y-2">
          <div className="flex justify-between items-center ml-4">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Senha</label>
            <button type="button" onClick={() => { clearFeedback(); setResetEmailSent(false); setMode('forgot-password'); }} className="text-[10px] font-bold uppercase tracking-widest text-[#7CC6FF] transition-colors hover:text-white">
              Esqueceu a senha?
            </button>
          </div>
          <div className="relative">
            <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required
              className={cn(INPUT_CLASS, 'pr-12')}
              placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" />
            <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/40 transition hover:bg-[#111827] hover:text-white">
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>
        <div className="pt-4 space-y-4">
          <button type="submit" disabled={isLoading || !email || !password} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50', GRADIENT_COLOR)}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
          <button type="button" onClick={() => { clearFeedback(); setMode('choice'); }} className="w-full text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-white transition-colors">
            Voltar
          </button>
        </div>
      </form>
    </motion.div>
  );

  const renderForgotPassword = () => (
    <motion.div key="forgot-password" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="space-y-6">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#334155] bg-[#0B1220]">
          <Mail className="h-8 w-8 text-[#7CC6FF]" />
        </div>
        <h2 className="text-3xl font-serif font-black tracking-tight text-white">Recuperar senha</h2>
        <p className="text-white/60 text-sm mt-2">
          {resetEmailSent ? 'Solicitacao enviada com sucesso.' : 'Enviaremos um link seguro para redefinir sua senha.'}
        </p>
      </div>
      {!resetEmailSent ? (
        <form onSubmit={handleForgotPassword} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
              className={INPUT_CLASS}
              placeholder="seu@email.com" />
          </div>
          <div className="pt-4 space-y-4">
            <button type="submit" disabled={isLoading || !email} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg disabled:opacity-50', GRADIENT_COLOR)}>
              {isLoading ? 'Enviando...' : 'Enviar Link'}
            </button>
            <button type="button" onClick={() => { clearFeedback(); setMode('login'); }} className="flex w-full items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-white/40 transition-colors hover:text-white">
              <ArrowLeft size={12} /> Voltar para o login
            </button>
          </div>
        </form>
      ) : (
        <div className="pt-4">
          <button onClick={() => { clearFeedback(); setMode('login'); setResetEmailSent(false); }} className={cn('w-full text-dk py-4 rounded-full font-black text-sm uppercase tracking-widest transition-all shadow-lg', GRADIENT_COLOR)}>
            Voltar para o login
          </button>
        </div>
      )}
    </motion.div>
  );

  const renderVerifyEmail = () => (
    <motion.div key="verify-email" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="space-y-6">
      <div className="text-center mb-8">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#334155] bg-[#0B1220]">
          <ShieldCheck className="h-8 w-8 text-[#3A86FF]" />
        </div>
        <h2 className="text-3xl font-serif font-black text-white tracking-tight">Verifique seu E-mail</h2>
        <p className="text-white/60 text-sm mt-2">
          Enviamos um link de confirmaÃ§Ã£o para <strong>{user?.email || email}</strong>. Verifique sua caixa de entrada e spam.
        </p>
      </div>
      <div className="space-y-4">
        <button onClick={handleVerifyNow} className={cn('flex w-full items-center justify-center gap-2 rounded-full py-4 text-sm font-black uppercase tracking-widest text-dk shadow-lg transition-all', GRADIENT_COLOR)}>
          <RefreshCcw size={16} /> JÃ¡ verifiquei
        </button>
        <button
          onClick={handleResendVerification}
          disabled={isLoading}
          className={cn(SECONDARY_BTN_CLASS, 'disabled:cursor-not-allowed disabled:opacity-60')}
        >
          {isLoading ? 'Enviando...' : 'Reenviar E-mail'}
        </button>
      </div>
      <button onClick={async () => { await signOut(auth); clearFeedback(); setMode('welcome'); }} className="mt-4 w-full text-[10px] font-bold uppercase tracking-widest text-white/40 transition-colors hover:text-white">
        Sair e usar outro e-mail
      </button>
    </motion.div>
  );

  const renderSignup = () => {
    const isGoogle = isGoogleUser;

    return (
      <motion.div key="signup" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }}
        className="space-y-6 max-h-[75vh] md:max-h-[85vh] overflow-y-auto pr-2">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-serif font-black text-white tracking-tight">
            {isGoogle && step === 1 ? 'Complete seu Perfil' : user ? (state.gender === 'female' ? 'Bem-vinda' : 'Bem-vindo') : 'Criar Conta'}
          </h2>
          {isGoogle && step === 1 && <p className="mt-1 text-xs text-white/55">Finalize seu cadastro para comecar</p>}
          <div className="flex justify-center gap-1 mt-3">
            {[1, 2, 3, 4, 5].map(s => (
              <div key={s} className={cn('h-1 rounded-full transition-all duration-300', step === s ? 'w-6 bg-gradient-to-r from-[#2EC4B6] to-[#3A86FF]' : 'w-2 bg-[#334155]')} />
            ))}
          </div>
        </div>

        <form onSubmit={handleSignupSubmit} className="space-y-6">
          <input
            type="text"
            value={securityTrap}
            onChange={(e) => setSecurityTrap(e.target.value)}
            autoComplete="off"
            tabIndex={-1}
            aria-hidden
            className="hidden"
          />
          {/* Step 1: Credentials */}
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              {isGoogle && (
                <div className="mb-2 flex items-center gap-3 rounded-2xl border border-[#334155] bg-[#0B1220] px-5 py-3.5">
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-5 h-5 shrink-0" />
                  <div>
                    <p className="text-[11px] font-bold text-white/90">Conta Google conectada</p>
                    <p className="text-[10px] text-white/50">Email e senha gerenciados pelo Google</p>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Email</label>
                <div className="relative">
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                    disabled={isGoogle}
                    className={cn(INPUT_CLASS, isGoogle && 'cursor-not-allowed pr-12 opacity-60')}
                  />
                  {isGoogle && <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30"><Lock size={16} /></div>}
                </div>
              </div>

              {!isGoogle ? (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Senha</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={8}
                      className={cn(INPUT_CLASS, 'pr-12')} />
                    <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/40 transition hover:bg-[#111827] hover:text-white">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Senha</label>
                  <div className="relative">
                    <input type="password" value="placeholder" disabled placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                      className={cn(INPUT_CLASS, 'cursor-not-allowed pr-12 opacity-60 text-white/35')} />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30"><Lock size={16} /></div>
                  </div>
                </div>
              )}

              <NavButtons
                onBack={async () => {
                  if (user) { await signOut(auth); }
                  clearFeedback();
                  setMode('choice');
                  setStep(1);
                }}
                onNext={() => goToStep(2)}
                nextDisabled={!email || (!isGoogle && password.length < 8)}
              />
            </motion.div>
          )}

          {/* Step 2: Name & Photo */}
          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="flex flex-col items-center gap-4 mb-6">
                <div className="relative group">
                  <div className="relative flex h-24 w-24 cursor-pointer items-center justify-center overflow-hidden rounded-full border-2 border-dashed border-[#334155] bg-[#0B1220] transition-colors hover:border-[#3A86FF]"
                    onClick={() => fileInputRef.current?.click()}>
                    {photoBase64 ? (
                      <img src={photoBase64} alt="Profile" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <Camera className="text-white/45 transition-colors group-hover:text-[#7CC6FF]" />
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
                  className={INPUT_CLASS} />
              </div>

              <NavButtons
                onBack={async () => {
                  if (isGoogle) { await signOut(auth); clearFeedback(); setMode('welcome'); setStep(1); }
                  else { goToStep(1); }
                }}
                onNext={() => goToStep(3)}
                nextDisabled={!name}
              />
            </motion.div>
          )}

          {/* Step 3: DOB & Gender */}
          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Quando vocÃª nasceu?</label>
                <DatePicker value={dob} onChange={setDob} placeholder="Selecione sua data de nascimento"
                  className={INPUT_CLASS} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Qual seu gÃªnero?</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['male', 'female', 'other'] as const).map(g => (
                    <button key={g} type="button" onClick={() => setGender(g)}
                      className={cn('p-4 rounded-2xl border transition-all font-bold text-xs',
                        gender === g ? 'border-[#3A86FF] bg-[#3A86FF]/20 text-white' : 'border-[#334155] bg-[#0B1220] text-white/65')}>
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
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Altura (cm)</label>
                  <input type="text" inputMode="decimal" placeholder="170" value={height}
                    onChange={e => setHeight(e.target.value.replace(',', '.'))}
                    className={INPUT_CLASS} required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Peso Atual (kg)</label>
                  <input type="text" inputMode="decimal" placeholder="70" value={weight}
                    onChange={e => setWeight(e.target.value.replace(',', '.'))}
                    className={INPUT_CLASS} required />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest ml-4">Meta de Peso (kg)</label>
                <input type="text" inputMode="decimal" placeholder="65" value={targetWeight}
                  onChange={e => setTargetWeight(e.target.value.replace(',', '.'))}
                  className={INPUT_CLASS} required />
              </div>
              <NavButtons onBack={() => goToStep(3)} onNext={() => goToStep(5)} nextDisabled={!height || !weight || !targetWeight} />
            </motion.div>
          )}

          {/* Step 5: Experience Level + Submit */}
          {step === 5 && (
            <motion.div initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
              <div className="space-y-1 ml-4">
                <label className="text-[10px] font-bold text-white/40 uppercase tracking-widest">NÃ­vel de ExperiÃªncia</label>
                <div className="text-[9px] font-black uppercase tracking-wider text-[#7CC6FF] opacity-90">
                  Escolha para ajustar as sugestoes de treino
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3">
                {(['beginner', 'intermediate', 'advanced'] as const).map(lvl => (
                  <button key={lvl} type="button" onClick={() => setExperienceLevel(lvl)}
                    className={cn('p-4 rounded-2xl border transition-all text-left flex items-center justify-between',
                      experienceLevel === lvl ? 'border-[#3A86FF] bg-[#3A86FF]/20 text-white' : 'border-[#334155] bg-[#0B1220] text-white/65')}>
                    <div>
                      <div className="font-black uppercase tracking-widest text-xs">
                        {lvl === 'beginner' ? 'Iniciante' : lvl === 'intermediate' ? 'IntermediÃ¡rio' : 'AvanÃ§ado'}
                      </div>
                      <div className="text-[10px] opacity-70 font-medium">
                        {lvl === 'beginner' ? 'Nunca treinei ou treino pouco.' : lvl === 'intermediate' ? 'JÃ¡ treino hÃ¡ alguns meses.' : 'Treino pesado hÃ¡ anos.'}
                      </div>
                    </div>
                    {experienceLevel === lvl && <CheckCircle2 size={20} />}
                  </button>
                ))}
              </div>
              <div className="rounded-2xl border border-[#334155] bg-[#0B1220] p-3 text-xs leading-relaxed text-white/70">
                Camadas ativas: validacao de entrada, anti-bot, bloqueio por tentativas e confirmacao de email.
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

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Layout
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  return (
    <div className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-black font-sans dark flex items-end md:items-center justify-center">
      {/* Animated Gradient Background */}
      <AnimatePresence mode="wait">
        <motion.div key={currentSlide} initial={{ opacity: 0, scale: 1.05, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, y: -8 }} transition={{ duration: 0.22, ease: 'easeOut' }}
          className={cn('absolute inset-0 transition-all duration-700',
            ['login', 'signup', 'forgot-password', 'choice', 'verify-email'].includes(mode) && 'blur-md scale-110')}>
          <div className="absolute inset-0 bg-[linear-gradient(145deg,#020617_0%,#07111F_55%,#040A14_100%)]" />
          <motion.div className="absolute -left-20 top-[-16%] h-[24rem] w-[24rem] rounded-full blur-3xl" style={{ background: ONBOARDING_SLIDES[currentSlide].glowA }} animate={{ x: [0, 24, -14, 0], y: [0, -16, 12, 0], scale: [1, 1.08, 0.95, 1] }} transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }} />
          <motion.div className="absolute bottom-[-18%] right-[-8%] h-[25rem] w-[25rem] rounded-full blur-3xl" style={{ background: ONBOARDING_SLIDES[currentSlide].glowB }} animate={{ x: [0, -26, 12, 0], y: [0, 18, -10, 0], scale: [1.02, 0.94, 1.08, 1.02] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(2,6,23,0.95),rgba(2,6,23,0.45),rgba(2,6,23,0.2))]" />
        </motion.div>
      </AnimatePresence>

      {/* Content Container */}
      <div className="relative z-10 w-full p-0 md:p-8 flex flex-col items-center justify-center transition-all duration-700 max-w-[100%] sm:max-w-md md:max-w-2xl lg:max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 26 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: 'easeOut' }}
          className="relative flex w-full flex-col overflow-hidden rounded-none border border-[#1F2937] border-b-0 bg-[#04070F] shadow-2xl transition-all duration-500 md:rounded-[3rem] lg:flex-row onboarding-surface">

          {/* Desktop Left Panel */}
          <div className="relative hidden w-1/2 flex-col justify-between border-r border-[#1F2937] p-12 lg:flex lg:p-16">
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute left-0 top-0 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0B1220]/70 blur-3xl" />
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={currentSlide} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.22, ease: 'easeOut' }} className="relative z-10 flex flex-1 flex-col">
                <div className="relative flex h-full flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#09131F] p-8 shadow-xl">
                  <motion.div className="absolute -left-10 top-[-20%] h-40 w-40 rounded-full blur-3xl" style={{ background: ONBOARDING_SLIDES[currentSlide].glowA }} animate={{ x: [0, 14, -8, 0], y: [0, -10, 8, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
                  <motion.div className="absolute bottom-[-25%] right-[-10%] h-44 w-44 rounded-full blur-3xl" style={{ background: ONBOARDING_SLIDES[currentSlide].glowB }} animate={{ x: [0, -14, 10, 0], y: [0, 10, -8, 0] }} transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }} />
                  <div className="relative z-10 flex h-full flex-col gap-6">
                    <div className="flex items-center gap-4">
                      <div className="relative flex h-20 w-20 items-center justify-center rounded-3xl border border-[#334155] bg-[#111827] p-3 shadow-xl">
                        <img src={Logo} alt="ZenFit" className="h-full w-full object-contain" />
                        <div className="absolute -bottom-2 rounded bg-white px-2 py-0.5 text-[10px] font-black uppercase tracking-[0.2em] text-black">BETA</div>
                      </div>
                      <div className="font-serif text-5xl font-black leading-none tracking-tighter text-white">
                        <span>Zen<span className="text-routine-gradient">Fit</span></span>
                      </div>
                    </div>
                    <h1 className="text-4xl xl:text-5xl font-serif font-black text-white leading-tight tracking-tight">
                      {ONBOARDING_SLIDES[currentSlide].title}
                    </h1>
                    <p className="text-lg text-white/70 font-medium leading-relaxed max-w-sm">
                      {ONBOARDING_SLIDES[currentSlide].subtitle}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-2">
                      {ONBOARDING_SLIDES[currentSlide].tags.map((tag) => (
                        <span key={tag} className="rounded-full border border-white/10 bg-[#0D1A2B] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">{tag}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="flex items-center gap-4 pt-4 relative z-10">
              <button onClick={() => handleSwipe(-1)} className="p-2 text-white/60 transition-colors hover:text-white"><ChevronLeft size={28} /></button>
              <div className="flex gap-2">
                {ONBOARDING_SLIDES.map((_, i) => (
                  <button key={i} onClick={() => { setCurrentSlide(i); setIsPaused(true); }}
                    className={cn('h-1.5 rounded-full transition-all duration-500',
                      currentSlide === i ? cn('w-10', GRADIENT_COLOR) : 'w-2 bg-[#334155]')} />
                ))}
              </div>
              <button onClick={() => handleSwipe(1)} className="p-2 text-white/60 transition-colors hover:text-white"><ChevronRight size={28} /></button>
            </div>
          </div>

          {/* Right Panel (Form) */}
          <div className="w-full lg:w-1/2 p-6 sm:p-8 md:p-12 lg:p-16 flex flex-col justify-center min-h-[400px] relative overflow-hidden">
            <div className="absolute inset-0 pointer-events-none lg:hidden">
              <div className="absolute inset-0 bg-[linear-gradient(145deg,#06101C_0%,#081527_52%,#061423_100%)]" />
              <motion.div
                className="absolute -left-14 top-[-12%] h-52 w-52 rounded-full blur-3xl"
                style={{ background: ONBOARDING_SLIDES[currentSlide].glowA }}
                animate={{ x: [0, 16, -10, 0], y: [0, -12, 8, 0], scale: [1, 1.06, 0.95, 1] }}
                transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.div
                className="absolute bottom-[-16%] right-[-8%] h-56 w-56 rounded-full blur-3xl"
                style={{ background: ONBOARDING_SLIDES[currentSlide].glowB }}
                animate={{ x: [0, -16, 10, 0], y: [0, 14, -8, 0], scale: [1.02, 0.94, 1.07, 1.02] }}
                transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 right-0 h-64 w-64 -translate-y-1/2 translate-x-1/2 rounded-full bg-[#0B1220]/70 blur-3xl" />
            </div>
            <div className="relative z-10 w-full h-full">
              {onboardingError ? (
                <div className="mb-4 flex items-start gap-2 rounded-2xl border border-red-400/40 bg-red-500/15 p-3 text-sm text-red-100">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <p className="leading-relaxed">{onboardingError}</p>
                </div>
              ) : null}
              {!onboardingError && onboardingInfo ? (
                <div className="mb-4 flex items-start gap-2 rounded-2xl border border-blue-300/30 bg-blue-500/15 p-3 text-sm text-blue-100">
                  <ShieldCheck size={16} className="mt-0.5 shrink-0" />
                  <p className="leading-relaxed">{onboardingInfo}</p>
                </div>
              ) : null}
              <AnimatePresence mode="wait">
                {renderContent()}
              </AnimatePresence>
              <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#1F2937] bg-[#0B1220] px-3 py-2 text-[11px] text-white/65">
                <ShieldCheck size={14} className="shrink-0 text-[#82BEFF]" />
                Protecao de conta ativa com bloqueio automatico contra multiplas tentativas.
              </div>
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

