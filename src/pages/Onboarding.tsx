import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Capacitor } from '@capacitor/core';
import { cn } from '../lib/utils';
import {
  auth, googleProvider, signInWithPopup, signInWithRedirect, getRedirectResult, signOut,
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  updateProfile as updateFirebaseProfile, getAdditionalUserInfo,
  sendPasswordResetEmail, db
} from '../firebase';
import { GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { FirebaseAuthentication } from '@capacitor-firebase/authentication';
import {
  Camera, Eye, EyeOff,
  ArrowLeft, Trash2, CheckCircle2, AlertTriangle,
  Smartphone, Dumbbell, Heart, Brain, TrendingUp,
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { triggerHaptic } from '../utils/haptic';
import Logo from '../assets/logo.svg?url';

// Welcome slides data
const WELCOME_SLIDES = [
  {
    title: 'Treinos simples e diretos',
    subtitle: 'Planeje e acompanhe seus treinos de qualquer lugar — chega de papel ou planilhas complicadas.',
    icon: Smartphone,
    color: 'from-cyan-500/40 to-blue-500/40',
  },
  {
    title: 'Evolua a cada dia',
    subtitle: 'Marque suas séries e repetições na hora. Veja seu progresso crescendo semana após semana.',
    icon: Dumbbell,
    color: 'from-teal-500/40 to-cyan-500/40',
  },
  {
    title: 'Saúde em um só lugar',
    subtitle: 'Controle sua água, alimentação e metas diárias de um jeito fácil e intuitivo.',
    icon: Heart,
    color: 'from-blue-500/40 to-indigo-500/40',
  },
  {
    title: 'Corpo e mente bem',
    subtitle: 'Anote seu humor e mantenha um diário para cuidar do seu bem-estar todos os dias.',
    icon: Brain,
    color: 'from-indigo-500/40 to-purple-500/40',
  },
  {
    title: 'Conquiste seus objetivos',
    subtitle: 'Ganhe pontos, desbloqueie medalhas e veja como você está se transformando.',
    icon: TrendingUp,
    color: 'from-purple-500/40 to-pink-500/40',
  },
] as const;

const BG_GRADIENTS = [
  'linear-gradient(135deg, #0d3b66 0%, #0d9488 100%)',
  'linear-gradient(135deg, #0d9488 0%, #22d3ee 100%)',
  'linear-gradient(135deg, #2563eb 0%, #3b82f6 100%)',
  'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
  'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
];

const BTN_GRADIENTS = [
  'linear-gradient(135deg, #2dd4bf 0%, #0d9488 100%)',
  'linear-gradient(135deg, #22d3ee 0%, #06b6d4 100%)',
  'linear-gradient(135deg, #60a5fa 0%, #2563eb 100%)',
  'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)',
  'linear-gradient(135deg, #a78bfa 0%, #7c3aed 100%)',
];

const GRADIENT_COLOR = 'bg-linear-to-r from-cyan-400 via-teal-400 to-blue-500';
const INPUT_CLASS = 'w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-blue-400/60 focus:bg-white/10 focus:ring-2 focus:ring-blue-400/20';
const SECONDARY_BTN_CLASS = 'w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 hover:scale-[1.02] hover:bg-white/10 hover:border-white/30 shadow-md';
const PRIVATE_FIELDS = ['weight', 'height', 'weightGoal', 'hydrationGoal', 'weightHistory', 'healthHistory', 'supplementLogs', 'diary'];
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
const SHOW_RAW_ONBOARDING_AUTH_ERRORS = true;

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
const getAuthErrorMessage = (err: unknown, isMobile = false) => {
  const code = (err as { code?: string })?.code;
  if (code === 'auth/invalid-email') return 'Email inválido.';
  if (code === 'auth/network-request-failed') return 'Sem internet.';
  if (code === 'auth/too-many-requests') return 'Muitas tentativas. Aguarde.';
  if (['auth/wrong-password', 'auth/user-not-found', 'auth/invalid-credential'].includes(code || '')) return 'Email ou senha inválidos.';
  if (code === 'auth/email-already-in-use') return 'Este email já está em uso.';
  if (code === 'auth/weak-password') return 'Senha fraca. Use 8+caracteres, maiúscula, minúscula, número e símbolo.';
  if (code === 'native/google-token-missing') return 'Falha ao obter credencial Google.';
  if (code === 'auth/popup-blocked') return 'Popup de login bloqueado.';
  if (code === 'auth/cancelled-popup-request') return 'Tentativa de login interrompida. Tente novamente.';
  if (code === 'auth/operation-not-supported-in-this-environment') return 'Seu navegador nao suporta popup de login.';
  if (code === 'auth/unauthorized-domain') return 'Este dominio nao esta autorizado no Firebase Auth.';
  if (code === 'auth/operation-not-allowed') return 'Login com Google nao esta habilitado no Firebase Auth.';
  return 'Algo deu errado. Tente novamente.';
};
const isGoogleUserCancelledError = (err: unknown) => {
  const code = (err as { code?: string })?.code;
  return code === 'auth/popup-closed-by-user' || code === 'native/google-cancelled';
};
const getRawAuthErrorMessage = (err: unknown, fallback: string) => {
  if (!err) return fallback;
  if (typeof err === 'string') return err;
  if (typeof err !== 'object') return fallback;

  const code = (err as { code?: unknown }).code;
  const message = (err as { message?: unknown }).message;
  const details = [typeof code === 'string' ? code : '', typeof message === 'string' ? message : '']
    .filter(Boolean)
    .join(' - ');

  return details || fallback;
};

function BrandLockup() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative size-14 overflow-hidden rounded-2xl border border-white/15 bg-linear-to-br from-cyan-400/20 to-blue-500/20 p-1.5 shadow-[0_0_28px_rgba(34,211,238,0.25)]">
        <img src={Logo} alt="FlexoraMind" className="size-full object-contain" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-blue-400/40 bg-black/60 px-1 py-0.5 text-[6px] font-black uppercase tracking-wider text-blue-300">
          BETA
        </span>
      </div>
      <div className="font-serif text-[28px] font-black leading-none tracking-tighter text-white">
        Flexora<span className="text-routine-gradient">Mind</span>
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

  const isGoogleUser = !!user?.providerData?.some((p) => p.providerId === 'google.com');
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
    if (SHOW_RAW_ONBOARDING_AUTH_ERRORS) {
      const rawMessage = getRawAuthErrorMessage(err, fallback);
      console.error('[Onboarding][Auth][RAW]', { action, err });
      setErrorFeedback(rawMessage);
      return;
    }

    // Google login can fail for popup/domain/browser reasons and should not trigger brute-force lockouts.
    const shouldApplyLock = action !== 'google';
    const lockTime = shouldApplyLock ? recordActionFailure(action) : 0;
    const msg = getAuthErrorMessage(err, isNativePlatform);
    setErrorFeedback(lockTime ? `${msg} Aguarde ${formatLockTime(lockTime)}.` : msg || fallback);
  }, [isNativePlatform, setErrorFeedback]);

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

  // Auto-advance slides
  useEffect(() => {
    if (mode !== 'welcome' || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % WELCOME_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [mode, isPaused]);

  // Mark one-time recovery window when the app version changes.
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
  }, [user, isDataLoaded, mode, state.name, name, photoBase64, email, isGoogleUser]);

  useEffect(() => {
    let isMounted = true;
    const hadPending =
      readStorageWithLegacy(GOOGLE_REDIRECT_PENDING_KEY, GOOGLE_REDIRECT_PENDING_KEY_LEGACY) === '1';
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

    handleGoogleRedirect();
    return () => { isMounted = false; };
  }, [setErrorFeedback, handleAuthFailure]);

  // If a native app update dropped the web Firebase session, try one silent Google restore.
  useEffect(() => {
    if (!isNativePlatform || user) return;
    if (autoRestoreAttemptedRef.current) return;
    if (typeof window === 'undefined') return;
    if (
      readStorageWithLegacy(PENDING_RESTORE_VERSION_KEY, PENDING_RESTORE_VERSION_KEY_LEGACY) !== __APP_VERSION__
    ) return;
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

        setInfoFeedback('Sessao restaurada automaticamente.');
        handleGoogleAuthComplete(authResult);
      } catch (error) {
        // Silent recovery is best-effort; user can still log in manually.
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
      const cred = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      registerAuthSuccess('login');
      setEmail(normalizedEmail);

      onComplete?.();
    } catch (err: any) {
      handleAuthFailure('login', err, 'Falha ao fazer login.');
    } finally {
      setIsLoading(false);
    }
  }, [email, password, clearMessages, setErrorFeedback, canAttempt, registerAuthSuccess, setInfoFeedback, handleAuthFailure, onComplete]);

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
    try {
      const merged = { ...state, ...partial };
      const pub: Record<string, unknown> = { ...merged };
      const pri: Record<string, unknown> = {};
      PRIVATE_FIELDS.forEach((f) => {
        if (f in pub) {
          pri[f] = pub[f];
          delete pub[f];
        }
      });
      await Promise.all([
        setDoc(doc(db, 'users', uid), pub, { merge: true }),
        setDoc(doc(db, 'users', uid, 'private', 'data'), pri, { merge: true }),
      ]);
    } catch (err) {
      console.error('[Onboarding] Immediate save failed:', err);
    }
  }, [state]);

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
    const h = parseFloat(height);
    const w = parseFloat(weight);
    const tw = parseFloat(targetWeight);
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
        await createUserWithEmailAndPassword(auth, normEmail, password);
      }

      const finalPhoto = isGoogleUser ? (auth.currentUser?.photoURL || '') : photoBase64;
      await updateFirebaseProfile(auth.currentUser, {
        displayName: normName,
        photoURL: finalPhoto || null,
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
        startDate: new Date().toISOString().split('T')[0],
      };

      updateState(profile);
      await immediatelySaveProfile(auth.currentUser!.uid, profile);
      registerAuthSuccess('signup');
      onComplete?.();
    } catch (err: any) {
      handleAuthFailure('signup', err, 'Falha ao criar conta.');
    } finally {
      setIsLoading(false);
    }
  }, [securityTrap, signupStartedAt, email, password, confirmPassword, acceptedTerms, name, dob, height, weight, targetWeight, level, gender, photoBase64, isGoogleUser, clearMessages, setErrorFeedback, canAttempt, registerAuthSuccess, setInfoFeedback, updateState, immediatelySaveProfile, handleAuthFailure, onComplete]);



  const handlePhotoUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    clearMessages();
    const file = e.target.files?.[0];
    if (!file) return;
    const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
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
        let { width, height } = img;
        const MAX = 200;
        if (width > height) { if (width > MAX) { height = (height * MAX) / width; width = MAX; } }
        else { if (height > MAX) { width = (width * MAX) / height; height = MAX; } }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d')?.drawImage(img, 0, 0, width, height);
        setPhotoBase64(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    // Reset input so the same file can be selected again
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
        else if (!PASSWORD_REGEX.test(password)) errors.password = 'Mín. 8 caracteres, com maiúscula, minúscula, número e símbolo.';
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
      const h = parseFloat(height);
      const w = parseFloat(weight);
      const tw = parseFloat(targetWeight);
      if (!height || isNaN(h) || h < 50 || h > 280) errors.height = 'Altura entre 50 e 280 cm.';
      if (!weight || isNaN(w) || w < 20 || w > 400) errors.weight = 'Peso entre 20 e 400 kg.';
      if (!targetWeight || isNaN(tw) || tw < 20 || tw > 400) errors.targetWeight = 'Meta entre 20 e 400 kg.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      const firstMsg = Object.values(errors)[0];
      setErrorFeedback(firstMsg);
      return false;
    }
    setFieldErrors({});
    return true;
  }, [email, password, confirmPassword, acceptedTerms, name, dob, height, weight, targetWeight, needPassword, clearMessages, setErrorFeedback]);

  const advanceStep = useCallback((from: number, to: number) => {
    if (validateStep(from)) {
      setStep(to);
      clearMessages();
    }
  }, [validateStep, clearMessages]);

  const stepTitleByNumber: Record<number, string> = {
    1: 'Sua conta',
    2: 'Como te chamamos?',
    3: 'Sobre você',
    4: 'Seu corpo',
    5: 'Seu nível',
  };

  const stepDescriptionByNumber: Record<number, string> = {
    1: 'Escolha seu e-mail e crie uma senha segura.',
    2: 'Seu nome e foto ajudam a personalizar o app.',
    3: 'Esses dados nos ajudam a ajustar suas metas.',
    4: 'Isso ajuda a calcular seus resultados com precisão.',
    5: 'Escolha o nível que melhor combina com você hoje.',
  };

  const signupProgress = Math.min(100, Math.max(20, step * 20));

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#02030a]">

      {/* ── ANIMATED BACKGROUND ─────────────────────────────────────────────── */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          key="background-gradient"
          className="absolute inset-0 h-full w-full opacity-60"
          animate={{ background: BG_GRADIENTS[currentSlide] }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        />
        <div className="absolute inset-0 bg-[#02030a]/40" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(34,211,238,0.14),transparent_35%),radial-gradient(circle_at_85%_85%,rgba(59,130,246,0.18),transparent_42%),linear-gradient(180deg,rgba(2,3,10,0.4),rgba(2,3,10,0.92))]" />
        <motion.div
          className="absolute -left-28 top-16 size-64 rounded-full bg-cyan-400/10 blur-3xl"
          animate={{ x: [0, 28, -18, 0], y: [0, -18, 24, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -right-24 bottom-4 size-72 rounded-full bg-blue-500/10 blur-3xl"
          animate={{ x: [0, -20, 12, 0], y: [0, 24, -14, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* ── WELCOME MODE — full-screen imersivo ─────────────────────────────── */}
      {mode === 'welcome' && (
        <div className="relative z-10 flex min-h-[100dvh] flex-col md:flex-row md:items-center md:justify-center md:max-w-7xl md:mx-auto md:px-12 lg:px-24">
          {/* Brand */}
          <div className="px-7 pt-14 pb-2 md:absolute md:top-0 md:left-0 md:px-12 lg:px-24 md:pt-16">
            <BrandLockup />
          </div>

          {/* Slide central */}
          <div className="flex flex-1 flex-col items-center justify-center px-8 pb-6 md:flex-1 md:items-start md:pr-12 lg:pr-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col items-center md:items-start gap-7 text-center md:text-left w-full max-w-2xl"
              >
                <div className={cn('flex size-24 md:size-32 items-center justify-center rounded-3xl md:rounded-[32px] bg-linear-to-br shadow-2xl shadow-black/50', WELCOME_SLIDES[currentSlide].color)}>
                  {React.createElement(WELCOME_SLIDES[currentSlide].icon, { size: 48, className: 'text-white' })}
                </div>
                <div className="space-y-4 md:space-y-6">
                  <h1 className="text-[28px] md:text-5xl lg:text-6xl font-black leading-tight tracking-tight text-white">
                    {WELCOME_SLIDES[currentSlide].title}
                  </h1>
                  <p className="max-w-xs md:max-w-md lg:max-w-lg text-base md:text-lg leading-relaxed text-blue-100/65">
                    {WELCOME_SLIDES[currentSlide].subtitle}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Dots */}
            <div className="mt-10 md:mt-12 flex justify-center md:justify-start gap-2">
              {WELCOME_SLIDES.map((slide, index) => (
                <button
                  key={slide.title}
                  onClick={() => { setCurrentSlide(index); setIsPaused(true); }}
                  className={cn(
                    'h-2 md:h-2.5 rounded-full transition-all duration-300',
                    currentSlide === index
                      ? 'w-7 md:w-10 bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.55)]'
                      : 'w-2 md:w-2.5 bg-white/25 hover:bg-white/50'
                  )}
                />
              ))}
            </div>
          </div>

          {/* CTAs ancorados no rodapé / painel direito */}
          <div className="px-6 pb-12 pt-2 md:w-full md:max-w-[420px] md:p-0 md:shrink-0 md:relative md:z-20">
            <div className="space-y-3 md:space-y-4 rounded-3xl md:rounded-[32px] border border-white/10 bg-black/35 md:bg-[#050a1a]/80 p-5 md:p-8 backdrop-blur-xl shadow-2xl md:shadow-[0_20px_40px_rgba(0,0,0,0.5)]">
              <motion.button
                onClick={() => { clearMessages(); setMode('choice'); }}
                animate={{ background: BTN_GRADIENTS[currentSlide] }}
                transition={{ duration: 1.2, ease: 'easeInOut' }}
                className="w-full rounded-2xl md:rounded-[20px] px-4 py-4 md:py-5 text-[15px] md:text-[16px] font-black uppercase tracking-[0.2em] text-black shadow-2xl shadow-cyan-500/30 transition hover:scale-[1.02] hover:opacity-90 active:scale-[0.98]"
              >
                Começar agora
              </motion.button>
              <button
                onClick={() => { clearMessages(); setMode('login'); }}
                className={cn(SECONDARY_BTN_CLASS, 'rounded-2xl md:rounded-[20px] py-4 md:py-5 text-[15px] md:text-[16px] font-bold backdrop-blur-sm')}
              >
                Já tenho uma conta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── AUTH / SIGNUP MODES — bottom sheet ──────────────────────────────── */}
      {mode !== 'welcome' && (
        <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-end md:justify-center md:py-12">
          <motion.div
            key={mode}
            initial={{ y: 56, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[480px] max-h-[93dvh] overflow-y-auto rounded-t-[32px] md:rounded-[32px] md:max-h-[85vh] border border-white/10 bg-[#050a1a]/90 px-6 pb-12 pt-7 shadow-2xl shadow-black/60 backdrop-blur-2xl sm:px-9"
          >
            {/* Handle visual */}
            <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20" />

            {/* Brand compacta */}
            <div className="mb-6 flex items-center gap-2.5">
              <div className="relative size-9 overflow-hidden rounded-xl border border-white/15 bg-linear-to-br from-cyan-400/20 to-blue-500/20 p-1 shadow-[0_0_16px_rgba(34,211,238,0.2)]">
                <img src={Logo} alt="FlexoraMind" className="size-full object-contain" />
              </div>
              <div className="font-serif text-xl font-black leading-none tracking-tighter text-white">
                Flexora<span className="text-routine-gradient">Mind</span>
              </div>
            </div>

            {/* ── Choice ── */}
            {mode === 'choice' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-white">Como prefere entrar?</h2>
                  <p className="text-sm text-blue-100/60">Escolha a forma mais rápida para você.</p>
                </div>

                {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><p>{errorMsg}</p></div>}
                {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/35 bg-blue-500/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-300" /><p>{infoMsg}</p></div>}

                <button
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white px-4 py-4 text-[15px] font-bold text-black shadow-lg transition hover:opacity-90 hover:scale-[1.01] disabled:opacity-60"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="size-5" />
                  Continuar com Google
                </button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/12" />
                  <span className="text-xs text-white/40">ou</span>
                  <div className="h-px flex-1 bg-white/12" />
                </div>

                <button
                  onClick={() => { clearMessages(); setMode('signup'); setStep(1); setSIgnupStartedAt(Date.now()); }}
                  className={cn('w-full rounded-2xl px-4 py-3.5 text-sm font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90', GRADIENT_COLOR)}
                >
                  Criar conta com email
                </button>

                <button
                  onClick={() => { clearMessages(); setMode('login'); }}
                  className={cn(SECONDARY_BTN_CLASS, 'rounded-2xl py-3.5')}
                >
                  Fazer login
                </button>

                <button
                  onClick={() => { clearMessages(); setMode('welcome'); }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/45 transition hover:text-white"
                >
                  <ArrowLeft size={14} /> Voltar
                </button>
              </motion.div>
            )}

            {/* ── Login ── */}
            {mode === 'login' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-white">Bom ver você de novo!</h2>
                  <p className="text-sm text-blue-100/60">Entre com sua conta Google ou email.</p>
                </div>

                {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
                {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/35 bg-blue-500/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-300" /><span>{infoMsg}</span></div>}

                <button
                  onClick={handleGoogleLogin}
                  disabled={isLoading}
                  className="flex w-full items-center justify-center gap-3 rounded-2xl border border-white/15 bg-white px-4 py-4 text-[15px] font-bold text-black shadow-lg transition hover:opacity-90 hover:scale-[1.01] disabled:opacity-60"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="size-5" />
                  Entrar com Google
                </button>

                <div className="flex items-center gap-3">
                  <div className="h-px flex-1 bg-white/12" />
                  <span className="text-xs text-white/40">ou</span>
                  <div className="h-px flex-1 bg-white/12" />
                </div>

                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-white/60">Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email" className={INPUT_CLASS} />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-white/60">Senha</label>
                    <div className="relative">
                      <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" autoComplete="current-password" className={cn(INPUT_CLASS, 'pr-10')} />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                  </div>
                  <button type="submit" disabled={isLoading} className={cn('w-full rounded-2xl px-4 py-3.5 text-sm font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90 disabled:opacity-60', GRADIENT_COLOR)}>
                    {isLoading ? 'Entrando...' : 'Entrar'}
                  </button>
                </form>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button onClick={() => { clearMessages(); setResetSent(false); setMode('forgot'); }} className="text-xs font-semibold text-cyan-300 transition hover:text-cyan-200">
                    Esqueceu a senha?
                  </button>
                  <button onClick={() => { clearMessages(); setMode('choice'); }} className="inline-flex items-center gap-1.5 text-xs text-white/45 transition hover:text-white">
                    <ArrowLeft size={14} /> Voltar
                  </button>
                </div>
              </motion.div>
            )}

            {/* ── Forgot ── */}
            {mode === 'forgot' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-white">Recuperar acesso</h2>
                  <p className="text-sm text-blue-100/60">Enviaremos um link para criar nova senha.</p>
                </div>

                {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
                {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/35 bg-blue-500/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-300" /><span>{infoMsg}</span></div>}

                {!resetSent ? (
                  <form onSubmit={handleForgotPassword} className="space-y-4">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-white/60">Seu email cadastrado</label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email" className={INPUT_CLASS} />
                    </div>
                    <button type="submit" disabled={isLoading} className={cn('w-full rounded-2xl px-4 py-3.5 text-sm font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90 disabled:opacity-60', GRADIENT_COLOR)}>
                      {isLoading ? 'Enviando...' : 'Enviar link'}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-3">
                    <div className="rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                      <CheckCircle2 size={18} className="mb-2 text-emerald-300" />
                      Se o email existir, você receberá as instruções em instantes.
                    </div>
                    <button onClick={() => { clearMessages(); setResetSent(false); setMode('login'); }} className={cn('w-full rounded-2xl px-4 py-3.5 text-sm font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90', GRADIENT_COLOR)}>
                      Voltar ao login
                    </button>
                  </div>
                )}

                <button onClick={() => { clearMessages(); setMode('login'); }} className="inline-flex items-center gap-1.5 text-xs text-white/45 transition hover:text-white">
                  <ArrowLeft size={14} /> Voltar ao login
                </button>
              </motion.div>
            )}

            {/* ── Signup ── */}
            {mode === 'signup' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-cyan-300">Criar conta</p>
                    <span className="text-[11px] font-semibold text-white/40">Passo {step} de 5</span>
                  </div>
                  <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-cyan-400 via-teal-400 to-blue-500 transition-all duration-500"
                      style={{ width: `${signupProgress}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="text-2xl font-black text-white">{stepTitleByNumber[step]}</h2>
                  <p className="text-sm text-blue-100/60">{stepDescriptionByNumber[step]}</p>
                </div>

                {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
                {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/35 bg-blue-500/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-300" /><span>{infoMsg}</span></div>}

                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <input type="text" value={securityTrap} onChange={(e) => setSecurityTrap(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

                  {step === 1 && (
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-white/65">Email</label>
                        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isGoogleUser} placeholder="seu@email.com" autoComplete="email" className={cn(INPUT_CLASS, fieldErrors.email && 'border-red-500/60 focus:border-red-400/60 focus:ring-red-400/20')} />
                        {fieldErrors.email && <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>}
                      </div>
                      {needPassword && (
                        <>
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-white/65">Senha</label>
                            <div className="relative">
                              <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mín. 8 caracteres" autoComplete="new-password" className={cn(INPUT_CLASS, 'pr-10', fieldErrors.password && 'border-red-500/60')} />
                              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                            {fieldErrors.password && <p className="mt-1 text-xs text-red-400">{fieldErrors.password}</p>}
                            {password && !fieldErrors.password && (
                              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                                {[
                                  { test: password.length >= 8, label: '8+ chars' },
                                  { test: /[A-Z]/.test(password), label: 'Maiúscula' },
                                  { test: /[a-z]/.test(password), label: 'Minúscula' },
                                  { test: /\d/.test(password), label: 'Número' },
                                  { test: /[^A-Za-z\d\s]/.test(password), label: 'Símbolo' },
                                ].map(({ test, label }) => (
                                  <div key={label} className="flex items-center gap-1">
                                    <div className={cn('size-1.5 rounded-full', test ? 'bg-emerald-400' : 'bg-white/20')} />
                                    <span className={cn('text-[10px]', test ? 'text-emerald-300' : 'text-white/40')}>{label}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs font-semibold text-white/65">Confirmar senha</label>
                            <div className="relative">
                              <input type={showConfirmPassword ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Repita a senha" autoComplete="new-password" className={cn(INPUT_CLASS, 'pr-10', fieldErrors.confirmPassword && 'border-red-500/60')} />
                              <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition" aria-label={showConfirmPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                              </button>
                            </div>
                            {fieldErrors.confirmPassword && <p className="mt-1 text-xs text-red-400">{fieldErrors.confirmPassword}</p>}
                          </div>
                        </>
                      )}
                      <label className={cn('flex items-start gap-2 rounded-xl border p-3 text-xs cursor-pointer transition', acceptedTerms ? 'border-cyan-300/55 bg-cyan-300/10 text-white/90' : 'border-white/20 bg-white/[0.03] text-white/65', fieldErrors.terms && 'border-red-500/60')}>
                        <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-0.5 accent-cyan-400" />
                        Li e aceito os termos de uso e a política de privacidade.
                      </label>
                      {fieldErrors.terms && <p className="text-xs text-red-400">{fieldErrors.terms}</p>}
                      <div className="flex gap-2">
                        <button type="button" onClick={async () => { if (user) await signOut(auth); clearMessages(); setMode('choice'); }} className={cn('flex-1 rounded-2xl', SECONDARY_BTN_CLASS)}>Voltar</button>
                        <button type="button" onClick={() => advanceStep(1, 2)} className={cn('flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90', GRADIENT_COLOR)}>Próximo</button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      <div className="flex flex-col items-center gap-2">
                        <button type="button" onClick={() => fileRef.current?.click()} className="group relative flex size-20 items-center justify-center rounded-full border-2 border-dashed border-white/20 bg-white/5 transition hover:border-blue-400/40 hover:bg-white/10">
                          {photoBase64 ? (
                            <>
                              <img src={photoBase64} alt="Foto de perfil" className="size-full rounded-full object-cover" referrerPolicy="no-referrer" />
                              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 opacity-0 transition group-hover:opacity-100">
                                <Camera size={20} className="text-white" />
                              </div>
                            </>
                          ) : (
                            <div className="flex flex-col items-center gap-1">
                              <Camera size={20} className="text-white/40" />
                              <span className="text-[9px] text-white/30">Adicionar</span>
                            </div>
                          )}
                        </button>
                        {photoBase64 && (
                          <button type="button" onClick={() => setPhotoBase64('')} className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 transition">
                            <Trash2 size={12} /> Remover foto
                          </button>
                        )}
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" onChange={handlePhotoUpload} className="hidden" />
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-white/60">Como quer ser chamado?</label>
                        <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" autoComplete="name" className={cn(INPUT_CLASS, fieldErrors.name && 'border-red-500/60')} />
                        {fieldErrors.name && <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setStep(1)} className={cn('flex-1 rounded-2xl', SECONDARY_BTN_CLASS)}>Voltar</button>
                        <button type="button" onClick={() => advanceStep(2, 3)} className={cn('flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90', GRADIENT_COLOR)}>Próximo</button>
                      </div>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-white/60">Data de nascimento</label>
                        <DatePicker value={dob} onChange={setDob} />
                        {fieldErrors.dob && <p className="mt-1 text-xs text-red-400">{fieldErrors.dob}</p>}
                      </div>
                      <div>
                        <label className="mb-2 block text-xs font-semibold text-white/60">Sexo</label>
                        <div className="grid grid-cols-3 gap-2 max-[360px]:grid-cols-2">
                          {([
                            { value: 'male' as const, label: 'Masculino', emoji: '♂' },
                            { value: 'female' as const, label: 'Feminino', emoji: '♀' },
                            { value: 'other' as const, label: 'Outro', emoji: '⚧' },
                          ]).map((g) => (
                            <button key={g.value} type="button" onClick={() => setGender(g.value)} className={cn('flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-center text-[11px] font-bold transition', gender === g.value ? 'border-blue-400 bg-blue-400/20 text-white' : 'border-white/20 bg-white/5 text-white/60 hover:bg-white/10')}>
                              <span className="text-lg">{g.emoji}</span>
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setStep(2)} className={cn('flex-1 rounded-2xl', SECONDARY_BTN_CLASS)}>Voltar</button>
                        <button type="button" onClick={() => advanceStep(3, 4)} className={cn('flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90', GRADIENT_COLOR)}>Próximo</button>
                      </div>
                    </div>
                  )}

                  {step === 4 && (
                    <div className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-white/60">Altura (cm)</label>
                        <input type="text" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="Ex: 175" className={cn(INPUT_CLASS, fieldErrors.height && 'border-red-500/60')} />
                        {fieldErrors.height && <p className="mt-1 text-xs text-red-400">{fieldErrors.height}</p>}
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-white/60">Peso atual (kg)</label>
                        <input type="text" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Ex: 70" className={cn(INPUT_CLASS, fieldErrors.weight && 'border-red-500/60')} />
                        {fieldErrors.weight && <p className="mt-1 text-xs text-red-400">{fieldErrors.weight}</p>}
                      </div>
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-white/60">Seu objetivo (kg)</label>
                        <input type="text" inputMode="decimal" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} placeholder="Ex: 65" className={cn(INPUT_CLASS, fieldErrors.targetWeight && 'border-red-500/60')} />
                        {fieldErrors.targetWeight && <p className="mt-1 text-xs text-red-400">{fieldErrors.targetWeight}</p>}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setStep(3)} className={cn('flex-1 rounded-2xl', SECONDARY_BTN_CLASS)}>Voltar</button>
                        <button type="button" onClick={() => advanceStep(4, 5)} className={cn('flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90', GRADIENT_COLOR)}>Próximo</button>
                      </div>
                    </div>
                  )}

                  {step === 5 && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        {([
                          { value: 'beginner' as const, label: 'Iniciante', desc: 'Estou começando ou voltando a treinar' },
                          { value: 'intermediate' as const, label: 'Intermediário', desc: 'Treino regularmente há alguns meses' },
                          { value: 'advanced' as const, label: 'Avançado', desc: 'Treino consistentemente há mais de 1 ano' },
                        ]).map((lv) => (
                          <button
                            key={lv.value}
                            type="button"
                            onClick={() => setLevel(lv.value)}
                            className={cn('w-full rounded-2xl border p-4 text-left transition', level === lv.value ? 'border-blue-400/70 bg-blue-400/15 text-white' : 'border-white/15 bg-white/[0.03] text-white/60 hover:bg-white/[0.06] hover:border-white/25')}
                          >
                            <span className="block text-sm font-bold">{lv.label}</span>
                            <span className="block text-xs text-white/50 mt-0.5">{lv.desc}</span>
                          </button>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => setStep(4)} className={cn('flex-1 rounded-2xl', SECONDARY_BTN_CLASS)}>Voltar</button>
                        <button type="submit" disabled={isLoading} className={cn('flex-1 rounded-2xl px-4 py-3 text-xs font-black uppercase tracking-[0.2em] text-black shadow-md transition hover:scale-[1.01] hover:opacity-90 disabled:opacity-60', GRADIENT_COLOR)}>
                          {isLoading ? 'Finalizando...' : 'Finalizar'}
                        </button>
                      </div>
                    </div>
                  )}
                </form>
              </motion.div>
            )}
          </motion.div>
        </div>
      )}
    </div>
  );
}
