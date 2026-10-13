import { getAuthErrorMessage } from '../services/authMessages';
import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { useAppContext, defaultState } from '../context/AppContext';
import { writableUserDocument } from '../services/userDocument';
import { uploadProfilePhoto } from '../services/profilePhoto';
import { localDateKey } from '../utils/dateKey';
import { motion, AnimatePresence } from 'motion/react';
import { Capacitor } from '@capacitor/core';
import { cn } from '../lib/utils';
import {
  auth, googleProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updateProfile as updateFirebaseProfile, getAdditionalUserInfo,
  sendPasswordResetEmail, sendEmailVerification, db
} from '../firebase';
import { GoogleAuthProvider, OAuthProvider, signInWithCredential } from 'firebase/auth';
import { doc, runTransaction } from 'firebase/firestore';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  Camera, Eye, EyeOff,
  ArrowLeft, Trash2, CheckCircle2, AlertTriangle,
  Heart, Brain, TrendingUp, Target, Zap, Sparkles,
  Check, Sprout, ChevronRight, Trophy,
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { triggerHaptic } from '../utils/haptic';
import { ONBOARDING_VISUALS } from '../components/OnboardingVisuals';
import Logo from '../assets/logo.svg?url';

// ── Welcome slides data — Copywriting focado em transformação e benefícios ───
const WELCOME_SLIDES = [
  {
    title: 'Sua evolução começa aqui',
    subtitle: 'Treinos personalizados que se adaptam ao seu ritmo. Do iniciante ao avançado, cada repetição conta.',
    icon: Zap,
    badge: '🏋️‍♂️ Físico & Treinos',
    accent: '#22d3ee',
    gradient: 'from-indigo-500/20 via-blue-500/20 to-teal-500/20',
  },
  {
    title: 'Saúde em um só lugar',
    subtitle: 'Hidratação, sono reparador, jejum e refeições integradas em uma visão 360° do seu bem-estar diário.',
    icon: Heart,
    badge: '💧 Hábitos & Nutrição',
    accent: '#2dd4bf',
    gradient: 'from-teal-500/20 via-emerald-500/20 to-indigo-500/20',
  },
  {
    title: 'Corpo e mente em equilíbrio',
    subtitle: 'Registre seu humor, pratique respiração guiada antiestresse e esvazie a mente em um diário zen sem distrações.',
    icon: Brain,
    badge: '🧘 Mente Serena',
    accent: '#a78bfa',
    gradient: 'from-violet-500/20 via-purple-500/20 to-indigo-500/20',
  },
  {
    title: 'Conquistas que motivam',
    subtitle: 'Ganhe XP diário, suba de nível, proteja sua sequência com escudos e desbloqueie medalhas exclusivas.',
    icon: TrendingUp,
    badge: '🏆 Evolução RPG',
    accent: '#fbbf24',
    gradient: 'from-amber-500/20 via-orange-500/20 to-yellow-500/20',
  },
  {
    title: 'Metas claras, resultados reais',
    subtitle: 'Transforme grandes aspirações em pequenos passos consistentes. Acompanhe marcos e celebre cada vitória.',
    icon: Target,
    badge: '🎯 Metas & Prazos',
    accent: '#f43f5e',
    gradient: 'from-rose-500/20 via-pink-500/20 to-orange-500/20',
  },
] as const;

// Redesign "Duas metades": fundo escuro do app (#0F1420) com o tom do pilar de cada slide.
const CORPO_BG = 'linear-gradient(160deg, #0F1420 0%, #2A2416 55%, #0F1420 100%)';
const MENTE_BG = 'linear-gradient(160deg, #0F1420 0%, #22264A 55%, #0F1420 100%)';
const AMBOS_BG = 'linear-gradient(160deg, #0F1420 0%, #1C2338 55%, #0F1420 100%)';
const BG_GRADIENTS = [CORPO_BG, CORPO_BG, MENTE_BG, AMBOS_BG, AMBOS_BG];

// Botões com texto escuro: âmbar (Corpo) e índigo claro (Mente) do tema escuro.
const BTN_GRADIENTS = ['#F2A03D', '#F2A03D', '#9A99FF', '#9A99FF', '#9A99FF'];

const GRADIENT_COLOR = 'bg-[#9A99FF]';
const INPUT_CLASS = 'w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-indigo-400/60 focus:bg-white/10 focus:ring-2 focus:ring-indigo-400/20';
const SECONDARY_BTN_CLASS = 'w-full rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5 text-sm font-bold text-white transition hover:opacity-90 hover:scale-[1.01] hover:bg-white/10 hover:border-white/25 active:scale-[0.98] select-none';

const GOOGLE_REDIRECT_PENDING_KEY = 'flexoramind_google_redirect_pending';
const GOOGLE_REDIRECT_PENDING_KEY_LEGACY = 'zenfit_google_redirect_pending';
const ATTEMPT_KEY = 'flexoramind:onboarding:attempt:';
const ATTEMPT_KEY_LEGACY = 'zenfit:onboarding:attempt:';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d\s]).{8,64}$/;
const SIGNUP_FILL_MIN_MS = 2500;
const LAST_AUTH_PROVIDER_KEY = 'flexoramind:last_auth_provider';
const LAST_AUTH_PROVIDER_KEY_LEGACY = 'zenfit:last_auth_provider';
const LAST_SEEN_VERSION_KEY = 'flexoramind:last_seen_app_version';
const LAST_SEEN_VERSION_KEY_LEGACY = 'zenfit:last_seen_app_version';
const PENDING_RESTORE_VERSION_KEY = 'flexoramind:pending_google_restore_version';
const PENDING_RESTORE_VERSION_KEY_LEGACY = 'zenfit:pending_google_restore_version';

type AuthAction = 'google' | 'login' | 'forgot' | 'signup';

const normalizeEmail = (value: string) => value.trim().toLowerCase();
const normalizeName = (value: string) => value.replace(/\s+/g, ' ').trim().slice(0, 60);

const readStorageWithLegacy = (currentKey: string, legacyKey?: string) => {
  if (typeof window === 'undefined') return null;
  const currentValue = window.localStorage.getItem(currentKey);
  if (currentValue !== null) return currentValue;
  if (!legacyKey) return null;
  const legacyValue = window.localStorage.getItem(legacyKey);
  if (legacyValue !== null) {
    try {
      window.localStorage.setItem(currentKey, legacyValue);
    } catch {}
  }
  return legacyValue;
};

const writeStorageMirrored = (currentKey: string, value: string, legacyKey?: string) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(currentKey, value);
    if (legacyKey) {
      window.localStorage.setItem(legacyKey, value);
    }
  } catch {}
};

const removeStorageMirrored = (currentKey: string, legacyKey?: string) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(currentKey);
    if (legacyKey) {
      window.localStorage.removeItem(legacyKey);
    }
  } catch {}
};

const readAttemptState = (action: AuthAction) => {
  if (typeof window === 'undefined') return { count: 0, lockUntil: 0, lastAt: 0 };
  try {
    return JSON.parse(
      readStorageWithLegacy(`${ATTEMPT_KEY}${action}`, `${ATTEMPT_KEY_LEGACY}${action}`)
        || '{"count":0,"lockUntil":0,"lastAt":0}'
    );
  } catch {
    return { count: 0, lockUntil: 0, lastAt: 0 };
  }
};

const writeAttemptState = (action: AuthAction, payload: { count: number; lockUntil: number; lastAt: number }) => {
  writeStorageMirrored(`${ATTEMPT_KEY}${action}`, JSON.stringify(payload), `${ATTEMPT_KEY_LEGACY}${action}`);
};

const getRemainigLockTime = (action: AuthAction) => Math.max(0, readAttemptState(action).lockUntil - Date.now());
const markActionSuccess = (action: AuthAction) => writeAttemptState(action, { count: 0, lockUntil: 0, lastAt: Date.now() });

const recordActionFailure = (action: AuthAction) => {
  const now = Date.now();
  const state = readAttemptState(action);
  const count = now - state.lastAt > 8 * 60 * 1000 ? 1 : state.count + 1;
  const lockTime = count >= 4 ? [30_000, 60_000, 180_000, 300_000, 600_000][Math.min(count - 4, 4)] : 0;
  writeAttemptState(action, { count, lockUntil: lockTime ? now + lockTime : 0, lastAt: now });
  return lockTime;
};

const formatLockTime = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${String(s % 60).padStart(2, '0')}s` : `${s}s`;
};

const isGoogleUserCancelledError = (err: unknown) => {
  const code = (err as { code?: string })?.code;
  return code === 'auth/popup-closed-by-user' || code === 'native/google-cancelled';
};

const isAppleCancelledError = (err: unknown) => {
  const code = String((err as { code?: string })?.code || '');
  const message = String((err as { message?: string })?.message || '');
  return code === '1001' || /cancel/i.test(code) || /cancel/i.test(message);
};

function AppleMark() {
  return (
    <svg viewBox="0 0 17 20" width="17" height="20" aria-hidden="true" fill="currentColor">
      <path d="M14.1 10.6c0-2.5 2-3.7 2.1-3.8-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.3.8 1.4 0 2.3-1.2 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.8-1.1-2.8-4zM11.6 3.2c.7-.8 1.2-2 1-3.2-1 .1-2.2.7-3 1.5-.6.7-1.2 1.9-1.1 3.1 1.2.1 2.3-.6 3.1-1.4z" />
    </svg>
  );
}

function BrandLockup({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className={cn(
        'relative overflow-hidden rounded-2xl border border-white/20 bg-linear-to-br from-indigo-400/25 to-blue-500/25 shadow-[0_0_24px_rgba(132,131,245,0.25)]',
        compact ? 'size-10 p-1.5' : 'size-13 sm:size-14 p-2'
      )}>
        <img src={Logo} alt="FlexoraMind" className="size-full object-contain" />
      </div>
      <div>
        <div className={cn('font-serif font-black leading-none tracking-tight text-white', compact ? 'text-xl' : 'text-2xl sm:text-3xl')}>
          Flexora<span className="text-routine-gradient">Mind</span>
        </div>
        {!compact && (
          <p className="text-xs font-bold text-indigo-300/80 mt-1">
            Corpo & Mente em Harmonia
          </p>
        )}
      </div>
    </div>
  );
}

export function Onboarding({ onComplete }: { onComplete?: () => void }) {
  const { updateState, user, state, isDataLoaded, setError: setGlobalError } = useAppContext();
  const isNativePlatform = Capacitor.isNativePlatform();

  const [mode, setMode] = useState<'welcome' | 'choice' | 'login' | 'signup' | 'forgot'>('welcome');
  const [step, setStep] = useState(1);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [targetWeight, setTargetWeight] = useState('');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>('beginner');
  const [gender, setGender] = useState<'male' | 'female' | 'other'>('male');
  const [photoBase64, setPhotoBase64] = useState('');
  const [securityTrap, setSecurityTrap] = useState('');
  const [signupStartedAt, setSIgnupStartedAt] = useState(Date.now());
  const [resetSent, setResetSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);
  const autoRestoreAttemptedRef = useRef(false);

  const isGoogleUser = Boolean(user?.providerData?.some((p) => p.providerId === 'google.com'));
  const needPassword = !isGoogleUser && !auth.currentUser;

  const clearMessages = useCallback(() => {
    setErrorMsg('');
    setInfoMsg('');
    setFieldErrors({});
  }, []);

  const setErrorFeedback = useCallback((msg: string) => {
    setInfoMsg('');
    setErrorMsg(msg);
    setGlobalError(msg);
  }, [setGlobalError]);

  const setInfoFeedback = useCallback((msg: string) => {
    setErrorMsg('');
    setInfoMsg(msg);
  }, []);

  const canAttempt = useCallback((action: AuthAction) => {
    const remaining = getRemainigLockTime(action);
    if (remaining > 0) {
      setErrorFeedback(`Muitas tentativas. Aguarde ${formatLockTime(remaining)}.`);
      return false;
    }
    return true;
  }, [setErrorFeedback]);

  const handleAuthFailure = useCallback((action: AuthAction, err: unknown, fallback: string) => {
    const shouldApplyLock = action !== 'google';
    const lockTime = shouldApplyLock ? recordActionFailure(action) : 0;
    const msg = getAuthErrorMessage(err);
    setErrorFeedback(lockTime ? `${msg} Aguarde ${formatLockTime(lockTime)}.` : msg || fallback);
  }, [setErrorFeedback]);

  const handleAuthSuccess = useCallback((action: AuthAction) => {
    markActionSuccess(action);
  }, []);

  const registerAuthSuccess = handleAuthSuccess;

  const handleGoogleAuthComplete = useCallback((result: any) => {
    const adds = getAdditionalUserInfo(result);
    setEmail(normalizeEmail(result.user.email || ''));
    setName(normalizeName(result.user.displayName || ''));
    setPhotoBase64(result.user.photoURL || '');
    registerAuthSuccess('google');

    if (adds?.isNewUser || !state.name) {
      setMode('signup');
      setStep(1);
      setSIgnupStartedAt(Date.now());
      setInfoFeedback('Complete seu perfil para finalizar o cadastro.');
    } else {
      onComplete?.();
    }
  }, [state.name, registerAuthSuccess, setInfoFeedback, onComplete]);

  // Timer automático de slides com pause-on-hold
  useEffect(() => {
    if (mode !== 'welcome' || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % WELCOME_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [mode, isPaused]);

  // Marcação de versão para restore
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const lastSeenVersion = readStorageWithLegacy(LAST_SEEN_VERSION_KEY, LAST_SEEN_VERSION_KEY_LEGACY);
    if (lastSeenVersion && lastSeenVersion !== __APP_VERSION__) {
      writeStorageMirrored(PENDING_RESTORE_VERSION_KEY, __APP_VERSION__, PENDING_RESTORE_VERSION_KEY_LEGACY);
    }
    writeStorageMirrored(LAST_SEEN_VERSION_KEY, __APP_VERSION__, LAST_SEEN_VERSION_KEY_LEGACY);
  }, []);

  useEffect(() => {
    if (!user || !isDataLoaded) return;
    if (!state.name && mode !== 'signup') {
      if (user.displayName && !name) setName(normalizeName(user.displayName));
      if (user.photoURL && !photoBase64) setPhotoBase64(user.photoURL);
      if (user.email && !email) setEmail(normalizeEmail(user.email));
      setMode('signup');
      setStep(1);
      setSIgnupStartedAt(Date.now());
    }
  }, [user, isDataLoaded, mode, state.name, name, photoBase64, email]);

  useEffect(() => {
    if (isNativePlatform) return;
    let isMounted = true;
    const hadPending = readStorageWithLegacy(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY) === '1';
    if (hadPending) setIsLoading(true);

    const handleGoogleRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (!isMounted) return;
        if (result) {
          removeStorageMirrored(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY);
          handleGoogleAuthComplete(result);
          setIsLoading(false);
          return;
        }
        if (hadPending) {
          removeStorageMirrored(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY);
          setErrorFeedback('Login com Google cancelado.');
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!isMounted) return;
        removeStorageMirrored(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY);
        handleAuthFailure('google', err, 'Falha ao realizar login com Google.');
        setIsLoading(false);
      }
    };

    void handleGoogleRedirect();
    return () => { isMounted = false; };
  }, [isNativePlatform, setErrorFeedback, handleAuthFailure, handleGoogleAuthComplete]);

  // Silent restore para app nativo
  useEffect(() => {
    if (!isNativePlatform || user) return;
    if (autoRestoreAttemptedRef.current) return;
    if (typeof window === 'undefined') return;
    if (readStorageWithLegacy(PENDING_RESTORE_VERSION_KEY, PENDING_RESTORE_VERSION_KEY_LEGACY) !== __APP_VERSION__) return;
    if (readStorageWithLegacy(LAST_AUTH_PROVIDER_KEY, LAST_AUTH_PROVIDER_KEY_LEGACY) !== 'google.com') {
      removeStorageMirrored(PENDING_RESTORE_VERSION_KEY, PENDING_RESTORE_VERSION_KEY_LEGACY);
      return;
    }
    if (readStorageWithLegacy(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY) === '1') return;

    autoRestoreAttemptedRef.current = true;
    let active = true;

    const tryRestore = async () => {
      try {
        setIsLoading(true);
        const nativeResult = await FirebaseAuthentication.signInWithGoogle({
          skipNativeAuth: true,
          scopes: ['email', 'profile'],
          useCredentialManager: true,
        });
        const idToken = nativeResult.credential?.idToken ?? null;
        const accessToken = nativeResult.credential?.accessToken ?? null;
        if (!idToken && !accessToken) throw new Error('Google credential missing during silent restore.');

        const cred = GoogleAuthProvider.credential(idToken, accessToken);
        const authResult = await signInWithCredential(auth, cred);
        if (!active) return;

        setInfoFeedback('Sessão restaurada automaticamente.');
        handleGoogleAuthComplete(authResult);
      } catch (error) {
        console.info('[Onboarding] Silent Google restore skipped:', error);
      } finally {
        if (!active) return;
        removeStorageMirrored(PENDING_RESTORE_VERSION_KEY, PENDING_RESTORE_VERSION_KEY_LEGACY);
        setIsLoading(false);
      }
    };

    void tryRestore();
    return () => { active = false; };
  }, [isNativePlatform, user, handleGoogleAuthComplete, setInfoFeedback]);

  const handleGoogleLogin = useCallback(async () => {
    clearMessages();
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      removeStorageMirrored(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY);

      if (isNativePlatform) {
        let result: any;
        try {
          result = await FirebaseAuthentication.signInWithGoogle({
            skipNativeAuth: true,
            scopes: ['email', 'profile'],
            useCredentialManager: true,
          });
        } catch (err: any) {
          if (isGoogleUserCancelledError(err)) throw err;
          result = await FirebaseAuthentication.signInWithGoogle({
            skipNativeAuth: true,
            scopes: ['email', 'profile'],
            useCredentialManager: false,
          });
        }

        const idToken = result.credential?.idToken ?? null;
        const accessToken = result.credential?.accessToken ?? null;
        if (!idToken && !accessToken) throw { code: 'native/google-token-missing' };

        const cred = GoogleAuthProvider.credential(idToken, accessToken);
        const authResult = await signInWithCredential(auth, cred);
        handleGoogleAuthComplete(authResult);
      } else {
        try {
          const result = await signInWithPopup(auth, googleProvider);
          handleGoogleAuthComplete(result);
        } catch (popupErr: any) {
          if (isGoogleUserCancelledError(popupErr)) throw popupErr;

          const code = popupErr?.code;
          const shouldFallbackToRedirect = [
            'auth/popup-blocked',
            'auth/operation-not-supported-in-this-environment',
            'auth/cancelled-popup-request',
          ].includes(code || '');

          if (!shouldFallbackToRedirect) throw popupErr;

          writeStorageMirrored(GOOGLE_REDIRECT_PENDING_KEY, '1', GOOGLE_REDIRECT_PENDING_KEY_LEGACY);
          await signInWithRedirect(auth, googleProvider);
          return;
        }
      }
    } catch (err: any) {
      if (isGoogleUserCancelledError(err)) {
        setInfoFeedback('Login com Google cancelado.');
      } else {
        handleAuthFailure('google', err, 'Falha ao realizar login com Google.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [isNativePlatform, clearMessages, setInfoFeedback, handleAuthFailure, handleGoogleAuthComplete]);

  const isIosApp = isNativePlatform && Capacitor.getPlatform() === 'ios';

  const handleAppleLogin = useCallback(async () => {
    clearMessages();
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      const result = await FirebaseAuthentication.signInWithApple({ skipNativeAuth: true });
      const idToken = result.credential?.idToken;
      if (!idToken) throw { code: 'native/apple-token-missing' };
      const credential = new OAuthProvider('apple.com').credential({ idToken, rawNonce: result.credential?.nonce });
      const authResult = await signInWithCredential(auth, credential);
      handleGoogleAuthComplete(authResult);
    } catch (err: any) {
      if (isAppleCancelledError(err)) setInfoFeedback('Login com a Apple cancelado.');
      else handleAuthFailure('google', err, 'Falha ao entrar com a Apple.');
    } finally {
      setIsLoading(false);
    }
  }, [clearMessages, setInfoFeedback, handleAuthFailure, handleGoogleAuthComplete]);

  const handleEmailLogin = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setErrorFeedback('Email inválido.');
      return;
    }
    if (!password) {
      setErrorFeedback('Informe sua senha.');
      return;
    }
    if (!canAttempt('login')) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorFeedback('Sem internet no momento.');
      return;
    }
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      await signInWithEmailAndPassword(auth, normalizedEmail, password);
      registerAuthSuccess('login');
      setEmail(normalizedEmail);
      onComplete?.();
    } catch (err: any) {
      handleAuthFailure('login', err, 'Falha ao fazer login.');
    } finally {
      setIsLoading(false);
    }
  }, [email, password, clearMessages, setErrorFeedback, canAttempt, registerAuthSuccess, handleAuthFailure, onComplete]);

  const handleForgotPassword = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    const normalizedEmail = normalizeEmail(email);
    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setErrorFeedback('Email inválido.');
      return;
    }
    if (!canAttempt('forgot')) return;
    try {
      setIsLoading(true);
      await sendPasswordResetEmail(auth, normalizedEmail);
      registerAuthSuccess('forgot');
      setResetSent(true);
      setInfoFeedback('Se o email existir, você receberá o link em instantes.');
    } catch (err: any) {
      if ((err as any)?.code === 'auth/user-not-found') {
        registerAuthSuccess('forgot');
        setResetSent(true);
        setInfoFeedback('Se o email existir, você receberá o link em instantes.');
      } else {
        handleAuthFailure('forgot', err, 'Falha ao enviar email.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [email, clearMessages, setErrorFeedback, canAttempt, registerAuthSuccess, setInfoFeedback, handleAuthFailure]);

  const immediatelySaveProfile = useCallback(async (uid: string, partial: Record<string, unknown>) => {
    const ref = doc(db, 'users', uid);
    await runTransaction(db, async transaction => {
      const current = await transaction.get(ref);
      if (current.exists()) transaction.set(ref, writableUserDocument(partial), { merge: true });
      else transaction.set(ref, writableUserDocument({ ...defaultState, ...partial }));
    });
  }, []);

  const handleSignupSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();
    if (securityTrap.trim()) {
      setErrorFeedback('Não foi possível validar seu acesso.');
      return;
    }
    if (Date.now() - signupStartedAt < SIGNUP_FILL_MIN_MS) {
      setErrorFeedback('Aguarde um momento antes de continuar.');
      return;
    }
    if (!canAttempt('signup')) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorFeedback('Você está sem internet. Verifique e tente novamente.');
      return;
    }
    if (!acceptedTerms) {
      setErrorFeedback('Aceite os termos para continuar.');
      return;
    }

    const normEmail = normalizeEmail(email);
    const normName = normalizeName(name);
    if (!normEmail || !EMAIL_REGEX.test(normEmail)) {
      setErrorFeedback('Email inválido.');
      return;
    }
    if (!normName || normName.length < 2) {
      setErrorFeedback('Nome deve ter pelo menos 2 caracteres.');
      return;
    }
    if (!dob) {
      setErrorFeedback('Data de nascimento obrigatória.');
      return;
    }
    if (!height || !weight || !targetWeight) {
      setErrorFeedback('Preencha altura, peso e meta de peso.');
      return;
    }
    const h = parseFloat(height.replace(',', '.'));
    const w = parseFloat(weight.replace(',', '.'));
    const tw = parseFloat(targetWeight.replace(',', '.'));
    if (isNaN(h) || h < 50 || h > 280) {
      setErrorFeedback('Altura deve estar entre 50 e 280 cm.');
      return;
    }
    if (isNaN(w) || w < 20 || w > 400) {
      setErrorFeedback('Peso deve estar entre 20 e 400 kg.');
      return;
    }
    if (isNaN(tw) || tw < 20 || tw > 400) {
      setErrorFeedback('Meta de peso deve estar entre 20 e 400 kg.');
      return;
    }
    if (!auth.currentUser && !PASSWORD_REGEX.test(password)) {
      setErrorFeedback('Senha não atende aos requisitos de segurança.');
      return;
    }
    if (!auth.currentUser && password !== confirmPassword) {
      setErrorFeedback('As senhas não coincidem.');
      return;
    }

    try {
      triggerHaptic('success');
      setIsLoading(true);

      if (!auth.currentUser) {
        const credential = await createUserWithEmailAndPassword(auth, normEmail, password);
        // Sem a confirmação do email nada é salvo na nuvem; o link sai já no cadastro (B2).
        auth.languageCode = 'pt-BR';
        void sendEmailVerification(credential.user).catch(() => undefined);
      }

      const finalPhoto = await uploadProfilePhoto(auth.currentUser!.uid, photoBase64 || auth.currentUser?.photoURL || '');
      await updateFirebaseProfile(auth.currentUser!, {
        displayName: normName,
        ...(finalPhoto ? { photoURL: finalPhoto } : {}),
      });

      const hMeters = h / 100;
      const profile = {
        name: normName,
        email: normEmail,
        dob,
        gender,
        experienceLevel: level,
        height: hMeters,
        weight: w,
        weightGoal: tw,
        photoURL: finalPhoto || '',
        startDate: localDateKey(),
      };

      await immediatelySaveProfile(auth.currentUser!.uid, profile);
      updateState(profile);
      registerAuthSuccess('signup');

      // Tela suave de boas-vindas / celebração
      setIsFinishing(true);
      setTimeout(() => {
        onComplete?.();
      }, 1400);
    } catch (err: any) {
      handleAuthFailure('signup', err, 'Falha ao criar conta.');
      setIsLoading(false);
    }
  }, [
    securityTrap, signupStartedAt, email, password, confirmPassword, acceptedTerms,
    name, dob, height, weight, targetWeight, level, gender, photoBase64,
    clearMessages, setErrorFeedback, canAttempt, registerAuthSuccess,
    updateState, immediatelySaveProfile, handleAuthFailure, onComplete
  ]);

  const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    clearMessages();
    const file = e.target.files?.[0];
    if (!file) return;
    const MAX_FILE_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_FILE_SIZE) {
      setErrorFeedback('Imagem muito grande. Máximo 5 MB.');
      return;
    }
    if (!file.type.startsWith('image/')) {
      setErrorFeedback('Formato inválido. Envie uma imagem.');
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => setErrorFeedback('Falha ao ler a imagem. Tente outra.');
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string' || !result.startsWith('data:image/')) {
        setErrorFeedback('Formato de imagem inválido.');
        return;
      }
      const img = new Image();
      img.onerror = () => setErrorFeedback('Imagem corrompida. Tente outra.');
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height: h } = img;
        const MAX = 240;
        if (width > h) { if (width > MAX) { h = (h * MAX) / width; width = MAX; } }
        else { if (h > MAX) { width = (width * MAX) / h; h = MAX; } }
        canvas.width = width;
        canvas.height = h;
        canvas.getContext('2d')?.drawImage(img, 0, 0, width, h);
        setPhotoBase64(canvas.toDataURL('image/jpeg', 0.8));
        triggerHaptic('light');
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }, [clearMessages, setErrorFeedback]);

  const validateStep = useCallback((targetStep: number): boolean => {
    clearMessages();
    const errors: Record<string, string> = {};

    if (targetStep === 1) {
      const normEmail = normalizeEmail(email);
      if (!normEmail || !EMAIL_REGEX.test(normEmail)) errors.email = 'Informe um email válido.';
      if (needPassword) {
        if (!password) errors.password = 'Crie uma senha.';
        else if (!PASSWORD_REGEX.test(password)) errors.password = 'Mín. 8 caracteres com maiúscula, minúscula, número e símbolo.';
        if (password !== confirmPassword) errors.confirmPassword = 'As senhas não coincidem.';
      }
      if (!acceptedTerms) errors.terms = 'Aceite os termos para continuar.';
    }
    if (targetStep === 2) {
      const normName = normalizeName(name);
      if (!normName || normName.length < 2) errors.name = 'Nome deve ter pelo menos 2 caracteres.';
    }
    if (targetStep === 3) {
      if (!dob) errors.dob = 'Selecione sua data de nascimento.';
    }
    if (targetStep === 4) {
      const h = parseFloat(height.replace(',', '.'));
      const w = parseFloat(weight.replace(',', '.'));
      const tw = parseFloat(targetWeight.replace(',', '.'));
      if (!height || isNaN(h) || h < 50 || h > 280) errors.height = 'Altura entre 50 e 280 cm.';
      if (!weight || isNaN(w) || w < 20 || w > 400) errors.weight = 'Peso entre 20 e 400 kg.';
      if (!targetWeight || isNaN(tw) || tw < 20 || tw > 400) errors.targetWeight = 'Meta entre 20 e 400 kg.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstMsg = Object.values(errors)[0];
      setErrorFeedback(firstMsg);
      triggerHaptic('error');
      return false;
    }
    setFieldErrors({});
    return true;
  }, [email, password, confirmPassword, acceptedTerms, name, dob, height, weight, targetWeight, needPassword, clearMessages, setErrorFeedback]);

  const advanceStep = useCallback((from: number, to: number) => {
    if (validateStep(from)) {
      triggerHaptic('light');
      setStep(to);
      clearMessages();
    }
  }, [validateStep, clearMessages]);

  // ── IMC ao vivo para o Passo 4 ─────────────────────────────────────────────
  const liveBmiInfo = useMemo(() => {
    const rawH = parseFloat(height.replace(',', '.'));
    const w = parseFloat(weight.replace(',', '.'));
    const tw = parseFloat(targetWeight.replace(',', '.'));
    if (isNaN(rawH) || isNaN(w) || rawH <= 0 || w <= 0) return null;

    const hM = rawH > 3 ? rawH / 100 : rawH;
    const bmi = w / (hM * hM);
    let category = '';
    let categoryColor = '';

    if (bmi < 18.5) {
      category = 'Abaixo do peso';
      categoryColor = 'text-blue-400 bg-blue-500/15 border-blue-400/30';
    } else if (bmi < 25) {
      category = 'Peso saudável';
      categoryColor = 'text-emerald-400 bg-emerald-500/15 border-emerald-400/30';
    } else if (bmi < 30) {
      category = 'Sobrepeso';
      categoryColor = 'text-amber-400 bg-amber-500/15 border-amber-400/30';
    } else {
      category = 'Obesidade';
      categoryColor = 'text-red-400 bg-red-500/15 border-red-400/30';
    }

    const deltaWeight = !isNaN(tw) && tw > 0 ? (w - tw).toFixed(1) : null;

    return {
      bmi: bmi.toFixed(1),
      category,
      categoryColor,
      deltaWeight,
    };
  }, [height, weight, targetWeight]);

  const stepTitleByNumber: Record<number, string> = {
    1: 'Criar sua conta',
    2: 'Identidade & Perfil',
    3: 'Data de nascimento',
    4: 'Medidas e objetivos',
    5: 'Seu ritmo de treino',
  };

  const stepDescriptionByNumber: Record<number, string> = {
    1: 'Acesse de qualquer dispositivo e salve seu progresso.',
    2: 'Como você deseja ser chamado na sua jornada?',
    3: 'Usamos sua data para calcular gastos calóricos com precisão.',
    4: 'Seus dados corporais para calcular métricas e metas de saúde.',
    5: 'Escolha seu ponto de partida para treinos adaptados.',
  };

  const signupProgress = Math.min(100, Math.max(20, step * 20));
  const CurrentSlideVisual = ONBOARDING_VISUALS[currentSlide];

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#02030a] text-white">

      {/* ── BACKGROUND DINÂMICO AURORA ─────────────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          key="background-aurora"
          className="absolute inset-0 h-full w-full opacity-60 transition-colors duration-1000"
          animate={{ background: BG_GRADIENTS[currentSlide] }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        />
        <div className="absolute inset-0 bg-[#02030a]/50 backdrop-blur-[60px]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-transparent to-transparent" />
      </div>

      {/* ── TELA DE CELEBRACAO / SUCESSO ─────────────────────────────────────── */}
      <AnimatePresence>
        {isFinishing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#02030a]/95 backdrop-blur-2xl p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.6, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', damping: 12 }}
              className="flex size-24 items-center justify-center rounded-3xl bg-linear-to-tr from-indigo-400 to-blue-600 shadow-[0_0_50px_rgba(132,131,245,0.5)] mb-6"
            >
              <Sparkles size={46} className="text-white animate-pulse" />
            </motion.div>
            <h2 className="font-serif text-3xl font-black text-white">Tudo pronto!</h2>
            <p className="mt-2 text-sm text-indigo-200/80 max-w-xs">
              Personalizando sua experiência no FlexoraMind...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── WELCOME CAROUSEL (mode === 'welcome') ────────────────────────────── */}
      {mode === 'welcome' && (
        <div className="relative z-10 flex min-h-[100dvh] flex-col justify-between max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-6 sm:py-10">
          
          {/* Top Bar: Stories Progress + Brand + Entrar */}
          <div className="space-y-4">
            {/* Stories Progress Bar */}
            <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
              {WELCOME_SLIDES.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    setCurrentSlide(index);
                    setIsPaused(true);
                  }}
                  className="h-1.5 rounded-full bg-white/20 overflow-hidden relative cursor-pointer"
                  title={slide.badge}
                >
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-300',
                      index < currentSlide
                        ? 'w-full bg-indigo-400'
                        : index === currentSlide
                          ? 'w-full bg-indigo-300 shadow-[0_0_8px_rgba(132,131,245,0.8)]'
                          : 'w-0'
                    )}
                  />
                </button>
              ))}
            </div>

            {/* Header: Logo & Botão Entrar */}
            <div className="flex items-center justify-between pt-1">
              <BrandLockup compact />
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  clearMessages();
                  setMode('login');
                }}
                className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-black tracking-wider text-white hover:bg-white/10 hover:border-white/30 transition active:scale-95 select-none"
              >
                Entrar
              </button>
            </div>
          </div>

          {/* Central Hero: Visual Contextual Interativo + Título */}
          <div
            className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-12 my-auto py-6"
            onPointerDown={() => setIsPaused(true)}
            onPointerUp={() => setIsPaused(false)}
            onPointerCancel={() => setIsPaused(false)}
          >
            {/* Visual Contextual do Slide */}
            <div className="w-full lg:w-1/2 flex items-center justify-center order-1 lg:order-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: -16 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="w-full flex justify-center"
                >
                  <CurrentSlideVisual />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Texto do Slide */}
            <div className="w-full lg:w-1/2 text-center lg:text-left space-y-4 order-2 lg:order-1">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.35, ease: 'easeOut' }}
                  className="space-y-3"
                >
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-400/10 px-3 py-1 text-[12.5px] font-black tracking-wider text-indigo-300">
                    {WELCOME_SLIDES[currentSlide].badge}
                  </span>
                  <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight">
                    {WELCOME_SLIDES[currentSlide].title}
                  </h1>
                  <p className="text-sm sm:text-base text-blue-100/70 leading-relaxed max-w-lg mx-auto lg:mx-0">
                    {WELCOME_SLIDES[currentSlide].subtitle}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Area: CTAs */}
          <div className="w-full max-w-md mx-auto space-y-3 pt-2">
            <motion.button
              onClick={() => {
                triggerHaptic('medium');
                clearMessages();
                setMode('choice');
              }}
              animate={{ background: BTN_GRADIENTS[currentSlide] }}
              transition={{ duration: 0.8 }}
              className="w-full rounded-2xl py-4 text-[15px] font-black text-slate-950 shadow-xl shadow-indigo-500/25 transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98] select-none"
            >
              Começar Gratuitamente
            </motion.button>
            <button
              type="button"
              onClick={() => {
                triggerHaptic('light');
                clearMessages();
                setMode('choice');
              }}
              className="w-full text-center text-xs font-bold text-white/50 hover:text-white transition py-1"
            >
              Criar conta com email ou Google
            </button>
          </div>
        </div>
      )}

      {/* ── AUTH & SIGNUP MODES (Split screen no desktop / Card modal no mobile) ── */}
      {mode !== 'welcome' && (
        <div className="relative z-10 flex min-h-[100dvh] items-center justify-center p-4 sm:p-6 lg:p-12">
          
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-8 items-center">
            
            {/* Coluna Visual (Desktop / Tablet) */}
            <div className="hidden lg:flex flex-col items-start justify-center space-y-6 pr-6">
              <BrandLockup />
              <div className="rounded-3xl border border-white/15 bg-white/[0.03] backdrop-blur-xl p-8 w-full shadow-2xl">
                <CurrentSlideVisual />
                <div className="mt-6 pt-5 border-t border-white/10">
                  <span className="text-xs font-black tracking-wider text-indigo-300">
                    {WELCOME_SLIDES[currentSlide].badge}
                  </span>
                  <h3 className="font-serif text-xl font-black text-white mt-1">
                    {WELCOME_SLIDES[currentSlide].title}
                  </h3>
                  <p className="text-xs text-white/60 mt-1 leading-relaxed">
                    {WELCOME_SLIDES[currentSlide].subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Coluna do Formulário */}
            <motion.div
              key={mode}
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
              className="w-full max-w-[480px] mx-auto rounded-[32px] border border-white/15 bg-[#050a1a]/85 backdrop-blur-2xl p-6 sm:p-8 shadow-[0_24px_60px_rgba(0,0,0,0.6)]"
            >
              {/* Header Mobile com Logo */}
              <div className="flex lg:hidden items-center justify-between mb-5">
                <BrandLockup compact />
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic('light');
                    clearMessages();
                    setMode('welcome');
                  }}
                  className="p-2 rounded-xl bg-white/5 text-white/60 hover:text-white transition"
                >
                  <ArrowLeft size={16} />
                </button>
              </div>

              {/* Mensagens de Feedback */}
              {errorMsg && (
                <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-500/40 bg-red-500/15 p-3.5 text-xs text-red-100">
                  <AlertTriangle size={16} className="shrink-0 text-red-400 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
              {infoMsg && (
                <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-indigo-400/40 bg-indigo-500/15 p-3.5 text-xs text-indigo-100">
                  <CheckCircle2 size={16} className="shrink-0 text-indigo-300 mt-0.5" />
                  <span>{infoMsg}</span>
                </div>
              )}

              {/* ── CHOICE MODE ── */}
              {mode === 'choice' && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-2xl sm:text-3xl font-black text-white">Criar sua conta</h2>
                    <p className="text-xs sm:text-sm text-blue-100/70">
                      Escolha como deseja acessar sua jornada no FlexoraMind.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    {/* Botão Google */}
                    <button
                      type="button"
                      onClick={handleGoogleLogin}
                      disabled={isLoading}
                      className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white px-4 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98] disabled:opacity-60 select-none"
                    >
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="size-5" />
                      Continuar com Google
                    </button>

                    {isIosApp && (
                      // A Apple exige "Entrar com a Apple" quando o app oferece login com Google (diretriz 4.8).
                      <button
                        type="button"
                        onClick={handleAppleLogin}
                        disabled={isLoading}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-black px-4 py-3.5 text-sm font-bold text-white shadow-lg transition hover:opacity-95 active:scale-[0.98] disabled:opacity-60 select-none"
                      >
                        <AppleMark />
                        Continuar com a Apple
                      </button>
                    )}

                    <div className="flex items-center gap-3 py-1">
                      <div className="h-px flex-1 bg-white/10" />
                      <span className="text-xs tracking-wider text-white/40 font-bold">ou</span>
                      <div className="h-px flex-1 bg-white/10" />
                    </div>

                    {/* Botão Email */}
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        clearMessages();
                        setMode('signup');
                        setStep(1);
                        setSIgnupStartedAt(Date.now());
                      }}
                      className={cn('w-full rounded-2xl py-3.5 text-sm font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98] select-none', GRADIENT_COLOR)}
                    >
                      Cadastrar com email
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        clearMessages();
                        setMode('login');
                      }}
                      className={SECONDARY_BTN_CLASS}
                    >
                      Já tenho uma conta
                    </button>
                  </div>

                  <div className="pt-2 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        clearMessages();
                        setMode('welcome');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition"
                    >
                      <ArrowLeft size={14} /> Voltar ao início
                    </button>
                  </div>
                </div>
              )}

              {/* ── LOGIN MODE ── */}
              {mode === 'login' && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-2xl sm:text-3xl font-black text-white">Entrar na conta</h2>
                    <p className="text-xs sm:text-sm text-blue-100/70">
                      Que bom ter você de volta!
                    </p>
                  </div>

                  {/* Google Login Rápido */}
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={isLoading}
                    className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-white px-4 py-3 text-sm font-bold text-slate-950 shadow-md transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60 select-none"
                  >
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="size-5" />
                    Entrar com Google
                  </button>

                  {isIosApp && (
                    <button
                      type="button"
                      onClick={handleAppleLogin}
                      disabled={isLoading}
                      className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/20 bg-black px-4 py-3 text-sm font-bold text-white shadow-md transition hover:opacity-90 active:scale-[0.98] disabled:opacity-60 select-none"
                    >
                      <AppleMark />
                      Entrar com a Apple
                    </button>
                  )}

                  <div className="flex items-center gap-3 py-0.5">
                    <div className="h-px flex-1 bg-white/10" />
                    <span className="text-xs tracking-wider text-white/40 font-bold">ou com email</span>
                    <div className="h-px flex-1 bg-white/10" />
                  </div>

                  <form onSubmit={handleEmailLogin} className="space-y-3.5">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-white/60">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu@email.com"
                        autoComplete="email"
                        className={INPUT_CLASS}
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-xs font-bold text-white/60">Senha</label>
                        <button
                          type="button"
                          onClick={() => {
                            clearMessages();
                            setResetSent(false);
                            setMode('forgot');
                          }}
                          className="text-[12.5px] font-bold text-indigo-300 hover:text-indigo-200 transition"
                        >
                          Esqueceu a senha?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Sua senha"
                          autoComplete="current-password"
                          className={cn(INPUT_CLASS, 'pr-11')}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className={cn('w-full rounded-2xl py-3.5 text-sm font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98] disabled:opacity-60 select-none mt-2', GRADIENT_COLOR)}
                    >
                      {isLoading ? 'Entrando...' : 'Entrar'}
                    </button>
                  </form>

                  <div className="pt-2 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        clearMessages();
                        setMode('signup');
                        setStep(1);
                      }}
                      className="text-indigo-300 font-bold hover:underline"
                    >
                      Não tem conta? Cadastre-se
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        clearMessages();
                        setMode('choice');
                      }}
                      className="text-white/40 hover:text-white transition"
                    >
                      Voltar
                    </button>
                  </div>
                </div>
              )}

              {/* ── FORGOT PASSWORD MODE ── */}
              {mode === 'forgot' && (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <h2 className="font-serif text-2xl sm:text-3xl font-black text-white">Recuperar senha</h2>
                    <p className="text-xs sm:text-sm text-blue-100/70">
                      Informe seu email para receber o link de redefinição.
                    </p>
                  </div>

                  {!resetSent ? (
                    <form onSubmit={handleForgotPassword} className="space-y-4">
                      <div>
                        <label className="mb-1 block text-xs font-bold text-white/60">Email cadastrado</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="seu@email.com"
                          autoComplete="email"
                          className={INPUT_CLASS}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isLoading}
                        className={cn('w-full rounded-2xl py-3.5 text-sm font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98] disabled:opacity-60 select-none', GRADIENT_COLOR)}
                      >
                        {isLoading ? 'Enviando link...' : 'Enviar link de recuperação'}
                      </button>
                    </form>
                  ) : (
                    <div className="space-y-3">
                      <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/15 p-4 text-xs text-emerald-100">
                        <CheckCircle2 size={20} className="mb-1 text-emerald-300" />
                        Se o email estiver cadastrado, as instruções foram enviadas para a sua caixa de entrada.
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          clearMessages();
                          setResetSent(false);
                          setMode('login');
                        }}
                        className={cn('w-full rounded-2xl py-3.5 text-sm font-black tracking-wider text-slate-950 shadow-md transition select-none', GRADIENT_COLOR)}
                      >
                        Voltar ao login
                      </button>
                    </div>
                  )}

                  <div className="text-center pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('light');
                        clearMessages();
                        setMode('login');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs text-white/40 hover:text-white transition"
                    >
                      <ArrowLeft size={14} /> Voltar ao login
                    </button>
                  </div>
                </div>
              )}

              {/* ── SIGNUP WIZARD (5 PASSOS) ── */}
              {mode === 'signup' && (
                <div className="space-y-5">
                  {/* Progress Header */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[12.5px] font-bold">
                      <span className="tracking-wider text-indigo-300">
                        Passo {step} de 5
                      </span>
                      <span className="text-white/50">{signupProgress}% completo</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-linear-to-r from-indigo-400 via-teal-400 to-blue-500"
                        initial={{ width: 0 }}
                        animate={{ width: `${signupProgress}%` }}
                        transition={{ duration: 0.4 }}
                      />
                    </div>
                  </div>

                  {/* Title & Desc */}
                  <div className="space-y-1">
                    <h2 className="font-serif text-xl sm:text-2xl font-black text-white leading-tight">
                      {stepTitleByNumber[step]}
                    </h2>
                    <p className="text-xs text-blue-100/70">
                      {stepDescriptionByNumber[step]}
                    </p>
                  </div>

                  <form onSubmit={handleSignupSubmit} className="space-y-4">
                    <input
                      type="text"
                      value={securityTrap}
                      onChange={(e) => setSecurityTrap(e.target.value)}
                      className="hidden"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                    />

                    {/* ── Passo 1: Conta & Senha com Checklist Dinâmico ── */}
                    {step === 1 && (
                      <div className="space-y-3.5">
                        <div>
                          <label className="mb-1 block text-xs font-bold text-white/70">Seu email</label>
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={isGoogleUser}
                            placeholder="seu@email.com"
                            autoComplete="email"
                            className={cn(INPUT_CLASS, fieldErrors.email && 'border-red-500/60')}
                          />
                          {fieldErrors.email && <p className="mt-1 text-[12.5px] text-red-400">{fieldErrors.email}</p>}
                        </div>

                        {needPassword && (
                          <>
                            <div>
                              <label className="mb-1 block text-xs font-bold text-white/70">Crie uma senha forte</label>
                              <div className="relative">
                                <input
                                  type={showPassword ? 'text' : 'password'}
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}
                                  placeholder="Mínimo 8 caracteres"
                                  autoComplete="new-password"
                                  className={cn(INPUT_CLASS, 'pr-11', fieldErrors.password && 'border-red-500/60')}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword(!showPassword)}
                                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                                >
                                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                              </div>

                              {/* Checklist Visual de Requisitos de Senha */}
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {[
                                  { test: password.length >= 8, label: '8+ dígitos' },
                                  { test: /[A-Z]/.test(password), label: 'Maiúscula' },
                                  { test: /[a-z]/.test(password), label: 'Minúscula' },
                                  { test: /\d/.test(password), label: 'Número' },
                                  { test: /[^A-Za-z\d\s]/.test(password), label: 'Símbolo (!@#)' },
                                ].map((req) => (
                                  <span
                                    key={req.label}
                                    className={cn(
                                      'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold border transition-all',
                                      req.test
                                        ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                        : 'border-white/10 bg-white/5 text-white/40'
                                    )}
                                  >
                                    <Check size={10} className={req.test ? 'text-emerald-400' : 'opacity-20'} />
                                    {req.label}
                                  </span>
                                ))}
                              </div>
                              {fieldErrors.password && <p className="mt-1 text-[12.5px] text-red-400">{fieldErrors.password}</p>}
                            </div>

                            <div>
                              <label className="mb-1 block text-xs font-bold text-white/70">Confirmar senha</label>
                              <div className="relative">
                                <input
                                  type={showConfirmPassword ? 'text' : 'password'}
                                  value={confirmPassword}
                                  onChange={(e) => setConfirmPassword(e.target.value)}
                                  placeholder="Repita sua senha"
                                  autoComplete="new-password"
                                  className={cn(INPUT_CLASS, 'pr-11', fieldErrors.confirmPassword && 'border-red-500/60')}
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white transition"
                                >
                                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                              </div>
                              {fieldErrors.confirmPassword && <p className="mt-1 text-[12.5px] text-red-400">{fieldErrors.confirmPassword}</p>}
                            </div>
                          </>
                        )}

                        <label className={cn(
                          'flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs cursor-pointer transition',
                          acceptedTerms
                            ? 'border-indigo-400/40 bg-indigo-400/10 text-white'
                            : 'border-white/15 bg-white/5 text-white/60',
                          fieldErrors.terms && 'border-red-500/60'
                        )}>
                          <input
                            type="checkbox"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            className="mt-0.5 accent-indigo-400"
                          />
                          <span>Li e aceito os termos de uso e política de privacidade do FlexoraMind.</span>
                        </label>
                        {fieldErrors.terms && <p className="text-[12.5px] text-red-400">{fieldErrors.terms}</p>}

                        <div className="flex gap-2.5 pt-1">
                          <button
                            type="button"
                            onClick={async () => {
                              if (user) await signOut(auth);
                              clearMessages();
                              setMode('choice');
                            }}
                            className={cn('flex-1', SECONDARY_BTN_CLASS)}
                          >
                            Voltar
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceStep(1, 2)}
                            className={cn('flex-1 rounded-2xl py-3.5 text-xs font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98]', GRADIENT_COLOR)}
                          >
                            Continuar
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Passo 2: Foto & Nome ── */}
                    {step === 2 && (
                      <div className="space-y-4">
                        {/* Avatar Halo */}
                        <div className="flex flex-col items-center gap-2 py-2">
                          <div className="relative group">
                            <button
                              type="button"
                              onClick={() => fileRef.current?.click()}
                              className="relative flex size-24 items-center justify-center rounded-full border-2 border-dashed border-indigo-400/40 bg-white/5 transition hover:border-indigo-400 hover:bg-white/10 overflow-hidden shadow-lg shadow-indigo-500/20"
                            >
                              {photoBase64 ? (
                                <img src={photoBase64} alt="Avatar" className="size-full rounded-full object-cover" referrerPolicy="no-referrer" />
                              ) : (
                                <div className="flex flex-col items-center gap-1 text-white/40 group-hover:text-indigo-300">
                                  <Camera size={24} />
                                  <span className="text-[11px] font-bold">Foto</span>
                                </div>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => fileRef.current?.click()}
                              className="absolute bottom-0 right-0 p-2 rounded-full bg-indigo-400 text-slate-950 shadow-md hover:scale-105 active:scale-95 transition"
                            >
                              <Camera size={13} />
                            </button>
                          </div>

                          {photoBase64 && (
                            <button
                              type="button"
                              onClick={() => setPhotoBase64('')}
                              className="flex items-center gap-1 text-[12.5px] text-red-400 hover:text-red-300 transition"
                            >
                              <Trash2 size={12} /> Remover foto
                            </button>
                          )}
                          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} className="hidden" />
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-white/70">Como deseja ser chamado?</label>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Seu nome ou apelido"
                            autoComplete="name"
                            className={cn(INPUT_CLASS, fieldErrors.name && 'border-red-500/60')}
                          />
                          {name.trim().length >= 2 && (
                            <p className="mt-1.5 text-xs text-indigo-300 font-bold">
                              👋 Prazer em te conhecer, {name.trim().split(' ')[0]}!
                            </p>
                          )}
                          {fieldErrors.name && <p className="mt-1 text-[12.5px] text-red-400">{fieldErrors.name}</p>}
                        </div>

                        <div className="flex gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className={cn('flex-1', SECONDARY_BTN_CLASS)}
                          >
                            Voltar
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceStep(2, 3)}
                            className={cn('flex-1 rounded-2xl py-3.5 text-xs font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98]', GRADIENT_COLOR)}
                          >
                            Continuar
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Passo 3: Data de Nascimento & Gênero ── */}
                    {step === 3 && (
                      <div className="space-y-4">
                        <div>
                          <label className="mb-1.5 block text-xs font-bold text-white/70">Data de nascimento</label>
                          <DatePicker value={dob} onChange={setDob} />
                          {fieldErrors.dob && <p className="mt-1 text-[12.5px] text-red-400">{fieldErrors.dob}</p>}
                        </div>

                        <div>
                          <label className="mb-2 block text-xs font-bold text-white/70">Gênero biológico</label>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { value: 'male' as const, label: 'Masculino', symbol: '♂' },
                              { value: 'female' as const, label: 'Feminino', symbol: '♀' },
                              { value: 'other' as const, label: 'Outro', symbol: '⚧' },
                            ].map((g) => (
                              <button
                                key={g.value}
                                type="button"
                                onClick={() => {
                                  triggerHaptic('light');
                                  setGender(g.value);
                                }}
                                className={cn(
                                  'flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-center transition-all select-none active:scale-95',
                                  gender === g.value
                                    ? 'border-indigo-400 bg-indigo-400/20 text-white shadow-md shadow-indigo-500/20 font-black'
                                    : 'border-white/15 bg-white/5 text-white/60 hover:bg-white/10'
                                )}
                              >
                                <span className="text-xl font-bold">{g.symbol}</span>
                                <span className="text-xs">{g.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(2)}
                            className={cn('flex-1', SECONDARY_BTN_CLASS)}
                          >
                            Voltar
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceStep(3, 4)}
                            className={cn('flex-1 rounded-2xl py-3.5 text-xs font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98]', GRADIENT_COLOR)}
                          >
                            Continuar
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Passo 4: Medidas Corporais com Calculadora IMC ao Vivo ── */}
                    {step === 4 && (
                      <div className="space-y-3.5">
                        {/* IMC Live Banner */}
                        {liveBmiInfo && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className={cn(
                              'rounded-2xl border p-3.5 flex items-center justify-between',
                              liveBmiInfo.categoryColor
                            )}
                          >
                            <div>
                              <p className="text-xs font-black tracking-wider opacity-80">Seu IMC Calculado</p>
                              <p className="text-lg font-black">{liveBmiInfo.bmi} • {liveBmiInfo.category}</p>
                            </div>
                            {liveBmiInfo.deltaWeight && (
                              <span className="text-[12.5px] font-black opacity-90">
                                {Number(liveBmiInfo.deltaWeight) > 0 ? `-${liveBmiInfo.deltaWeight} kg` : `+${Math.abs(Number(liveBmiInfo.deltaWeight))} kg`} para a meta
                              </span>
                            )}
                          </motion.div>
                        )}

                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <label className="mb-1 block text-xs font-bold text-white/70">Altura (cm)</label>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={height}
                              onChange={(e) => setHeight(e.target.value)}
                              placeholder="Ex: 175"
                              className={cn(INPUT_CLASS, fieldErrors.height && 'border-red-500/60')}
                            />
                            {fieldErrors.height && <p className="mt-1 text-xs text-red-400">{fieldErrors.height}</p>}
                          </div>

                          <div>
                            <label className="mb-1 block text-xs font-bold text-white/70">Peso atual (kg)</label>
                            <input
                              type="text"
                              inputMode="decimal"
                              value={weight}
                              onChange={(e) => setWeight(e.target.value)}
                              placeholder="Ex: 72.5"
                              className={cn(INPUT_CLASS, fieldErrors.weight && 'border-red-500/60')}
                            />
                            {fieldErrors.weight && <p className="mt-1 text-xs text-red-400">{fieldErrors.weight}</p>}
                          </div>
                        </div>

                        <div>
                          <label className="mb-1 block text-xs font-bold text-white/70">Meta de peso (kg)</label>
                          <input
                            type="text"
                            inputMode="decimal"
                            value={targetWeight}
                            onChange={(e) => setTargetWeight(e.target.value)}
                            placeholder="Ex: 68.0"
                            className={cn(INPUT_CLASS, fieldErrors.targetWeight && 'border-red-500/60')}
                          />
                          {fieldErrors.targetWeight && <p className="mt-1 text-xs text-red-400">{fieldErrors.targetWeight}</p>}
                        </div>

                        <div className="flex gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(3)}
                            className={cn('flex-1', SECONDARY_BTN_CLASS)}
                          >
                            Voltar
                          </button>
                          <button
                            type="button"
                            onClick={() => advanceStep(4, 5)}
                            className={cn('flex-1 rounded-2xl py-3.5 text-xs font-black tracking-wider text-slate-950 shadow-md transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98]', GRADIENT_COLOR)}
                          >
                            Continuar
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ── Passo 5: Nível de Experiência & Ritmo ── */}
                    {step === 5 && (
                      <div className="space-y-3.5">
                        <div className="space-y-2.5">
                          {[
                            {
                              value: 'beginner' as const,
                              label: 'Iniciante',
                              desc: 'Estou começando agora ou voltando após uma pausa.',
                              icon: Sprout,
                              color: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/30',
                            },
                            {
                              value: 'intermediate' as const,
                              label: 'Intermediário',
                              desc: 'Treino regularmente há alguns meses e conheço os movimentos.',
                              icon: Zap,
                              color: 'text-indigo-300 bg-indigo-500/20 border-indigo-500/30',
                            },
                            {
                              value: 'advanced' as const,
                              label: 'Avançado',
                              desc: 'Treino consistente e intenso há mais de 1 ano.',
                              icon: Trophy,
                              color: 'text-amber-300 bg-amber-500/20 border-amber-500/30',
                            },
                          ].map((lv) => {
                            const Icon = lv.icon;
                            const isSelected = level === lv.value;
                            return (
                              <button
                                key={lv.value}
                                type="button"
                                onClick={() => {
                                  triggerHaptic('light');
                                  setLevel(lv.value);
                                }}
                                className={cn(
                                  'w-full rounded-2xl border p-4 text-left transition-all select-none active:scale-[0.99] flex items-start gap-3.5',
                                  isSelected
                                    ? 'border-indigo-400 bg-indigo-500/15 text-white shadow-lg shadow-indigo-500/15 ring-1 ring-indigo-400/50'
                                    : 'border-white/15 bg-white/5 text-white/70 hover:bg-white/10'
                                )}
                              >
                                <div className={cn('flex size-10 items-center justify-center rounded-xl border shrink-0', lv.color)}>
                                  <Icon size={20} />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between">
                                    <span className="font-black text-sm text-white">{lv.label}</span>
                                    {isSelected && <span className="text-xs font-black text-indigo-300 bg-indigo-400/20 px-2 py-0.5 rounded-full">Selecionado</span>}
                                  </div>
                                  <span className="block text-xs text-white/60 mt-0.5 leading-relaxed">{lv.desc}</span>
                                </div>
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex gap-2.5 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(4)}
                            className={cn('flex-1', SECONDARY_BTN_CLASS)}
                          >
                            Voltar
                          </button>
                          <button
                            type="submit"
                            disabled={isLoading}
                            className={cn('flex-1 rounded-2xl py-3.5 text-xs font-black tracking-wider text-slate-950 shadow-lg transition hover:scale-[1.01] hover:opacity-95 active:scale-[0.98] disabled:opacity-60 select-none', GRADIENT_COLOR)}
                          >
                            {isLoading ? 'Finalizando...' : 'Concluir cadastro'}
                          </button>
                        </div>
                      </div>
                    )}
                  </form>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}
