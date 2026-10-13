import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Save, User, Share2, Ruler, Scale, Target, Heart, Info, X, Check, Award, Trash2, Star, Lock, Crown,
  ChevronRight, Settings as SettingsIcon
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { useSoundContext } from '../context/SoundContext';
import { auth, updateProfile as updateFirebaseProfile } from '../firebase';
import { uploadProfilePhoto } from '../services/profilePhoto';
import { cn, glassCardClass } from '../lib/utils';
import { pageTransition } from '../lib/motion';
import { PageHero } from '../components/PageHero';
import { MISSIONS } from '../constants';
import { BADGES, type MissionBadgeId } from '../data/core/badges';
import { BillingSettingsSection } from '../billing/BillingSettingsSection';
import { useBilling } from '../billing/BillingContext';
import { PlanComparison } from '../billing/PlanComparison';
import { ProReportsPanel } from '../billing/ProReportsPanel';
import { triggerHaptic } from '../utils/haptic';
import { ageFromDob } from '../utils/dateKey';
import { RANGES, inRange, rangeMessage } from '../utils/validation';
import { useModalDismiss } from '../hooks/useModalDismiss';

const CROP_MAX_SIZE = 280;
const CROP_MIN_SIZE = 220;
const CROP_OUTPUT = 400;
const ZOOM_MIN = 1;
const ZOOM_MAX = 4;
type MissionMeta = { title: string; target: number };

function dataURLToBlob(dataURL: string): Blob {
  const parts = dataURL.split(',');
  const mime = (parts[0].match(/:(.*?);/) ?? [])[1] ?? 'image/jpeg';
  const binary = atob(parts[1]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

function normalizeImage(src: string): Promise<string> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

function ImageCropper({ src, onConfirm, onCancel }: {
  src: string;
  onConfirm: (dataUrl: string) => void;
  onCancel: () => void;
}) {
  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(true, onCancel);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [cropSize, setCropSize] = useState(CROP_MAX_SIZE);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [baseScale, setBaseScale] = useState(1);

  useEffect(() => {
    const updateCropSize = () => {
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const maxByWidth = viewportWidth - 92;
      const maxByHeight = viewportHeight - 520;
      const nextSize = Math.max(CROP_MIN_SIZE, Math.min(CROP_MAX_SIZE, maxByWidth, maxByHeight));
      setCropSize(Number.isFinite(nextSize) ? nextSize : CROP_MAX_SIZE);
    };

    updateCropSize();
    window.addEventListener('resize', updateCropSize);
    return () => window.removeEventListener('resize', updateCropSize);
  }, []);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      setImgSize({ w, h });
      const scale = Math.max(cropSize / w, cropSize / h);
      setBaseScale(scale);
      setOffset({ x: 0, y: 0 });
      setZoom(1);
    };
    img.src = src;
  }, [src, cropSize]);

  const currentW = imgSize.w * baseScale * zoom;
  const currentH = imgSize.h * baseScale * zoom;

  const maxOffsetX = Math.max(0, (currentW - cropSize) / 2);
  const maxOffsetY = Math.max(0, (currentH - cropSize) / 2);

  const clampedX = Math.max(-maxOffsetX, Math.min(maxOffsetX, offset.x));
  const clampedY = Math.max(-maxOffsetY, Math.min(maxOffsetY, offset.y));

  const clampZoom = useCallback((value: number) => {
    return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, value));
  }, []);

  const handleZoomChange = useCallback((value: number) => {
    setZoom(clampZoom(value));
  }, [clampZoom]);

  const nudgeZoom = useCallback((delta: number) => {
    setZoom((prev) => clampZoom(Number((prev + delta).toFixed(2))));
  }, [clampZoom]);

  const resetFraming = useCallback(() => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    setDragStart({ x: e.clientX - clampedX, y: e.clientY - clampedY });
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handlePointerUp = () => setIsDragging(false);

  const handleConfirm = () => {
    if (!imgSize.w || !imgSize.h) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    canvas.width = CROP_OUTPUT;
    canvas.height = CROP_OUTPUT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, CROP_OUTPUT, CROP_OUTPUT);

    const scaleRatio = CROP_OUTPUT / cropSize;
    ctx.save();
    ctx.scale(scaleRatio, scaleRatio);
    ctx.translate(cropSize / 2, cropSize / 2);
    ctx.translate(clampedX, clampedY);
    
    const img = new window.Image();
    img.onload = () => {
      ctx.drawImage(img, -currentW / 2, -currentH / 2, currentW, currentH);
      ctx.restore();
      onConfirm(canvas.toDataURL('image/jpeg', 0.92));
    };
    img.src = src;
  };

  return (
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-black/70 dark:bg-black/80 backdrop-blur-xl p-3 sm:p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
        className={cn(
          glassCardClass,
          'w-full max-w-[420px] md:max-w-[480px] max-h-[calc(100dvh-1rem)] overflow-hidden rounded-[28px] flex flex-col'
        )}
      >
        {/* Header - Sticky */}
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-black/5 dark:border-white/5 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-black text-gd">Avatar</p>
            <h3 className="mt-1 font-black text-dk dark:text-white text-xl sm:text-2xl leading-tight">Ajustar Foto</h3>
            <p className="mt-1 text-xs sm:text-sm leading-relaxed text-gr dark:text-white/55 line-clamp-2">
              Arraste para alinhar e ajuste o zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="shrink-0 p-2.5 bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.05] dark:hover:bg-white/[0.08] rounded-full text-gr dark:text-white/60 transition-colors"
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Preview Area */}
          <div className="rounded-[24px] border border-black/6 bg-black/[0.02] p-3 sm:p-4 dark:border-white/8 dark:bg-white/[0.02]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-black text-gr dark:text-white/45">Pré-visualização</span>
              <span className="text-xs font-bold text-gd">{Math.round(zoom * 100)}%</span>
            </div>

            <div className="flex flex-col items-center gap-3">
              {/* Crop Circle */}
              <div 
                className={cn(
                  'relative overflow-hidden rounded-full border-2 border-white/20 ring-[4px] ring-gd/30 bg-black shadow-[0_20px_50px_rgba(0,0,0,0.35)] cursor-grab touch-none select-none',
                  isDragging && 'cursor-grabbing'
                )}
                style={{ 
                  width: Math.min(cropSize, 260), 
                  height: Math.min(cropSize, 260),
                  maxWidth: '100%',
                  maxHeight: '60vh'
                }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={handlePointerUp}
              >
                {imgSize.w > 0 && (
                  <img 
                    src={src} 
                    alt="Preview do recorte" 
                    draggable={false}
                    className="absolute max-w-none pointer-events-none"
                    style={{
                      width: currentW,
                      height: currentH,
                      left: Math.min(cropSize, 260) / 2 - currentW / 2 + clampedX,
                      top: Math.min(cropSize, 260) / 2 - currentH / 2 + clampedY,
                    }}
                  />
                )}
                {/* Overlay indicators */}
                <div className="absolute inset-0 pointer-events-none rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.2)]" />
                <div className="absolute inset-0 pointer-events-none rounded-full bg-gradient-to-b from-transparent via-transparent to-black/20" />
              </div>

              {/* Hint pill */}
              <div className="inline-flex items-center gap-2 rounded-full bg-gd/10 px-3 py-1.5 text-[12.5px] font-semibold text-gd">
                <span className="w-1.5 h-1.5 rounded-full bg-gd animate-pulse" />
                Toque e arraste para mover
              </div>
            </div>
          </div>

          {/* Zoom Controls */}
          <div className="rounded-[20px] border border-black/6 bg-black/[0.02] p-3 sm:p-4 dark:border-white/8 dark:bg-white/[0.02]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-black text-gr dark:text-white/45">Zoom</span>
              <div className="flex items-center gap-1">
                <span className="text-[12.5px] font-bold text-gd tabular-nums">{Math.round(zoom * 100)}%</span>
              </div>
            </div>

            {/* Zoom Slider */}
            <div className="relative">
              <input 
                type="range" 
                min={ZOOM_MIN}
                max={ZOOM_MAX}
                step="0.01" 
                value={zoom} 
                onChange={e => handleZoomChange(parseFloat(e.target.value))} 
                className="w-full h-10 sm:h-8 accent-gd bg-transparent appearance-none cursor-pointer z-10 relative"
                style={{
                  background: `linear-gradient(to right, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.1) ${((zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100}%, rgba(0,0,0,0.05) ${((zoom - ZOOM_MIN) / (ZOOM_MAX - ZOOM_MIN)) * 100}%, rgba(0,0,0,0.05) 100%)`,
                  borderRadius: '12px'
                }}
              />
            </div>

            {/* Zoom Buttons */}
            <div className="mt-3 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => nudgeZoom(-0.15)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-black/8 bg-white/70 py-2.5 text-xs font-bold text-gr transition hover:bg-white hover:border-gd/30 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
              >
                <span className="text-base leading-none">−</span>
                <span>Zoom</span>
              </button>
              <button
                type="button"
                onClick={resetFraming}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-black/8 bg-white/70 py-2.5 text-xs font-bold text-gr transition hover:bg-white hover:border-gd/30 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
              >
                <span className="text-sm leading-none">⌖</span>
                <span>Resetar</span>
              </button>
              <button
                type="button"
                onClick={() => nudgeZoom(0.15)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-black/8 bg-white/70 py-2.5 text-xs font-bold text-gr transition hover:bg-white hover:border-gd/30 active:scale-95 dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
              >
                <span>Zoom</span>
                <span className="text-base leading-none">+</span>
              </button>
            </div>

            <div className="mt-2 flex items-center justify-between text-xs font-medium text-gr/60 dark:text-white/40 px-1">
              <span>Mais contexto</span>
              <span>Mais foco</span>
            </div>
          </div>
        </div>

        {/* Footer Actions - Sticky */}
        <div className="shrink-0 border-t border-black/5 dark:border-white/5 p-3 sm:p-4 bg-white/50 dark:bg-black/20 backdrop-blur-md">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="py-3 sm:py-3.5 rounded-xl bg-black/[0.05] dark:bg-white/[0.05] font-bold text-sm text-gr dark:text-white/70 hover:bg-black/[0.08] dark:hover:bg-white/[0.08] transition active:scale-95"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="py-3 sm:py-3.5 rounded-xl bg-gd font-black text-sm text-white shadow-lg shadow-gd/25 hover:shadow-xl hover:shadow-gd/30 hover:-translate-y-0.5 transition active:scale-95 active:translate-y-0"
            >
              Salvar foto
            </button>
          </div>
        </div>
        
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

function ProfileHighlightCard({
  label,
  value,
  note,
  valueClassName,
}: {
  label: string;
  value: string | number;
  note: string;
  valueClassName?: string;
}) {
  return (
    <div className="rounded-[22px] border border-white/10 bg-white/[0.07] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
      <div className="text-[11px] font-black text-white/40">{label}</div>
      <div className={cn('mt-1.5 text-[1.65rem] leading-none font-black tracking-tight', valueClassName)}>{value}</div>
      <div className="mt-1.5 text-[11px] font-semibold text-white/45">{note}</div>
    </div>
  );
}

export function Perfil({ setActiveTab, onGoToSettings }: { setActiveTab?: (id: string) => void; onGoToSettings?: () => void }) {
  const { state, updateState, updateCustomization, persistPublicState } = useAppContext();
  const { playSound } = useSoundContext();
  const [name, setName] = useState(state.name);
  const [dob, setDob] = useState(state.dob);
  const [height, setHeight] = useState(state.height.toString());
  const [weight, setWeight] = useState(state.weight.toString());
  const [weightGoal, setWeightGoal] = useState(state.weightGoal?.toString() || '');
  const [gender, setGender] = useState(state.gender);
  const [experienceLevel, setExperienceLevel] = useState(state.experienceLevel || 'beginner');
  const [photoBase64, setPhotoBase64] = useState<string>(state.photoURL || '');
  
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showMetricsInfo, setShowMetricsInfo] = useState(false);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentBadgeId = state.customization?.activeBadge || '';
  const { isPro, openCheckout, loading: billingLoading, isPaymentConfigured } = useBilling();
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);

  // Keep form state in sync with AppContext (handles Firestore updates from other devices)
  useEffect(() => {
    setName(state.name);
    setDob(state.dob);
    setHeight(state.height.toString());
    setWeight(state.weight.toString());
    setWeightGoal(state.weightGoal?.toString() || '');
    setGender(state.gender);
    setExperienceLevel(state.experienceLevel || 'beginner');
    setPhotoBase64(state.photoURL || '');
  }, [state.name, state.dob, state.height, state.weight, state.weightGoal, state.gender, state.experienceLevel, state.photoURL]);

  const healthMetrics = useMemo(() => {
    const rawH = parseFloat(height.replace(',', '.'));
    const w = parseFloat(weight.replace(',', '.'));
    if (isNaN(rawH) || isNaN(w) || rawH === 0) return null;

    const h = rawH > 3 ? rawH / 100 : rawH;
    const bmi = w / (h * h);
    let bmiCategory = '';
    let bmiColor = '';

    if (bmi < 18.5) { bmiCategory = 'Abaixo do peso'; bmiColor = 'text-blue-500'; }
    else if (bmi < 25) { bmiCategory = 'Peso normal'; bmiColor = 'text-gd'; }
    else if (bmi < 30) { bmiCategory = 'Sobrepeso'; bmiColor = 'text-amber-500'; }
    else { bmiCategory = 'Obesidade'; bmiColor = 'text-red-500'; }

    if (!dob) return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: 0, age: 0 };
    
    const parsedAge = ageFromDob(dob);
    if (parsedAge === null) return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: 0, age: 0 };
    const age = parsedAge;

    const bmr = gender === 'male' 
      ? (10 * w) + (6.25 * (h * 100)) - (5 * age) + 5
      : (10 * w) + (6.25 * (h * 100)) - (5 * age) - 161;

    return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: Math.round(bmr), age };
  }, [height, weight, dob, gender]);

  const experienceLevelLabel =
    experienceLevel === 'beginner' ? 'Iniciante' : experienceLevel === 'intermediate' ? 'Intermediário' : 'Avançado';

  const profileFieldClass =
    'w-full px-4 py-3.5 rounded-[22px] bg-black/[0.03] dark:bg-white/[0.04] border border-black/6 dark:border-white/8 focus:border-gd/60 focus:bg-white/90 dark:focus:bg-white/[0.06] transition-all font-bold text-[15px] outline-none text-dk dark:text-white placeholder:text-gr/40';

  const profileHighlights = healthMetrics
    ? [
        { label: 'IMC', value: healthMetrics.bmi, note: healthMetrics.bmiCategory, valueClassName: healthMetrics.bmiColor },
        { label: 'Idade', value: healthMetrics.age, note: 'anos', valueClassName: 'text-white' },
        { label: 'TMB', value: healthMetrics.bmr, note: 'kcal base', valueClassName: 'text-white' },
      ]
    : [];

  const missionMetaMap = useMemo(() => {
    const byId = new Map<MissionBadgeId, MissionMeta>();
    MISSIONS.forEach((mission) => {
      byId.set(mission.id as MissionBadgeId, {
        title: mission.title,
        target: mission.target,
      });
    });
    return byId;
  }, []);

  const missionProgress = useCallback((missionId: MissionBadgeId): number => {
    if (missionId === 'w1') {
      return Object.values(state.days || {}).filter((day) => day?.completed).length;
    }
    if (missionId === 'w2') {
      return Object.values(state.days || {}).filter((day) => Number(day?.mood || 0) > 0).length;
    }
    if (missionId === 'w3') {
      return Object.keys(state.diary || {}).length;
    }
    if (missionId === 'w4') {
      return Object.values(state.days || {}).filter((day) => Boolean(day?.tasks?.[4])).length;
    }
    if (missionId === 'w5') {
      return Object.values(state.dailyCheckins || {}).reduce((maxSteps, checkin) => {
        const steps = Number(checkin?.steps || 0);
        return Math.max(maxSteps, steps);
      }, 0);
    }
    return 0;
  }, [state.days, state.diary, state.dailyCheckins]);

  const badgeStates = useMemo(() => {
    return BADGES.map((badge) => {
      const progress = Math.max(0, missionProgress(badge.missionId));
      const unlockProgress = Math.min(progress, badge.unlockAt);
      const missionMeta = missionMetaMap.get(badge.missionId);
      return {
        ...badge,
        progress,
        unlockProgress,
        unlocked: progress >= badge.unlockAt,
        missionTitle: missionMeta?.title || 'Missão',
        missionTarget: missionMeta?.target ?? badge.unlockAt,
      };
    });
  }, [missionMetaMap, missionProgress]);

  const unlockedBadgeIds = useMemo(
    () => new Set(badgeStates.filter((badge) => badge.unlocked).map((badge) => badge.id)),
    [badgeStates]
  );

  const currentBadge = useMemo(
    () => badgeStates.find((badge) => badge.id === currentBadgeId && badge.unlocked),
    [badgeStates, currentBadgeId]
  );
  const profileBadgeTitle = currentBadge?.name || 'Membro FlexoraMind';
  const unlockedBadgesCount = useMemo(
    () => badgeStates.filter((badge) => badge.unlocked).length,
    [badgeStates]
  );

  useEffect(() => {
    if (currentBadgeId && !unlockedBadgeIds.has(currentBadgeId)) {
      updateCustomization({ activeBadge: '' });
    }
  }, [currentBadgeId, unlockedBadgeIds, updateCustomization]);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        void normalizeImage(reader.result as string).then(setCropSrc);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  const uploadAndPersistProfilePhoto = useCallback(async (dataUrl: string) => {
    if (!auth.currentUser) {
      throw new Error('Usuário não autenticado');
    }

    if (!dataUrl.startsWith('data:')) {
      return dataUrl;
    }

    const url = await uploadProfilePhoto(auth.currentUser.uid, dataUrl);

    // Keep Auth and public profile in sync so Google users keep the app avatar.
    await updateFirebaseProfile(auth.currentUser, { photoURL: url });
    updateState({ photoURL: url });
    await persistPublicState({ photoURL: url });
    setPhotoBase64(url);

    return url;
  }, [persistPublicState, updateState]);

  const handleSavePhotoOnly = async (overrideBase64?: string) => {
    const dataUrl = overrideBase64 || photoBase64;
    if (!dataUrl.startsWith('data:') || !auth.currentUser) return;
    setIsLoading(true);
    setMessage('');
    setError('');
    try {
      await uploadAndPersistProfilePhoto(dataUrl);
      setMessage('Foto atualizada!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      console.error('[Perfil] handleSavePhotoOnly:', err);
      const msg = err instanceof Error ? err.message : String(err);
      setError(`Erro ao salvar foto: ${msg}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    // Peso negativo ou altura zero não podem ser salvos (B17). Altura aceita metros (1,75) ou centímetros (175).
    {
      const h = parseFloat(height.replace(',', '.'));
      const w = parseFloat(weight.replace(',', '.'));
      const wg = parseFloat(weightGoal.replace(',', '.'));
      const heightCm = h > 0 && h < 3 ? h * 100 : h;
      if (!isNaN(w) && !inRange(w, RANGES.weightKg)) { setError(rangeMessage('O peso', RANGES.weightKg, 'kg')); return; }
      if (!isNaN(wg) && !inRange(wg, RANGES.weightKg)) { setError(rangeMessage('A meta de peso', RANGES.weightKg, 'kg')); return; }
      if (!isNaN(h) && !inRange(heightCm, RANGES.heightCm)) { setError(rangeMessage('A altura', RANGES.heightCm, 'cm')); return; }
    }
    playSound('SUCCESS');
    setIsLoading(true);

    try {
      const h = parseFloat(height.replace(',', '.'));
      const w = parseFloat(weight.replace(',', '.'));
      const wg = parseFloat(weightGoal.replace(',', '.'));

      // 1. Upload photo to Firebase Storage if a new image was selected (data URL)
      let finalPhotoURL = state.photoURL;
      if (photoBase64.startsWith('data:') && auth.currentUser) {
        try {
          finalPhotoURL = await uploadAndPersistProfilePhoto(photoBase64);
        } catch (uploadErr) {
          // Photo upload failed - show warning but don't block profile save
          console.error('[Perfil] handleSaveProfile photo upload:', uploadErr);
          setError('Foto não foi salva (erro de upload). Os outros dados do perfil foram atualizados.');
          finalPhotoURL = state.photoURL;
        }
      } else if (!photoBase64.startsWith('data:')) {
        finalPhotoURL = photoBase64 || state.photoURL;
      }

      // 2. Update Firebase Auth display name and photo URL (only valid URL, never base64)
      if (auth.currentUser) {
        await updateFirebaseProfile(auth.currentUser, {
          displayName: name,
          ...(finalPhotoURL ? { photoURL: finalPhotoURL } : {}),
        });
      }

      // 3. Persist all profile fields to Firestore via app state
      const profilePatch = {
        name,
        experienceLevel,
        photoURL: finalPhotoURL,
        dob,
        height: isNaN(h) ? state.height : h,
        weight: isNaN(w) ? state.weight : w,
        gender,
      };
      const nextWeightGoal = isNaN(wg) ? state.weightGoal : wg;

      updateState({
        ...profilePatch,
        weightGoal: nextWeightGoal,
      });

      // Write directly to Firestore for immediate persistence (don't rely solely on debounce)
      await persistPublicState({ ...profilePatch, weightGoal: nextWeightGoal });

      setMessage('Perfil atualizado com sucesso!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      setError('Erro ao atualizar perfil. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const SectionHeader = ({
    icon: Icon,
    label,
    iconColor = 'text-gd',
    iconBg = 'bg-gd/10',
  }: {
    icon: React.ElementType;
    label: string;
    iconColor?: string;
    iconBg?: string;
  }) => (
    <div className="flex items-center gap-2.5 mb-4">
      <div className={cn('w-7 h-7 rounded-lg flex items-center justify-center shrink-0', iconBg)}>
        <Icon size={14} className={iconColor} />
      </div>
      <p className="text-xs font-extrabold text-gr/65 dark:text-white/35 ">{label}</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack"
    >
      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          onConfirm={(url) => { 
            setPhotoBase64(url); 
            setCropSrc(null); 
            void handleSavePhotoOnly(url);
          }}
          onCancel={() => setCropSrc(null)}
        />
      )}

      {/* Header Card - Avatar e Info Principal */}
      <div className={cn(glassCardClass, 'overflow-hidden rounded-[28px] sm:rounded-[34px] p-0')}>
        <div className="relative overflow-hidden bg-gradient-to-br from-cr via-sb to-sb px-4 sm:px-6 py-5 sm:py-6">
          <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-gd to-gm opacity-70" />
          <div className="absolute inset-0 bg-gradient-to-br from-gd/10 via-transparent to-gm/8" />
          
          <div className="relative flex items-start gap-4 sm:gap-5">
            {/* Avatar */}
            <div className="shrink-0">
              <div className="relative">
                <div
                  className="relative h-[80px] w-[80px] sm:h-[96px] sm:w-[96px] rounded-[28px] sm:rounded-[32px] cursor-pointer ring-4 ring-white/10 overflow-hidden shadow-[0_20px_44px_rgba(0,0,0,0.28)]"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {photoBase64 ? (
                    <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gd to-gm text-2xl sm:text-3xl font-black text-white">
                      {name?.charAt(0)?.toUpperCase() || '?'}
                    </div>
                  )}
                </div>

                {currentBadge && (
                  <div className="absolute -left-1.5 -top-1.5 flex h-7 w-7 items-center justify-center rounded-xl border border-gd/30 bg-sb text-gd shadow-md">
                    <div className="h-3.5 w-3.5">
                      {currentBadge.icon('currentColor')}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute -bottom-2 -right-2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl border border-white/15 bg-gd text-white shadow-lg shadow-gd/30 transition hover:scale-105 active:scale-95"
                >
                  <Camera size={14} />
                </button>

                {photoBase64 && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); playSound('UI'); setPhotoBase64(''); }}
                    className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-xl border border-red-400/30 bg-red-500/15 text-red-400 shadow-md transition hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={11} />
                  </button>
                )}
              </div>
              
              {photoBase64.startsWith('data:') && (
                <button
                  type="button"
                  onClick={() => void handleSavePhotoOnly()}
                  disabled={isLoading}
                  className="mt-3 w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-gd px-3 py-2 text-xs font-black tracking-wide text-white shadow-lg shadow-gd/20 disabled:opacity-60"
                >
                  <Save size={12} />
                  Salvar
                </button>
              )}
            </div>

            {/* Info */}
            <div className="min-w-0 flex-1 pt-1">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h1 className="text-xl sm:text-2xl font-black leading-tight text-dk dark:text-white truncate">
                    {name || 'Meu Perfil'}
                  </h1>
                  <p className="mt-0.5 text-xs sm:text-sm font-semibold text-gr dark:text-white/70 truncate">
                    {profileBadgeTitle}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveTab?.('compartilhar')}
                    title="Compartilhar evolução"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.05] dark:bg-white/[0.08] text-gr dark:text-white/70 transition hover:bg-black/[0.08] dark:hover:bg-white/[0.12] hover:text-dk dark:hover:text-white active:scale-95"
                  >
                    <Share2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (onGoToSettings) onGoToSettings();
                      else setActiveTab?.('config');
                    }}
                    title="Configurações do app"
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10 bg-black/[0.05] dark:bg-white/[0.08] text-gr dark:text-white/70 transition hover:bg-black/[0.08] dark:hover:bg-white/[0.12] hover:text-dk dark:hover:text-white active:scale-95"
                  >
                    <SettingsIcon size={16} />
                  </button>
                </div>
              </div>
              
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-full border border-black/10 dark:border-white/10 bg-black/[0.05] dark:bg-white/[0.08] px-2.5 py-1">
                  <Star size={12} className="text-gd" />
                  <span className="text-xs font-black text-dk/70 dark:text-white/70 tracking-wide">
                    {experienceLevelLabel}
                  </span>
                </div>
                {isPro && (
                  <div className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/15 px-2 py-1">
                    <Crown size={11} className="text-amber-400" />
                    <span className="text-[11px] font-black text-amber-400 tracking-wide">Pro</span>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
        </div>

        {/* Quick Stats */}
        {profileHighlights.length > 0 && (
          <div className="grid grid-cols-3 gap-px bg-black/5 dark:bg-white/5">
            {profileHighlights.map((item) => (
              <div key={item.label} className="bg-cr dark:bg-sb p-3 sm:p-4 text-center">
                <p className="text-[11px] font-black text-gr/60 dark:text-white/40">{item.label}</p>
                <p className={cn('mt-1 text-xl sm:text-2xl font-black leading-none', item.valueClassName)}>{item.value}</p>
                <p className="mt-0.5 text-[11px] font-semibold tracking-wide text-gr/50 dark:text-white/30">{item.note}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Card */}
      <div className={cn(glassCardClass, 'rounded-[28px] sm:rounded-[34px] p-4 sm:p-6')}>
        <SectionHeader icon={User} label="Dados Pessoais" />
        
        <form onSubmit={handleSaveProfile} className="mt-4 space-y-5">
          {/* Basic Info */}
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Nome completo</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className={profileFieldClass}
                placeholder="Seu nome"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Nascimento</label>
                <DatePicker value={dob} onChange={setDob} className={profileFieldClass} />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Meta de peso (kg)</label>
                <input
                  type="text"
                  value={weightGoal}
                  onChange={e => setWeightGoal(e.target.value.replace(/[^0-9.]/g, ''))}
                  className={profileFieldClass}
                  placeholder="Opcional"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Altura (cm)</label>
                <input
                  type="text"
                  value={height}
                  onChange={e => setHeight(e.target.value.replace(/[^0-9.]/g, ''))}
                  className={profileFieldClass}
                  required
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Peso (kg)</label>
                <input
                  type="text"
                  value={weight}
                  onChange={e => setWeight(e.target.value.replace(/[^0-9.]/g, ''))}
                  className={profileFieldClass}
                  required
                />
              </div>
            </div>
          </div>

          {/* Gender Selection */}
          <div>
            <label className="mb-2 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Sexo biológico</label>
            <div className="grid grid-cols-3 gap-2">
              {(['male', 'female', 'other'] as const).map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={cn(
                    'rounded-xl border px-2 py-3 text-xs font-bold transition-all',
                    gender === g
                      ? 'bg-gd/10 border-gd text-gd'
                      : 'bg-black/[0.02] dark:bg-white/[0.03] border-black/5 dark:border-white/8 text-gr hover:border-gd/30'
                  )}
                >
                  {g === 'male' ? 'Masculino' : g === 'female' ? 'Feminino' : 'Outro'}
                </button>
              ))}
            </div>
          </div>

          {/* Experience Level */}
          <div>
            <label className="mb-2 block text-xs font-black tracking-wider text-gr/70 dark:text-white/40">Nível de experiência</label>
            <div className="grid grid-cols-3 gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map(lv => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setExperienceLevel(lv)}
                  className={cn(
                    'rounded-xl border px-2 py-3 text-xs font-bold transition-all',
                    experienceLevel === lv
                      ? 'bg-gd/10 border-gd text-gd'
                      : 'bg-black/[0.02] dark:bg-white/[0.03] border-black/5 dark:border-white/8 text-gr hover:border-gd/30'
                  )}
                >
                  {lv === 'beginner' ? 'Iniciante' : lv === 'intermediate' ? 'Intermediário' : 'Avançado'}
                </button>
              ))}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gd text-white rounded-[22px] font-black py-4 text-sm transition-all shadow-xl shadow-gd/20 hover:shadow-2xl hover:shadow-gd/30 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Save size={16} />
            {isLoading ? 'Salvando...' : 'Salvar perfil'}
          </button>
        </form>
      </div>

      {/* Health Metrics Card */}
      {healthMetrics ? (
        <div className={cn(glassCardClass, 'rounded-[28px] sm:rounded-[34px] p-4 sm:p-6')}>
          <div className="flex items-center justify-between">
            <SectionHeader icon={Heart} label="Saúde" iconColor="text-red-500" iconBg="bg-red-500/10" />
            <button
              type="button"
              onClick={() => setShowMetricsInfo(!showMetricsInfo)}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.04] text-gr/60 transition hover:text-gd"
            >
              <Info size={15} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className={cn(
              'rounded-2xl border p-4',
              healthMetrics.bmiCategory === 'Abaixo do peso' && 'border-blue-500/30 bg-blue-500/10',
              healthMetrics.bmiCategory === 'Peso normal' && 'border-gd/30 bg-gd/10',
              healthMetrics.bmiCategory === 'Sobrepeso' && 'border-amber-500/30 bg-amber-500/10',
              healthMetrics.bmiCategory === 'Obesidade' && 'border-red-500/30 bg-red-500/10'
            )}>
              <p className="text-xs font-black tracking-wide opacity-70">IMC</p>
              <p className={cn('mt-1 text-2xl font-black', healthMetrics.bmiColor)}>{healthMetrics.bmi}</p>
              <p className="mt-0.5 text-xs font-semibold opacity-80">{healthMetrics.bmiCategory}</p>
            </div>
            <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-4">
              <p className="text-xs font-black tracking-wide text-gr/60 dark:text-white/40">TMB</p>
              <p className="mt-1 text-2xl font-black text-dk dark:text-white">{healthMetrics.bmr} <span className="text-sm font-semibold text-gr/60">kcal</span></p>
              <p className="mt-0.5 text-xs text-gr/60 dark:text-white/40">calorias em repouso</p>
            </div>
            <div className="rounded-2xl border border-black/5 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] p-4">
              <p className="text-xs font-black tracking-wide text-gr/60 dark:text-white/40">Idade</p>
              <p className="mt-1 text-2xl font-black text-dk dark:text-white">{healthMetrics.age} <span className="text-sm font-semibold text-gr/60">anos</span></p>
              <p className="mt-0.5 text-xs text-gr/60 dark:text-white/40">para cálculos</p>
            </div>
          </div>

          <AnimatePresence>
            {showMetricsInfo && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 pt-3 border-t border-black/5 dark:border-white/5 text-xs text-gr/60 dark:text-white/40 leading-relaxed"
              >
                IMC = índice de massa corporal. TMB = taxa metabólica basal (calorias queimadas em repouso).
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      ) : null}

      <div className={cn(glassCardClass, 'overflow-hidden rounded-[34px] p-0')}>
        <div className="border-b border-black/5 px-5 py-5 dark:border-white/5 sm:px-6">
          <SectionHeader
            icon={Crown}
            label={isPro ? 'Premium ativo' : 'FlexoraMind Premium'}
            iconColor="text-amber-500"
            iconBg="bg-amber-500/10"
          />

          {isPro ? (
            <p className="text-xs leading-relaxed text-gr dark:text-white/55">
              Sua assinatura está ativa. Gerencie pagamento, período e status abaixo.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-black text-dk dark:text-white">Desbloqueie os recursos Pro</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/55">
                  O plano gratuito continua funcionando. O Premium amplia os limites das áreas que já existem no app.
                </p>
              </div>

              <PlanComparison compact showCta={false} />

              {isPaymentConfigured ? <button
                type="button"
                disabled={isStartingCheckout || billingLoading}
                onClick={async () => {
                  setIsStartingCheckout(true);
                  await openCheckout();
                  setIsStartingCheckout(false);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gd px-5 py-3.5 text-sm font-black text-white shadow-lg shadow-gd/25 transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                <Crown size={17} />
                {isStartingCheckout ? 'Abrindo checkout…' : 'Assinar Premium'}
              </button> : (
                <p className="text-xs font-semibold text-gr dark:text-white/55">A assinatura ainda não está disponível neste app.</p>
              )}
            </div>
          )}
        </div>

        {isPro ? <BillingSettingsSection /> : null}
      </div>

      <ProReportsPanel />

      {/* Badges */}
      <div className={cn(glassCardClass, 'overflow-hidden rounded-[34px] p-0')}>
        <div className="flex items-start justify-between gap-3 border-b border-black/5 px-5 py-5 dark:border-white/5">
          <SectionHeader icon={Award} label="Badges de Missão" iconColor="text-amber-500" iconBg="bg-amber-500/10" />
          <span className="rounded-full border border-gd/25 bg-gd/10 px-2.5 py-1 text-[11px] font-black text-gd">
            {unlockedBadgesCount}/{badgeStates.length}
          </span>
        </div>
        <p className="px-5 pt-4 text-[12.5px] text-gr dark:text-white/55">
          Cada badge é desbloqueado pelo progresso das missões da página de Progresso.
        </p>

        <div className="grid grid-cols-3 gap-2.5 p-5 sm:grid-cols-5">
          {badgeStates.map((badge) => {
            const isActive = currentBadgeId === badge.id && badge.unlocked;
            const color = isActive
              ? 'var(--theme-gd)'
              : badge.unlocked
                ? state.settings?.theme === 'dark'
                  ? 'rgba(255,255,255,0.45)'
                  : 'rgba(0,0,0,0.3)'
                : state.settings?.theme === 'dark'
                  ? 'rgba(255,255,255,0.2)'
                  : 'rgba(0,0,0,0.18)';

            return (
              <button
                key={badge.id}
                type="button"
                title={badge.desc}
                disabled={!badge.unlocked}
                onClick={() => {
                  if (!badge.unlocked) return;
                  triggerHaptic('light');
                  playSound('UI');
                  updateCustomization({ activeBadge: isActive ? '' : badge.id });
                }}
                className={cn(
                  'relative flex min-h-[132px] flex-col items-center justify-start rounded-[18px] border px-2.5 py-3 text-center transition-all duration-200 select-none active:scale-95',
                  badge.unlocked
                    ? isActive
                      ? 'bg-gd/10 border-gd shadow-md shadow-gd/20 ring-1 ring-gd/40 scale-[1.03] z-10'
                      : 'bg-cr dark:bg-white/[0.04] border-transparent hover:border-gd/25 hover:bg-gd/5'
                    : 'bg-black/[0.03] dark:bg-white/[0.03] border-black/8 dark:border-white/10 opacity-80'
                )}
              >
                <div className="h-8 w-8 flex items-center justify-center">
                  {badge.icon(color)}
                </div>

                <span
                  className={cn(
                    'mt-2 line-clamp-2 min-h-[24px] text-[11px] font-black leading-tight tracking-tight',
                    badge.unlocked ? (isActive ? 'text-gd' : 'text-gr') : 'text-gr/75'
                  )}
                >
                  {badge.name}
                </span>

                <span className="mt-1 text-[11px] font-bold text-gr/75 dark:text-white/45">
                  Nível {badge.tier}
                </span>

                {badge.unlocked ? (
                  <span className="mt-1 line-clamp-2 text-[11px] font-medium leading-tight text-gd/80">
                    {badge.missionTitle}
                  </span>
                ) : (
                  <span className="mt-1 line-clamp-2 text-[11px] font-medium leading-tight text-gr/85 dark:text-white/45">
                    {badge.unlockProgress}/{badge.unlockAt} {badge.unitLabel}
                  </span>
                )}

                {isActive && (
                  <div className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gd text-white shadow-sm">
                    <Check size={8} strokeWidth={4} />
                  </div>
                )}

                {!badge.unlocked && (
                  <div className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-black/35 text-white/70 dark:bg-white/12">
                    <Lock size={8} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Gestão da Conta */}
      <div className={cn(glassCardClass, 'rounded-[28px] sm:rounded-[34px] p-4 sm:p-6')}>
        <SectionHeader icon={SettingsIcon} label="Gestão da Conta" />
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              playSound('UI');
              if (onGoToSettings) onGoToSettings();
              else setActiveTab?.('config');
            }}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/6 dark:border-white/8 hover:border-gd/30 transition-all text-left group active:scale-[0.99]"
          >
            <div>
              <p className="text-xs font-black text-dk dark:text-white group-hover:text-gd transition-colors">Configurações do App</p>
              <p className="text-xs text-gr dark:text-white/50 mt-0.5">Segurança, senha, notificações e temas</p>
            </div>
            <ChevronRight size={16} className="text-gr/50 group-hover:text-gd group-hover:translate-x-0.5 transition-all" />
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              playSound('UI');
              setActiveTab?.('compartilhar');
            }}
            className="flex items-center justify-between p-3.5 rounded-2xl bg-black/[0.03] dark:bg-white/[0.04] border border-black/6 dark:border-white/8 hover:border-gd/30 transition-all text-left group active:scale-[0.99]"
          >
            <div>
              <p className="text-xs font-black text-dk dark:text-white group-hover:text-gd transition-colors">Compartilhar Evolução</p>
              <p className="text-xs text-gr dark:text-white/50 mt-0.5">Gere cartões para redes sociais</p>
            </div>
            <Share2 size={16} className="text-gr/50 group-hover:text-gd group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {(message || error) && (
          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50"
          >
            <div className={cn(
              'px-6 py-3.5 rounded-2xl font-black text-white shadow-2xl flex items-center gap-2.5 min-w-[180px] max-w-[calc(100vw-2rem)] justify-center text-sm',
              message ? 'bg-gd' : 'bg-red-500'
            )}>
              {message ? <Check size={16} /> : <X size={16} />}
              {message || error}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
