import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Save, User, Share2, Ruler, Scale, Target, Heart, Info, X, Check, Award, Trash2, Star, Lock, Crown
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { useSoundContext } from '../context/SoundContext';
import { auth, updateProfile as updateFirebaseProfile, db, doc, setDoc } from '../firebase';
import { storage, storageRef, uploadBytes, getDownloadURL } from '../firebase-storage';
import { cn, glassCardClass } from '../lib/utils';
import { pageTransition } from '../lib/motion';
import { PageHero } from '../components/PageHero';
import { MISSIONS } from '../constants';
import { BADGES, type MissionBadgeId } from '../data/core/badges';
import { BillingSettingsSection } from '../billing/BillingSettingsSection';
import { useBilling } from '../billing/BillingContext';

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
    <div className="fixed inset-0 z-[3000] flex items-center justify-center bg-[rgba(4,8,18,0.82)] backdrop-blur-md p-3 sm:p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(
          glassCardClass,
          'theme-frosted-surface w-full max-w-[430px] max-h-[calc(100dvh-0.75rem)] overflow-y-auto rounded-[30px] p-4 sm:p-6'
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.22em] text-gd/80">Avatar</p>
            <h3 className="mt-2 font-black text-dk dark:text-white text-[1.75rem] leading-none">Ajustar Foto</h3>
            <p className="mt-2 text-sm leading-relaxed text-gr dark:text-white/55">
              Arraste a imagem para alinhar o rosto e use o zoom para fechar o enquadramento final.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="shrink-0 p-3 bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.05] dark:hover:bg-white/[0.08] rounded-full text-gr dark:text-white/60 transition"
          >
            <X size={18} />
          </button>
        </div>

        <div className="mt-6 rounded-[28px] border border-black/6 bg-black/[0.03] p-4 dark:border-white/8 dark:bg-white/[0.03]">
          <div className="flex items-center justify-between gap-3 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">
            <span>Moldura final</span>
            <span>Toque e arraste</span>
          </div>

          <div className="mt-4 flex flex-col items-center gap-4">
            <div 
              className={cn(
                'relative overflow-hidden rounded-full border border-white/10 ring-[5px] ring-gd/35 bg-black shadow-[0_26px_60px_rgba(0,0,0,0.32)] cursor-grab touch-none',
                isDragging && 'cursor-grabbing'
              )}
              style={{ width: cropSize, height: cropSize }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
            >
              {imgSize.w > 0 && (
                <img 
                  src={src} 
                  alt="Crop preview" 
                  draggable={false}
                  className="absolute max-w-none pointer-events-none"
                  style={{
                    width: currentW,
                    height: currentH,
                    left: cropSize / 2 - currentW / 2 + clampedX,
                    top: cropSize / 2 - currentH / 2 + clampedY,
                  }}
                />
              )}
              <div className="absolute inset-0 pointer-events-none rounded-full shadow-[inset_0_0_0_2000px_rgba(0,0,0,0.14)]" />
              <div className="absolute inset-[14px] rounded-full border border-white/15 pointer-events-none" />
            </div>

            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-black/6 bg-white/60 px-3 py-2 text-[11px] font-semibold text-gr dark:border-white/8 dark:bg-black/10 dark:text-white/55">
              <span>Arraste para centralizar</span>
              <span className="h-1 w-1 rounded-full bg-current opacity-35" />
              <span>Recorte final redondo</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => nudgeZoom(-0.1)}
                className="rounded-full border border-black/8 bg-white/70 px-3 py-1.5 text-[11px] font-bold text-gr transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
              >
                - Zoom
              </button>
              <button
                type="button"
                onClick={resetFraming}
                className="rounded-full border border-black/8 bg-white/70 px-3 py-1.5 text-[11px] font-bold text-gr transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
              >
                Centralizar
              </button>
              <button
                type="button"
                onClick={() => nudgeZoom(0.1)}
                className="rounded-full border border-black/8 bg-white/70 px-3 py-1.5 text-[11px] font-bold text-gr transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-white/70 dark:hover:bg-white/10"
              >
                + Zoom
              </button>
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-[24px] border border-black/6 bg-black/[0.03] p-4 dark:border-white/8 dark:bg-white/[0.03]">
          <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">
            <span>Zoom</span>
            <span>{Math.round(zoom * 100)}%</span>
          </div>
          <input 
            type="range" 
            min={ZOOM_MIN}
            max={ZOOM_MAX}
            step="0.01" 
            value={zoom} 
            onChange={e => handleZoomChange(parseFloat(e.target.value))} 
            className="mt-4 w-full accent-gd h-2 bg-black/10 dark:bg-white/10 rounded-full cursor-pointer" 
          />
          <div className="mt-3 flex items-center justify-between text-[11px] font-medium text-gr dark:text-white/50">
            <span>Mais contexto</span>
            <span>Mais foco</span>
          </div>
        </div>

        <div className="sticky bottom-0 mt-4 -mx-1 bg-linear-to-t from-[#0a1021]/95 via-[#0a1021]/85 to-transparent px-1 pt-4 pb-[max(0.35rem,env(safe-area-inset-bottom))] backdrop-blur-sm">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="py-3.5 rounded-[22px] bg-black/[0.05] dark:bg-white/[0.05] font-bold text-sm text-gr dark:text-white/70 hover:bg-black/[0.08] dark:hover:bg-white/[0.08] transition"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              className="py-3.5 rounded-[22px] bg-gd font-black text-sm text-white shadow-[0_18px_36px_rgba(37,99,235,0.28)] hover:opacity-95 transition"
            >
              Salvar recorte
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
      <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">{label}</div>
      <div className={cn('mt-1.5 text-[1.65rem] leading-none font-black tracking-tight', valueClassName)}>{value}</div>
      <div className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45">{note}</div>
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
  const { isPro, openCheckout, loading: billingLoading } = useBilling();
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
    else if (bmi < 30) { bmiCategory = 'Sobrepeso'; bmiColor = 'text-[#3A86FF]'; }
    else { bmiCategory = 'Obesidade'; bmiColor = 'text-red-500'; }

    if (!dob) return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: 0, age: 0 };
    
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: 0, age: 0 };
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;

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
      throw new Error('Usuario nao autenticado');
    }

    if (!dataUrl.startsWith('data:')) {
      return dataUrl;
    }

    const blob = dataURLToBlob(dataUrl);
    const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
    const photoRef = storageRef(storage, `profile-photos/${auth.currentUser.uid}.${ext}`);
    await uploadBytes(photoRef, blob);
    const url = await getDownloadURL(photoRef);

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
    playSound('SUCCESS');
    setIsLoading(true);
    setMessage('');
    setError('');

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
          photoURL: finalPhotoURL || null,
        });
      }

      // 3. Persist all profile fields to Firestore via app state
      const profilePublic: Record<string, unknown> = {
        name,
        experienceLevel,
        photoURL: finalPhotoURL,
      };
      const profilePrivate: Record<string, unknown> = {
        dob,
        height: isNaN(h) ? state.height : h,
        weight: isNaN(w) ? state.weight : w,
        gender,
      };
      if (!isNaN(wg)) profilePrivate.weightGoal = wg;

      updateState({
        name,
        dob,
        height: isNaN(h) ? state.height : h,
        weight: isNaN(w) ? state.weight : w,
        weightGoal: isNaN(wg) ? state.weightGoal : wg,
        gender,
        experienceLevel,
        photoURL: finalPhotoURL,
      });

      // Write directly to Firestore for immediate persistence (don't rely solely on debounce)
      if (auth.currentUser) {
        const uid = auth.currentUser.uid;
        const publicDocRef = doc(db, 'users', uid);
        const privateDocRef = doc(db, 'users', uid, 'private', 'data');
        await Promise.all([
          setDoc(publicDocRef, profilePublic, { merge: true }),
          setDoc(privateDocRef, profilePrivate, { merge: true }),
        ]);
      }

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
      <p className="text-[10px] font-extrabold text-gr/65 dark:text-white/35 uppercase tracking-[0.15em]">{label}</p>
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

      <PageHero
        eyebrow="Meu perfil"
        title={name || 'Meu Perfil'}
        description="Ajuste dados pessoais, foto, metas e badges com uma leitura rápida do seu estado atual."
        icon={User}
        metrics={[
          { icon: Star, label: 'Nível', value: experienceLevelLabel, helper: profileBadgeTitle },
          { icon: Heart, label: 'IMC', value: healthMetrics ? healthMetrics.bmi : '--', helper: healthMetrics ? healthMetrics.bmiCategory : 'Complete seus dados' },
          { icon: Award, label: 'Badges', value: `${unlockedBadgesCount}/${badgeStates.length}`, helper: 'missões desbloqueadas' },
          { icon: Target, label: 'Meta', value: weightGoal ? `${weightGoal}kg` : '--', helper: 'peso desejado' },
        ]}
      />

      {/* Main Card: Hero + Form + Metrics */}
      <div className={cn(glassCardClass, 'overflow-hidden rounded-[34px] p-0')}>
        <div className="relative overflow-hidden bg-[linear-gradient(145deg,#0a1021_0%,#0f1f33_48%,#132438_100%)] px-5 pb-5 pt-5 sm:px-6">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-gd to-gm opacity-70" />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-gd/12 via-transparent to-gm/10" />

          <div className="relative space-y-4">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="shrink-0 flex flex-col items-center gap-2.5">
                <div className="relative">
                  <div
                    className={cn(
                      'relative h-[92px] w-[92px] rounded-[32px] cursor-pointer',
                      !photoBase64 && 'flex items-center justify-center'
                    )}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className={cn('h-full w-full overflow-hidden rounded-[32px] border border-white/12 bg-gd/10 shadow-[0_20px_44px_rgba(0,0,0,0.24)]', !photoBase64 && 'flex items-center justify-center')}>
                      {photoBase64 ? (
                        <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-gd to-gm text-[1.7rem] font-black text-white">
                          {name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                      )}
                    </div>

                    {currentBadge && (
                      <div className="absolute -left-1 -top-1 flex h-7 w-7 items-center justify-center rounded-2xl border border-gd/30 bg-sb text-gd shadow-sm dark:bg-[#0f131c]">
                        <div className="h-3.5 w-3.5">
                          {currentBadge.icon('currentColor')}
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute -bottom-2 -right-1 flex h-9 w-9 items-center justify-center rounded-2xl border border-white/12 bg-gd text-white shadow-[0_12px_22px_rgba(37,99,235,0.28)] transition hover:opacity-95 active:scale-95"
                  >
                    <Camera size={14} />
                  </button>

                  {photoBase64 && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); playSound('UI'); setPhotoBase64(''); }}
                    className="absolute -right-1 -top-1 flex h-7 w-7 items-center justify-center rounded-2xl border border-red-400/30 bg-[#251217] text-red-300 shadow-md transition hover:bg-red-500 hover:text-white"
                    >
                      <Trash2 size={11} />
                    </button>
                  )}
                </div>

                {photoBase64.startsWith('data:') ? (
                  <button
                    type="button"
                    onClick={() => void handleSavePhotoOnly()}
                    disabled={isLoading}
                  className="inline-flex items-center gap-1 rounded-2xl bg-gd px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.18em] text-white shadow-[0_14px_24px_rgba(37,99,235,0.24)] disabled:opacity-60"
                  >
                    <Save size={10} />
                    Salvar foto
                  </button>
                ) : null}
                <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="relative flex min-h-[92px] items-center pr-12">
                  <div className="min-w-0 w-full flex flex-col items-start justify-center text-left">
                    <h1 className="line-clamp-2 text-[clamp(1.55rem,5vw,2.25rem)] font-black leading-tight text-white">
                      {name || 'Meu Perfil'}
                    </h1>
                    <p className="mt-1 line-clamp-1 text-[11px] font-bold text-gd">
                      {profileBadgeTitle}
                    </p>
                    <div className="mt-2 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.07] px-2.5 py-1.5">
                      <Star size={10} className="text-gd" />
                      <span className="text-[9px] font-black text-white/65 uppercase tracking-[0.16em] leading-none">
                        {experienceLevelLabel}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab?.('compartilhar')}
                    className="absolute right-0 top-0 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] text-white/60 transition hover:bg-white/[0.12] hover:text-white active:scale-95"
                  >
                    <Share2 size={17} />
                  </button>
                </div>
              </div>
            </div>

            {profileHighlights.length > 0 && (
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {profileHighlights.map((item) => (
                  <ProfileHighlightCard
                    key={item.label}
                    label={item.label}
                    value={item.value}
                    note={item.note}
                    valueClassName={item.valueClassName}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6">
        <SectionHeader icon={User} label="Editar Perfil" />
        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="space-y-3.5 border-b border-black/5 pb-5 dark:border-white/5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.18em] text-dk dark:text-white">Dados básicos</p>
                <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">Atualize nome, nascimento e medidas principais sem sair desta tela.</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5">Nome</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                className={profileFieldClass}
                placeholder="Seu nome"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5">Data de Nascimento</label>
              <DatePicker value={dob} onChange={setDob} className={profileFieldClass} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5 flex items-center gap-1">
                  <Ruler size={10} /> Altura (cm)
                </label>
                <input
                  type="text"
                  value={height}
                  onChange={e => setHeight(e.target.value.replace(/[^0-9.]/g, ''))}
                  className={profileFieldClass}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5 flex items-center gap-1">
                  <Scale size={10} /> Peso (kg)
                </label>
                <input
                  type="text"
                  value={weight}
                  onChange={e => setWeight(e.target.value.replace(/[^0-9.]/g, ''))}
                  className={profileFieldClass}
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5 flex items-center gap-1">
                <Target size={10} /> Meta de Peso (kg)
              </label>
              <input
                type="text"
                value={weightGoal}
                onChange={e => setWeightGoal(e.target.value.replace(/[^0-9.]/g, ''))}
                className={profileFieldClass}
                placeholder="Opcional"
              />
            </div>
          </div>

          <div className="space-y-3.5 border-b border-black/5 pb-5 dark:border-white/5">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-dk dark:text-white">Preferências de perfil</p>
              <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">Defina sexo biológico e nível atual para melhorar a leitura das métricas.</p>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 mb-2 ml-0.5">Sexo Biológico</p>
              <div className="grid grid-cols-3 gap-2 max-[360px]:grid-cols-2">
                {(['male', 'female', 'other'] as const).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={cn(
                      'min-h-[54px] min-w-0 rounded-[20px] border px-2 py-2.5 text-[11px] font-black leading-tight whitespace-normal break-words text-center transition-all sm:min-h-[52px] sm:px-3 sm:text-sm',
                      gender === g
                        ? 'bg-gd/10 border-gd text-gd'
                        : 'bg-white/60 dark:bg-white/[0.04] border-black/5 dark:border-white/8 text-gr hover:border-gd/25 hover:bg-gd/5 hover:text-gd dark:hover:text-white'
                    )}
                  >
                    {g === 'male' ? 'Masculino' : g === 'female' ? 'Feminino' : 'Outro'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 mb-2 ml-0.5">Nível de Experiência</p>
              <div className="grid grid-cols-3 gap-2 max-[360px]:grid-cols-2">
                {(['beginner', 'intermediate', 'advanced'] as const).map(lv => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => setExperienceLevel(lv)}
                    className={cn(
                      'min-h-[54px] min-w-0 rounded-[20px] border px-2 py-2.5 text-[11px] font-black leading-tight whitespace-normal break-words text-center transition-all sm:min-h-[52px] sm:px-3 sm:text-sm',
                      experienceLevel === lv
                        ? 'bg-gd/10 border-gd text-gd'
                        : 'bg-white/60 dark:bg-white/[0.04] border-black/5 dark:border-white/8 text-gr hover:border-gd/25 hover:bg-gd/5 hover:text-gd dark:hover:text-white'
                    )}
                  >
                    {lv === 'beginner' ? 'Iniciante' : lv === 'intermediate' ? 'Intermediário' : 'Avançado'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gd text-white rounded-[24px] font-black py-4 text-sm transition-all shadow-[0_22px_42px_rgba(37,99,235,0.24)] hover:opacity-90 hover:shadow-[0_26px_50px_rgba(37,99,235,0.32)] active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Save size={16} />
            {isLoading ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </form>
        </div>

        <div className="border-t border-black/5 dark:border-white/5 px-5 pb-5 pt-5 sm:px-6 sm:pb-6">
          {healthMetrics ? (
            <>
            <div className="flex items-center justify-between gap-3">
              <SectionHeader icon={Heart} label="Métricas de Saúde" iconColor="text-red-500" iconBg="bg-red-500/10" />
              <button
                type="button"
                onClick={() => setShowMetricsInfo(!showMetricsInfo)}
                className="-mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.04] text-gr/60 transition-colors hover:text-gd dark:bg-white/[0.04]"
              >
                <Info size={15} />
              </button>
            </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 mb-3">
            <div className="rounded-[24px] border border-gd/22 bg-gd/[0.07] p-4">
              <p className="text-[10px] font-black text-gd uppercase tracking-[0.18em] mb-2">Leitura do IMC</p>
              <p className={cn('text-[1.65rem] font-black leading-none', healthMetrics.bmiColor)}>{healthMetrics.bmi}</p>
              <p className={cn('mt-2 text-[11px] font-bold leading-relaxed', healthMetrics.bmiColor)}>{healthMetrics.bmiCategory}</p>
            </div>
            <div className="rounded-[24px] border border-black/5 bg-white/50 p-4 dark:border-white/8 dark:bg-white/[0.04]">
              <p className="text-[10px] font-black text-gr uppercase tracking-[0.18em] mb-2">Metabolismo basal</p>
              <p className="text-[1.65rem] font-black leading-none text-dk dark:text-white">{healthMetrics.bmr}</p>
              <p className="mt-2 text-[11px] font-medium leading-relaxed text-gr dark:text-white/50">Energia mínima diária em repouso.</p>
            </div>
            <div className="rounded-[24px] border border-black/5 bg-white/50 p-4 dark:border-white/8 dark:bg-white/[0.04]">
              <p className="text-[10px] font-black text-gr uppercase tracking-[0.18em] mb-2">Faixa atual</p>
              <p className="text-[1.65rem] font-black leading-none text-dk dark:text-white">{healthMetrics.age}</p>
              <p className="mt-2 text-[11px] font-medium leading-relaxed text-gr dark:text-white/50">Idade usada no cálculo metabólico.</p>
            </div>
          </div>

          <AnimatePresence>
            {showMetricsInfo && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-[11px] text-gr dark:text-white/40 leading-relaxed pt-3 border-t border-black/5 dark:border-white/5"
              >
                Sua TMB é a quantidade de calorias que seu corpo queima apenas para se manter vivo em repouso. O IMC é um indicador internacional de gordura corporal.
              </motion.p>
            )}
          </AnimatePresence>
            </>
          ) : (
            <>
          <SectionHeader icon={Heart} label="Métricas de Saúde" iconColor="text-red-500" iconBg="bg-red-500/10" />
          <div className="flex items-center gap-3 py-2">
            <Info size={16} className="text-gr/40 shrink-0" />
            <p className="text-xs text-gr dark:text-white/40">Complete seus dados acima para calcular IMC, TMB e idade.</p>
          </div>
            </>
          )}
        </div>
      </div>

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
              Sua assinatura esta ativa. Gerencie pagamento, periodo e status abaixo.
            </p>
          ) : (
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-black text-dk dark:text-white">Desbloqueie os recursos Pro</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/55">
                  O plano gratuito continua funcionando. O Premium amplia os limites das areas que ja existem no app.
                </p>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {[
                  'Temas premium e mais temas personalizados.',
                  'Mais treinos personalizados.',
                  'Mais refeicoes personalizadas por dia.',
                  'Templates premium de compartilhamento e remocao da marca quando disponivel.',
                ].map((feature) => (
                  <div
                    key={feature}
                    className="flex items-start gap-2 rounded-2xl border border-black/5 bg-black/[0.025] px-3 py-3 text-xs font-bold leading-relaxed text-gr dark:border-white/8 dark:bg-white/[0.03] dark:text-white/60"
                  >
                    <Check size={15} className="mt-0.5 shrink-0 text-emerald-500" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <button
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
                {isStartingCheckout ? 'Abrindo checkout...' : 'Assinar Premium'}
              </button>
            </div>
          )}
        </div>

        {isPro ? <BillingSettingsSection /> : null}
      </div>

      {/* Badges */}
      <div className={cn(glassCardClass, 'overflow-hidden rounded-[34px] p-0')}>
        <div className="flex items-start justify-between gap-3 border-b border-black/5 px-5 py-5 dark:border-white/5">
          <SectionHeader icon={Award} label="Badges de Missão" iconColor="text-amber-500" iconBg="bg-amber-500/10" />
          <span className="rounded-full border border-gd/25 bg-gd/10 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.14em] text-gd">
            {unlockedBadgesCount}/{badgeStates.length}
          </span>
        </div>
        <p className="px-5 pt-4 text-[11px] text-gr dark:text-white/55">
          Cada badge é desbloqueado pelo progresso das missões da página de Progresso (XP).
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
                  playSound('UI');
                  updateCustomization({ activeBadge: isActive ? '' : badge.id });
                }}
                className={cn(
                  'relative flex min-h-[132px] flex-col items-center justify-start rounded-[18px] border px-2.5 py-3 text-center transition-all duration-200',
                  badge.unlocked
                    ? isActive
                      ? 'bg-gd/10 border-gd shadow-sm scale-[1.02] z-10'
                      : 'bg-cr dark:bg-white/[0.04] border-transparent hover:border-gd/25 hover:bg-gd/5'
                    : 'bg-black/[0.03] dark:bg-white/[0.03] border-black/8 dark:border-white/10 opacity-80'
                )}
              >
                <div className="h-8 w-8 flex items-center justify-center">
                  {badge.icon(color)}
                </div>

                <span
                  className={cn(
                    'mt-2 line-clamp-2 min-h-[24px] text-[9px] font-black uppercase leading-tight tracking-tight',
                    badge.unlocked ? (isActive ? 'text-gd' : 'text-gr') : 'text-gr/75'
                  )}
                >
                  {badge.name}
                </span>

                <span className="mt-1 text-[8px] font-bold uppercase tracking-[0.12em] text-gr/75 dark:text-white/45">
                  Nível {badge.tier}
                </span>

                {badge.unlocked ? (
                  <span className="mt-1 line-clamp-2 text-[8px] font-medium leading-tight text-gd/80">
                    {badge.missionTitle}
                  </span>
                ) : (
                  <span className="mt-1 line-clamp-2 text-[8px] font-medium leading-tight text-gr/85 dark:text-white/45">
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
