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
  Camera, Mail, Lock, Eye, EyeOff,
  ArrowLeft, Trash2, CheckCircle2, ShieldCheck, RefreshCcw, AlertTriangle,
  Smartphone, Dumbbell, Heart, Brain, TrendingUp,
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { triggerHaptic } from '../utils/haptic';
import Logo from '../assets/logo.svg?url';

// Welcome slides data
const WELCOME_SLIDES = [
  {
    title: 'Treinos na palma da mão',
    subtitle: 'Planeje, execute e acompanhe seus treinos de qualquer lugar — sem depender de papel ou planilha.',
    icon: Smartphone,
    color: 'from-cyan-500/40 to-blue-500/40',
  },
  {
    title: 'Evolução a cada série',
    subtitle: 'Registre cargas, séries e repetições em tempo real. Visualize seu progresso semana a semana.',
    icon: Dumbbell,
    color: 'from-teal-500/40 to-cyan-500/40',
  },
  {
    title: 'Saúde sob controle',
    subtitle: 'Acompanhe hidratação, alimentação e metas diárias em um painel intuitivo e personalizado.',
    icon: Heart,
    color: 'from-blue-500/40 to-indigo-500/40',
  },
  {
    title: 'Mente e corpo em equilíbrio',
    subtitle: 'Registre seu humor, mantenha um diário e cultive clareza mental como parte da sua rotina.',
    icon: Brain,
    color: 'from-indigo-500/40 to-purple-500/40',
  },
  {
    title: 'Veja sua transformação',
    subtitle: 'Ganhe XP, desbloqueie conquistas e acompanhe resumos que mantêm sua motivação em alta.',
    icon: TrendingUp,
    color: 'from-purple-500/40 to-pink-500/40',
  },
] as const;

const SLIDE_IMAGES = [
  '/onboarding/slide-treinos.png',
  '/onboarding/slide-evolucao.png',
  '/onboarding/slide-saude.png',
  '/onboarding/slide-mente.png',
  '/onboarding/slide-conquistas.png',
];

const GRADIENT_COLOR = 'bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500';
const INPUT_CLASS = 'w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-blue-400/60 focus:bg-white/10 focus:ring-2 focus:ring-blue-400/20';
const SECONDARY_BTN_CLASS = 'w-full rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 hover:scale-[1.02] hover:bg-white/10 hover:border-white/30 shadow-md';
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
  return 'Algo deu errado. Tente novamente.';
};
const isGoogleUserCancelledError = (err: unknown) => {
  const code = (err as { code?: string })?.code;
  return code === 'auth/popup-closed-by-user' || code === 'native/google-cancelled';
};

function BrandLockup() {
  return (
    <div className="flex items-center gap-3">
      <div className="relative size-14 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-cyan-400/10 to-blue-500/10 p-1.5">
        <img src={Logo} alt="ZenFit" className="size-full object-contain" />
        <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full border border-blue-400/40 bg-black/60 px-1 py-0.5 text-[6px] font-black uppercase tracking-wider text-blue-300">
          BETA
        </span>
      </div>
      <div className="font-serif text-2xl font-black leading-none tracking-tight text-white">
        Zen<span className="bg-gradient-to-r from-cyan-400 via-teal-400 to-blue-500 bg-clip-text text-transparent">Fit</span>
      </div>
    </div>
  );
}

export function Onboarding({ onComplete }: { onComplete?: () => void }) {
  const { updateState, user, state, isDataLoaded, setError: setGlobalError } = useAppContext();
  const isNativePlatform = Capacitor.isNativePlatform();

  const [mode, setMode] = useState<'welcome' | 'choice' | 'login' | 'signup' | 'forgot' | 'verify'>('welcome');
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
    const lockTime = recordActionFailure(action);
    const msg = getAuthErrorMessage(err, isNativePlatform);
    setErrorFeedback(lockTime ? `${msg} Aguarde ${formatLockTime(lockTime)}.` : msg || fallback);
  }, [isNativePlatform, setErrorFeedback]);

  const handleAuthSuccess = useCallback((action: AuthAction) => {
    markActionSuccess(action);
  }, []);

  const registerAuthSuccess = handleAuthSuccess;

  // Auto-advance slides
  useEffect(() => {
    if (mode !== 'welcome' || isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % WELCOME_SLIDES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [mode, isPaused]);

  useEffect(() => {
    if (!user || !isDataLoaded) return;
    if (!user.emailVerified && !isGoogleUser) {
      setMode('verify');
      return;
    }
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
    if (!isNativePlatform) return;
    let isMounted = true;
    const hadPending = localStorage.getItem(GOOGLE_REDIRECT_PENDING_KEY) === '1';
    if (hadPending) setIsLoading(true);

    const handleGoogleRedirect = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (!isMounted) return;
        if (result) {
          localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          handleGoogleAuthComplete(result);
          setIsLoading(false);
          return;
        }

        if (hadPending) {
          localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
          setErrorFeedback('Login com Google cancelado.');
          setIsLoading(false);
        }
      } catch (err: any) {
        if (!isMounted) return;
        localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);
        handleAuthFailure('google', err, 'Falha ao realizar login com Google.');
        setIsLoading(false);
      }
    };

    handleGoogleRedirect();
    return () => { isMounted = false; };
  }, [isNativePlatform, setErrorFeedback, handleAuthFailure]);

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

  const handleGoogleLogin = useCallback(async () => {
    clearMessages();
    if (!canAttempt('google')) return;
    try {
      triggerHaptic('medium');
      setIsLoading(true);
      localStorage.removeItem(GOOGLE_REDIRECT_PENDING_KEY);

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
        const result = await signInWithPopup(auth, googleProvider);
        handleGoogleAuthComplete(result);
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
  }, [isNativePlatform, clearMessages, canAttempt, setInfoFeedback, handleAuthFailure, handleGoogleAuthComplete]);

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

      const isGoogle = cred.user.providerData.some((p) => p.providerId === 'google.com');
      if (!cred.user.emailVerified && !isGoogle) {
        setMode('verify');
        setInfoFeedback('Confirme seu email para continuar.');
        return;
      }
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
      setErrorFeedback('Validação de segurança falhou.');
      return;
    }
    if (Date.now() - signupStartedAt < SIGNUP_FILL_MIN_MS) {
      setErrorFeedback('Aguarde alguns segundos antes de continuar.');
      return;
    }
    if (!canAttempt('signup')) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setErrorFeedback('Sem conexão com a internet. Verifique e tente novamente.');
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
        const cred = await createUserWithEmailAndPassword(auth, normEmail, password);
        await sendEmailVerification(cred.user);
        registerAuthSuccess('signup');
        setMode('verify');
        setInfoFeedback('Conta criada. Verifique seu email.');
        return;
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

  const handleVerifyEmail = useCallback(async () => {
    clearMessages();
    if (!canAttempt('verify')) return;
    try {
      setIsLoading(true);
      if (!auth.currentUser) {
        setErrorFeedback('Sessão expirada.');
        return;
      }
      await auth.currentUser.reload();
      if (!auth.currentUser.emailVerified && !isGoogleUser) {
        setErrorFeedback('Email ainda não confirmado.');
        return;
      }
      registerAuthSuccess('verify');
      setInfoFeedback('Email confirmado com sucesso!');
      onComplete?.();
    } catch (err: any) {
      handleAuthFailure('verify', err, 'Falha ao verificar email.');
    } finally {
      setIsLoading(false);
    }
  }, [clearMessages, canAttempt, isGoogleUser, setErrorFeedback, registerAuthSuccess, setInfoFeedback, handleAuthFailure, onComplete]);

  const handleResendVerification = useCallback(async () => {
    clearMessages();
    if (!canAttempt('verify')) return;
    try {
      setIsLoading(true);
      if (!auth.currentUser) {
        setErrorFeedback('Sessão expirada.');
        return;
      }
      await sendEmailVerification(auth.currentUser);
      registerAuthSuccess('verify');
      setInfoFeedback('Email reenviado com sucesso.');
    } catch (err: any) {
      handleAuthFailure('verify', err, 'Falha ao reenviar email.');
    } finally {
      setIsLoading(false);
    }
  }, [clearMessages, canAttempt, setErrorFeedback, registerAuthSuccess, setInfoFeedback, handleAuthFailure]);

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

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-black">
      {/* Background image */}
      <div className="absolute inset-0 overflow-hidden">
        <AnimatePresence mode="sync">
          <motion.img
            key={currentSlide}
            src={SLIDE_IMAGES[currentSlide]}
            alt=""
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-[filter,transform] duration-700',
              mode !== 'welcome' ? 'scale-110 blur-lg brightness-50' : 'scale-100 blur-none brightness-100'
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
          />
        </AnimatePresence>
        <div className={cn('absolute inset-0 transition-all duration-700', mode !== 'welcome' ? 'bg-black/70' : 'bg-gradient-to-b from-black/30 via-black/50 to-black/75')} />
        <motion.div
          className="absolute -left-32 -top-32 h-64 w-64 rounded-full blur-3xl"
          style={{ background: 'rgba(34, 211, 238, 0.08)' }}
          animate={{ x: [0, 32, -32, 0], y: [0, -32, 32, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.div
          className="absolute -right-32 -bottom-32 h-64 w-64 rounded-full blur-3xl"
          style={{ background: 'rgba(59, 130, 246, 0.08)' }}
          animate={{ x: [0, -32, 32, 0], y: [0, 32, -32, 0] }}
          transition={{ duration: 23, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      {/* Main content */}
      <div className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center px-4 py-6">
        <div className="w-full max-w-sm space-y-6">
          {/* Welcome mode */}
          {mode === 'welcome' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex justify-center pt-4">
                <BrandLockup />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="space-y-6 text-center"
                >
                  <div className="space-y-2">
                    <h2 className="text-2xl font-black tracking-tight text-white [text-shadow:0_2px_12px_rgba(0,0,0,0.9)]">
                      {WELCOME_SLIDES[currentSlide].title}
                    </h2>
                    <p className="text-base text-white/95 leading-relaxed [text-shadow:0_1px_8px_rgba(0,0,0,0.9)]">
                      {WELCOME_SLIDES[currentSlide].subtitle}
                    </p>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex justify-center gap-1.5">
                {WELCOME_SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setCurrentSlide(i); setIsPaused(true); }}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      currentSlide === i ? 'w-6 bg-gradient-to-r from-cyan-400 to-blue-500' : 'w-1.5 bg-white/20'
                    )}
                  />
                ))}
              </div>

              <div className="space-y-3">
                <button
                  onClick={() => setMode('choice')}
                  className={cn('w-full rounded-xl px-4 py-3 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}
                >
                  Começar
                </button>
                <button
                  onClick={() => setMode('login')}
                  className={SECONDARY_BTN_CLASS}
                >
                  Já tenho conta
                </button>
              </div>
            </motion.div>
          )}

          {/* Choice mode */}
          {mode === 'choice' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl font-black text-white">Crie sua conta</h2>
                <p className="text-xs text-white/60">Escolha como deseja começar sua jornada</p>
              </div>

              {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><p>{errorMsg}</p></div>}
              {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/30 bg-blue-400/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-400" /><p>{infoMsg}</p></div>}

              <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm font-bold text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-60"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="size-5" />
                Continuar com Google
              </button>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs text-white/40">ou</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <button
                onClick={() => { clearMessages(); setMode('signup'); setStep(1); setSIgnupStartedAt(Date.now()); }}
                className={cn('w-full rounded-xl px-4 py-3 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}
              >
                Crie sua conta
              </button>

              <button
                onClick={() => { clearMessages(); setMode('login'); }}
                className={SECONDARY_BTN_CLASS}
              >
                Fazer login
              </button>
            </motion.div>
          )}

          {/* Login mode */}
          {mode === 'login' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center space-y-1">
                <Lock size={20} className="mx-auto mb-1 text-blue-400" />
                <h2 className="text-xl font-black text-white">Bem-vindo de volta</h2>
                <p className="text-xs text-white/60">Acesse sua conta para continuar</p>
              </div>

              {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
              {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/30 bg-blue-400/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-400" /><span>{infoMsg}</span></div>}

              <button
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white px-4 py-3 text-sm font-bold text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-60"
              >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="size-5" />
                Entrar com Google
              </button>

              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-white/10" />
                <span className="text-xs text-white/40">ou</span>
                <div className="h-px flex-1 bg-white/10" />
              </div>

              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/60">Email</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email" className={INPUT_CLASS} />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-white/60">Senha</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" autoComplete="current-password" className={cn(INPUT_CLASS, 'pr-10')} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={isLoading} className={cn('w-full rounded-xl px-4 py-3 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-60', GRADIENT_COLOR)}>
                  {isLoading ? 'Entrando...' : 'Entrar'}
                </button>
              </form>

              <div className="flex items-center justify-between">
                <button onClick={() => { clearMessages(); setResetSent(false); setMode('forgot'); }} className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition">
                  Esqueceu a senha?
                </button>
                <button onClick={() => { clearMessages(); setMode('choice'); }} className="text-xs text-white/40 hover:text-white/70 transition">
                  ← Voltar
                </button>
              </div>
            </motion.div>
          )}

          {/* Forgot mode */}
          {mode === 'forgot' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center space-y-1">
                <Mail size={24} className="mx-auto mb-1 text-blue-400" />
                <h2 className="text-xl font-black text-white">Recuperar senha</h2>
                <p className="text-xs text-white/60">Enviaremos um link de redefinição para seu email</p>
              </div>

              {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
              {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/30 bg-blue-400/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-400" /><span>{infoMsg}</span></div>}

              {!resetSent ? (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-white/60">Seu email cadastrado</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="seu@email.com" autoComplete="email" className={INPUT_CLASS} />
                  </div>
                  <button type="submit" disabled={isLoading} className={cn('w-full rounded-xl px-4 py-3 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-60', GRADIENT_COLOR)}>
                    {isLoading ? 'Enviando...' : 'Enviar link'}
                  </button>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-center text-sm text-emerald-100">
                    <CheckCircle2 size={20} className="mx-auto mb-2 text-emerald-400" />
                    Verifique sua caixa de entrada e spam.
                  </div>
                  <button onClick={() => { clearMessages(); setResetSent(false); setMode('login'); }} className={cn('w-full rounded-xl px-4 py-3 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}>
                    Voltar ao login
                  </button>
                </div>
              )}

              <button onClick={() => { clearMessages(); setMode('login'); }} className="text-xs text-white/40 hover:text-white/70 transition">
                ← Voltar ao login
              </button>
            </motion.div>
          )}

          {/* Verify mode */}
          {mode === 'verify' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center space-y-2">
                <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-400/30">
                  <ShieldCheck size={32} className="text-blue-400" />
                </div>
                <h2 className="text-xl font-black text-white">Confirme seu email</h2>
                <p className="text-xs text-white/60">
                  Enviamos um link de verificação para
                </p>
                <p className="text-sm font-semibold text-blue-300">{auth.currentUser?.email}</p>
                <p className="text-xs text-white/40">Verifique também a pasta de spam.</p>
              </div>

              {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
              {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/30 bg-blue-400/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-400" /><span>{infoMsg}</span></div>}

              <button
                onClick={handleVerifyEmail}
                disabled={isLoading}
                className={cn('flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-60', GRADIENT_COLOR)}
              >
                <RefreshCcw size={14} className={isLoading ? 'animate-spin' : ''} />
                {isLoading ? 'Verificando...' : 'Já confirmei meu email'}
              </button>

              <button onClick={handleResendVerification} disabled={isLoading} className={SECONDARY_BTN_CLASS}>
                {isLoading ? 'Enviando...' : 'Reenviar email de verificação'}
              </button>

              <button
                onClick={async () => { await signOut(auth); clearMessages(); setMode('welcome'); setPassword(''); setConfirmPassword(''); setCurrentSlide(0); }}
                className="text-xs text-white/40"
              >
                Sair
              </button>
            </motion.div>
          )}

          {/* Signup mode */}
          {mode === 'signup' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="text-center space-y-1">
                <h2 className="text-xl font-black text-white">
                  {step === 1 && 'Acesso e segurança'}
                  {step === 2 && 'Quem é você?'}
                  {step === 3 && 'Dados pessoais'}
                  {step === 4 && 'Suas medidas'}
                  {step === 5 && 'Nível de experiência'}
                </h2>
                <p className="text-xs text-white/60">
                  {step === 1 && 'Defina seu email e senha para acessar o app'}
                  {step === 2 && 'Adicione seu nome e foto de perfil'}
                  {step === 3 && 'Informações para personalizar sua experiência'}
                  {step === 4 && 'Usaremos esses dados para calcular seu progresso'}
                  {step === 5 && 'Escolha o nível que melhor descreve você'}
                </p>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/30">Etapa {step} de 5</p>
                <div className="mt-3 flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((i) => <div key={i} className={cn('h-1 rounded-full', step === i ? 'w-5 bg-gradient-to-r from-cyan-400 to-blue-500' : 'w-1.5 bg-white/20')} />)}
                </div>
              </div>

              {errorMsg && <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-100"><AlertTriangle size={16} className="mt-0.5 shrink-0 text-red-400" /><span>{errorMsg}</span></div>}
              {infoMsg && <div className="flex items-start gap-2 rounded-xl border border-blue-400/30 bg-blue-400/10 p-3 text-sm text-blue-100"><CheckCircle2 size={16} className="mt-0.5 shrink-0 text-blue-400" /><span>{infoMsg}</span></div>}

              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <input type="text" value={securityTrap} onChange={(e) => setSecurityTrap(e.target.value)} className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" />

                {step === 1 && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-white/60">Email</label>
                      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isGoogleUser} placeholder="seu@email.com" autoComplete="email" className={cn(INPUT_CLASS, fieldErrors.email && 'border-red-500/60 focus:border-red-400/60 focus:ring-red-400/20')} />
                      {fieldErrors.email && <p className="mt-1 text-xs text-red-400">{fieldErrors.email}</p>}
                    </div>
                    {needPassword && (
                      <>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-white/60">Senha</label>
                          <div className="relative">
                            <input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mín. 8 caracteres" autoComplete="new-password" className={cn(INPUT_CLASS, 'pr-10', fieldErrors.password && 'border-red-500/60')} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition" aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                          </div>
                          {fieldErrors.password && <p className="mt-1 text-xs text-red-400">{fieldErrors.password}</p>}
                          {password && !fieldErrors.password && (
                            <div className="mt-2 space-y-1">
                              {[
                                { test: password.length >= 8, label: '8+ caracteres' },
                                { test: /[A-Z]/.test(password), label: 'Letra maiúscula' },
                                { test: /[a-z]/.test(password), label: 'Letra minúscula' },
                                { test: /\d/.test(password), label: 'Número' },
                                { test: /[^A-Za-z\d\s]/.test(password), label: 'Símbolo (!@#$...)' },
                              ].map(({ test, label }) => (
                                <div key={label} className="flex items-center gap-1.5">
                                  <div className={cn('size-1.5 rounded-full', test ? 'bg-emerald-400' : 'bg-white/20')} />
                                  <span className={cn('text-[10px]', test ? 'text-emerald-300' : 'text-white/40')}>{label}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-white/60">Confirmar senha</label>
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
                    <label className={cn('flex items-start gap-2 rounded-xl border p-3 text-xs cursor-pointer transition', acceptedTerms ? 'border-blue-400/40 bg-blue-400/5 text-white/80' : 'border-white/20 bg-white/5 text-white/60', fieldErrors.terms && 'border-red-500/60')}>
                      <input type="checkbox" checked={acceptedTerms} onChange={(e) => setAcceptedTerms(e.target.checked)} className="mt-0.5 accent-blue-400" />
                      Li e aceito os termos de uso e política de privacidade
                    </label>
                    {fieldErrors.terms && <p className="text-xs text-red-400">{fieldErrors.terms}</p>}
                    <div className="flex gap-2">
                      <button type="button" onClick={async () => { if (user) await signOut(auth); clearMessages(); setMode('choice'); }} className={cn('flex-1', SECONDARY_BTN_CLASS)}>← Voltar</button>
                      <button type="button" onClick={() => advanceStep(1, 2)} className={cn('flex-1 rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}>Próximo</button>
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
                      <label className="mb-1 block text-xs font-semibold text-white/60">Como quer ser chamado?</label>
                      <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" autoComplete="name" className={cn(INPUT_CLASS, fieldErrors.name && 'border-red-500/60')} />
                      {fieldErrors.name && <p className="mt-1 text-xs text-red-400">{fieldErrors.name}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setStep(1)} className={cn('flex-1', SECONDARY_BTN_CLASS)}>← Voltar</button>
                      <button type="button" onClick={() => advanceStep(2, 3)} className={cn('flex-1 rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}>Próximo</button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-white/60">Data de nascimento</label>
                      <DatePicker value={dob} onChange={setDob} />
                      {fieldErrors.dob && <p className="mt-1 text-xs text-red-400">{fieldErrors.dob}</p>}
                    </div>
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-white/60">Sexo biológico</label>
                      <div className="grid grid-cols-3 gap-2">
                        {([
                          { value: 'male' as const, label: 'Masculino', emoji: '♂' },
                          { value: 'female' as const, label: 'Feminino', emoji: '♀' },
                          { value: 'other' as const, label: 'Outro', emoji: '⚧' },
                        ]).map((g) => (
                          <button key={g.value} type="button" onClick={() => setGender(g.value)} className={cn('flex flex-col items-center gap-1 rounded-xl border px-3 py-3 text-xs font-bold transition', gender === g.value ? 'border-blue-400 bg-blue-400/20 text-white' : 'border-white/20 bg-white/5 text-white/60 hover:bg-white/10')}>
                            <span className="text-lg">{g.emoji}</span>
                            {g.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setStep(2)} className={cn('flex-1', SECONDARY_BTN_CLASS)}>← Voltar</button>
                      <button type="button" onClick={() => advanceStep(3, 4)} className={cn('flex-1 rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}>Próximo</button>
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-4">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-white/60">Altura (cm)</label>
                      <input type="text" inputMode="decimal" value={height} onChange={(e) => setHeight(e.target.value)} placeholder="Ex: 175" className={cn(INPUT_CLASS, fieldErrors.height && 'border-red-500/60')} />
                      {fieldErrors.height && <p className="mt-1 text-xs text-red-400">{fieldErrors.height}</p>}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-white/60">Peso atual (kg)</label>
                      <input type="text" inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} placeholder="Ex: 70" className={cn(INPUT_CLASS, fieldErrors.weight && 'border-red-500/60')} />
                      {fieldErrors.weight && <p className="mt-1 text-xs text-red-400">{fieldErrors.weight}</p>}
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-white/60">Meta de peso (kg)</label>
                      <input type="text" inputMode="decimal" value={targetWeight} onChange={(e) => setTargetWeight(e.target.value)} placeholder="Ex: 65" className={cn(INPUT_CLASS, fieldErrors.targetWeight && 'border-red-500/60')} />
                      {fieldErrors.targetWeight && <p className="mt-1 text-xs text-red-400">{fieldErrors.targetWeight}</p>}
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setStep(3)} className={cn('flex-1', SECONDARY_BTN_CLASS)}>← Voltar</button>
                      <button type="button" onClick={() => advanceStep(4, 5)} className={cn('flex-1 rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all', GRADIENT_COLOR)}>Próximo</button>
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
                          className={cn('w-full rounded-xl border p-3 text-left transition', level === lv.value ? 'border-blue-400 bg-blue-400/20 text-white' : 'border-white/20 bg-white/5 text-white/60 hover:bg-white/10')}
                        >
                          <span className="block text-sm font-bold">{lv.label}</span>
                          <span className="block text-xs text-white/50 mt-0.5">{lv.desc}</span>
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => setStep(4)} className={cn('flex-1', SECONDARY_BTN_CLASS)}>← Voltar</button>
                      <button type="submit" disabled={isLoading} className={cn('flex-1 rounded-xl px-4 py-2.5 text-sm font-black uppercase tracking-widest text-black shadow-md hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-60', GRADIENT_COLOR)}>
                        {isLoading ? 'Criando...' : 'Finalizar'}
                      </button>
                    </div>
                  </div>
                )}
              </form>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
