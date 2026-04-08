import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Save, User, Share2, Ruler, Scale, Target, Heart, Info, X, Check, Award, Trash2, Star
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { useSoundContext } from '../context/SoundContext';
import { auth, updateProfile as updateFirebaseProfile, storage, storageRef, uploadBytes, getDownloadURL, db, doc, setDoc } from '../firebase';
import { cn, glassCardClass } from '../lib/utils';
import { BADGES } from '../constants';

const CROP_SIZE = 280;
const CROP_OUTPUT = 400;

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
  const [dragging, setDragging] = useState(false);
  const [lastPos, setLastPos] = useState({ x: 0, y: 0 });
  const [, setImgReady] = useState(false);
  const natRef = useRef<{ w: number; h: number } | null>(null);
  const baseRef = useRef(1);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new window.Image();
    img.onload = () => {
      natRef.current = { w: img.naturalWidth, h: img.naturalHeight };
      baseRef.current = Math.max(CROP_SIZE / img.naturalWidth, CROP_SIZE / img.naturalHeight);
      imgRef.current = img;
      setImgReady(true);
    };
    img.src = src;
  }, [src]);

  const getScaled = (z: number) => {
    const n = natRef.current;
    if (!n) return { w: CROP_SIZE, h: CROP_SIZE };
    return { w: n.w * baseRef.current * z, h: n.h * baseRef.current * z };
  };

  const clampOff = (ox: number, oy: number, z: number) => {
    const { w: sw, h: sh } = getScaled(z);
    const mx = Math.max(0, (sw - CROP_SIZE) / 2);
    const my = Math.max(0, (sh - CROP_SIZE) / 2);
    return { x: Math.max(-mx, Math.min(mx, ox)), y: Math.max(-my, Math.min(my, oy)) };
  };

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    setLastPos({ x: e.clientX, y: e.clientY });
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - lastPos.x;
    const dy = e.clientY - lastPos.y;
    setLastPos({ x: e.clientX, y: e.clientY });
    setOffset(p => clampOff(p.x + dx, p.y + dy, zoom));
  };

  const onUp = () => setDragging(false);

  const onZoom = (e: React.ChangeEvent<HTMLInputElement>) => {
    const z = parseFloat(e.target.value);
    setZoom(z);
    setOffset(p => clampOff(p.x, p.y, z));
  };

  const confirm = () => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const nat = natRef.current;
    if (!canvas || !img || !nat) return;
    canvas.width = CROP_OUTPUT;
    canvas.height = CROP_OUTPUT;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ts = baseRef.current * zoom;
    const cx = nat.w / 2 - offset.x / ts;
    const cy = nat.h / 2 - offset.y / ts;
    const half = (CROP_SIZE / 2) / ts;
    ctx.save();
    ctx.beginPath();
    ctx.arc(CROP_OUTPUT / 2, CROP_OUTPUT / 2, CROP_OUTPUT / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(img, cx - half, cy - half, half * 2, half * 2, 0, 0, CROP_OUTPUT, CROP_OUTPUT);
    ctx.restore();
    onConfirm(canvas.toDataURL('image/jpeg', 0.88));
  };

  const { w: sw, h: sh } = getScaled(zoom);
  const { x: ox, y: oy } = clampOff(offset.x, offset.y, zoom);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className={cn(glassCardClass, 'w-full max-w-xs p-6 space-y-5')}
      >
        <div className="flex items-center justify-between">
          <h3 className="text-base font-black text-dk dark:text-white">Ajustar Foto</h3>
          <button type="button" onClick={onCancel} className="rounded-xl p-1.5 text-gr transition hover:bg-cr dark:hover:bg-white/8 hover:text-dk dark:hover:text-white">
            <X size={16} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-4">
          <div
            className={cn('relative overflow-hidden rounded-full ring-4 ring-gd/40 shadow-2xl', dragging ? 'cursor-grabbing' : 'cursor-grab')}
            style={{ width: CROP_SIZE, height: CROP_SIZE }}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerLeave={onUp}
          >
            <img
              src={src}
              alt="Ajuste de foto"
              draggable={false}
              style={{
                position: 'absolute',
                width: sw,
                height: sh,
                left: CROP_SIZE / 2 - sw / 2 + ox,
                top: CROP_SIZE / 2 - sh / 2 + oy,
                userSelect: 'none',
                pointerEvents: 'none',
              }}
            />
          </div>

          <div className="w-full space-y-1.5">
            <p className="text-[10px] font-black uppercase tracking-widest text-gr text-center">Zoom</p>
            <input type="range" min="1" max="4" step="0.01" value={zoom} onChange={onZoom} className="w-full accent-gd" />
          </div>
          <p className="text-[10px] text-gr/60 text-center -mt-2">Arraste para reposicionar</p>
        </div>

        <div className="flex gap-3">
          <button type="button" onClick={onCancel} className="flex-1 py-3 rounded-2xl bg-cr dark:bg-white/5 text-sm font-bold text-gr transition hover:bg-cd">
            Cancelar
          </button>
          <button type="button" onClick={confirm} className="flex-1 py-3 rounded-2xl bg-gd text-white text-sm font-black transition hover:opacity-90 shadow-lg shadow-gd/25">
            Confirmar
          </button>
        </div>
        <canvas ref={canvasRef} className="hidden" aria-hidden="true" />
      </motion.div>
    </div>
  );
}

export function Perfil({ setActiveTab, onGoToSettings }: { setActiveTab?: (id: string) => void; onGoToSettings?: () => void }) {
  const { state, updateState, updateCustomization } = useAppContext();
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

  const handleSavePhotoOnly = async () => {
    if (!photoBase64.startsWith('data:') || !auth.currentUser) return;
    setIsLoading(true);
    setMessage('');
    setError('');
    try {
      const blob = dataURLToBlob(photoBase64);
      const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
      const photoRef = storageRef(storage, `profile-photos/${auth.currentUser.uid}.${ext}`);
      await uploadBytes(photoRef, blob);
      const url = await getDownloadURL(photoRef);
      await updateFirebaseProfile(auth.currentUser, { photoURL: url });
      setPhotoBase64(url);
      updateState({ photoURL: url });
      // Write directly to Firestore for immediate sync
      const publicDocRef = doc(db, 'users', auth.currentUser.uid);
      await setDoc(publicDocRef, { photoURL: url }, { merge: true });
      setMessage('Foto atualizada!');
      setTimeout(() => setMessage(''), 3000);
    } catch {
      setError('Erro ao salvar foto. Tente novamente.');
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
          const res = await fetch(photoBase64);
          const blob = await res.blob();
          const ext = (blob.type.split('/')[1] || 'jpg').replace('jpeg', 'jpg');
          const photoRef = storageRef(storage, `profile-photos/${auth.currentUser.uid}.${ext}`);
          await uploadBytes(photoRef, blob);
          finalPhotoURL = await getDownloadURL(photoRef);
          setPhotoBase64(finalPhotoURL);
        } catch {
          // Photo upload failed â€” keep existing photo, don't block profile save
          finalPhotoURL = state.photoURL;
        }
      } else if (!photoBase64.startsWith('data:')) {
        finalPhotoURL = photoBase64;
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
      <p className="text-[10px] font-extrabold text-gr/50 dark:text-white/25 uppercase tracking-[0.15em]">{label}</p>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="pb-20 space-y-4"
    >
      {cropSrc && (
        <ImageCropper
          src={cropSrc}
          onConfirm={(url) => { setPhotoBase64(url); setCropSrc(null); }}
          onCancel={() => setCropSrc(null)}
        />
      )}

      {/* Main Card: Hero + Form + Metrics */}
      <div className={cn(glassCardClass, 'overflow-hidden p-0')}>
        <div className="relative overflow-hidden bg-gradient-to-br from-[#0d1117] via-[#0f1623] to-[#0d1829] px-5 pt-5 pb-5">
          {/* glow orb */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gd/10 blur-3xl" />

          {/* Top row: avatar + info + share */}
          <div className="relative flex items-center gap-4">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div
                className={cn(
                  'w-[72px] h-[72px] rounded-full border-2 border-white/15 shadow-xl overflow-hidden relative bg-gp cursor-pointer',
                  !photoBase64 && 'flex items-center justify-center'
                )}
                onClick={() => fileInputRef.current?.click()}
              >
                {photoBase64 ? (
                  <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="text-gd text-2xl font-black">{name.charAt(0).toUpperCase()}</span>
                )}
                <div className="absolute inset-0 bg-black/55 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <Camera size={18} className="text-white" />
                </div>
              </div>

              {photoBase64 && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); playSound('UI'); setPhotoBase64(''); }}
                  className="absolute -top-1 -right-1 w-6 h-6 bg-white/10 border border-red-400/40 rounded-full flex items-center justify-center text-red-400 shadow-md hover:bg-red-500 hover:text-white transition-all z-10"
                >
                  <Trash2 size={11} />
                </button>
              )}

              {photoBase64.startsWith('data:') && (
                <button
                  type="button"
                  onClick={() => void handleSavePhotoOnly()}
                  disabled={isLoading}
                  className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 bg-gd text-white text-[9px] font-black uppercase tracking-widest rounded-full shadow-md disabled:opacity-60 z-20"
                >
                  <Save size={8} />
                  Salvar
                </button>
              )}
              <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
            </div>

            {/* Name + badge */}
            <div className="flex-1 min-w-0">
              <h2 className="font-serif text-xl font-black text-white leading-tight truncate">{name || 'Meu Perfil'}</h2>
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {currentBadgeId && (
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 bg-gd/20 border border-gd/30 rounded-full">
                    <span className="text-gd w-3 h-3 shrink-0 inline-flex items-center justify-center">
                      {BADGES.find(b => b.id === currentBadgeId)?.icon('currentColor')}
                    </span>
                    <span className="text-[9px] font-black text-gd uppercase tracking-widest leading-none">
                      {BADGES.find(b => b.id === currentBadgeId)?.name}
                    </span>
                  </div>
                )}
                <div className="px-2 py-0.5 rounded-full bg-white/8 border border-white/10 flex items-center gap-1">
                  <Star size={9} className="text-gd" />
                  <span className="text-[9px] font-bold text-white/60 uppercase tracking-tighter">
                    {experienceLevel === 'beginner' ? 'Iniciante' : experienceLevel === 'intermediate' ? 'IntermediÃ¡rio' : 'AvanÃ§ado'}
                  </span>
                </div>
              </div>
            </div>

            {/* Share button */}
            <button
              type="button"
              onClick={() => setActiveTab?.('compartilhar')}
              className="shrink-0 w-9 h-9 rounded-xl bg-white/8 border border-white/10 flex items-center justify-center text-white/50 hover:text-white hover:bg-white/15 transition-all"
            >
              <Share2 size={16} />
            </button>
          </div>

          {/* Health metric chips */}
          {healthMetrics && (
            <div className="relative mt-4 grid grid-cols-3 gap-2">
              <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8 text-center">
                <div className="text-[10px] font-black uppercase tracking-widest text-white/35 mb-0.5">IMC</div>
                <div className={cn('text-base font-black', healthMetrics.bmiColor)}>{healthMetrics.bmi}</div>
              </div>
              <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8 text-center">
                <div className="text-[10px] font-black uppercase tracking-widest text-white/35 mb-0.5">Idade</div>
                <div className="text-base font-black text-white">{healthMetrics.age}</div>
              </div>
              <div className="rounded-2xl bg-white/5 px-3 py-2.5 ring-1 ring-white/8 text-center">
                <div className="text-[10px] font-black uppercase tracking-widest text-white/35 mb-0.5">TMB</div>
                <div className="text-base font-black text-white">{healthMetrics.bmr}</div>
              </div>
            </div>
          )}
        </div>

        <div className="p-5">
        <SectionHeader icon={User} label="Editar Perfil" />
        <form onSubmit={handleSaveProfile} className="space-y-3.5">
          {/* Name */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5">Nome</label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-semibold text-sm outline-none text-dk dark:text-white placeholder:text-gr/40"
              placeholder="Seu nome"
              required
            />
          </div>

          {/* DOB */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5">Data de Nascimento</label>
            <DatePicker value={dob} onChange={setDob} className="w-full px-4 py-3 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-semibold text-sm" />
          </div>

          {/* Height + Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5 flex items-center gap-1">
                <Ruler size={10} /> Altura (cm)
              </label>
              <input
                type="text"
                value={height}
                onChange={e => setHeight(e.target.value.replace(/[^0-9.]/g, ''))}
                className="w-full px-4 py-3 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-semibold text-sm outline-none text-dk dark:text-white"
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
                className="w-full px-4 py-3 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-semibold text-sm outline-none text-dk dark:text-white"
                required
              />
            </div>
          </div>

          {/* Weight goal */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 ml-0.5 flex items-center gap-1">
              <Target size={10} /> Meta de Peso (kg)
            </label>
            <input
              type="text"
              value={weightGoal}
              onChange={e => setWeightGoal(e.target.value.replace(/[^0-9.]/g, ''))}
              className="w-full px-4 py-3 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-semibold text-sm outline-none text-dk dark:text-white"
              placeholder="Opcional"
            />
          </div>

          {/* Gender */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 mb-2 ml-0.5">Sexo BiolÃ³gico</p>
            <div className="grid grid-cols-3 gap-2">
              {(['male', 'female', 'other'] as const).map(g => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setGender(g)}
                  className={cn(
                    'py-2.5 rounded-xl border-2 font-bold text-xs transition-all',
                    gender === g ? 'bg-gp border-gd text-gd' : 'bg-cr dark:bg-white/5 border-transparent text-gr hover:bg-cd'
                  )}
                >
                  {g === 'male' ? 'Masculino' : g === 'female' ? 'Feminino' : 'Outro'}
                </button>
              ))}
            </div>
          </div>

          {/* Experience level */}
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-gr/60 dark:text-white/30 mb-2 ml-0.5">NÃ­vel de ExperiÃªncia</p>
            <div className="grid grid-cols-3 gap-2">
              {(['beginner', 'intermediate', 'advanced'] as const).map(lv => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setExperienceLevel(lv)}
                  className={cn(
                    'py-2.5 rounded-xl border-2 font-bold text-xs transition-all',
                    experienceLevel === lv ? 'bg-gp border-gd text-gd' : 'bg-cr dark:bg-white/5 border-transparent text-gr hover:bg-cd'
                  )}
                >
                  {lv === 'beginner' ? 'Iniciante' : lv === 'intermediate' ? 'IntermediÃ¡rio' : 'AvanÃ§ado'}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-gd hover:bg-gm text-white rounded-2xl font-black py-3.5 text-sm transition-all shadow-lg shadow-gd/20 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Save size={16} />
            {isLoading ? 'Salvando...' : 'Salvar AlteraÃ§Ãµes'}
          </button>
        </form>
        </div>

        <div className="border-t border-black/5 dark:border-white/5 px-5 pb-5 pt-5">
          {healthMetrics ? (
            <>
            <SectionHeader icon={Heart} label="MÃ©tricas de SaÃºde" iconColor="text-red-500" iconBg="bg-red-500/10" />
            <button
              onClick={() => setShowMetricsInfo(!showMetricsInfo)}
              className="text-gr/50 hover:text-gd transition-colors -mt-4"
            >
              <Info size={15} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-3">
            <div className="p-3 rounded-2xl bg-gp/40 border border-gd/15 text-center">
              <p className="text-[9px] font-black text-gd uppercase tracking-widest mb-0.5">IMC</p>
              <p className={cn('text-xl font-black', healthMetrics.bmiColor)}>{healthMetrics.bmi}</p>
              <p className={cn('text-[9px] font-bold mt-0.5 leading-tight', healthMetrics.bmiColor)}>{healthMetrics.bmiCategory}</p>
            </div>
            <div className="p-3 rounded-2xl bg-cr dark:bg-white/5 border border-gl/10 text-center">
              <p className="text-[9px] font-black text-gr uppercase tracking-widest mb-0.5">TMB</p>
              <p className="text-xl font-black text-dk dark:text-white">{healthMetrics.bmr}</p>
              <p className="text-[9px] font-bold text-gr mt-0.5">kcal/dia</p>
            </div>
            <div className="p-3 rounded-2xl bg-cr dark:bg-white/5 border border-gl/10 text-center">
              <p className="text-[9px] font-black text-gr uppercase tracking-widest mb-0.5">Idade</p>
              <p className="text-xl font-black text-dk dark:text-white">{healthMetrics.age}</p>
              <p className="text-[9px] font-bold text-gr mt-0.5">anos</p>
            </div>
          </div>

          <AnimatePresence>
            {showMetricsInfo && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="text-[11px] text-gr dark:text-white/40 leading-relaxed pt-2 border-t border-black/5 dark:border-white/5"
              >
                Sua TMB Ã© a quantidade de calorias que seu corpo queima apenas para se manter vivo em repouso. O IMC Ã© um indicador internacional de gordura corporal.
              </motion.p>
            )}
          </AnimatePresence>
            </>
          ) : (
            <>
          <SectionHeader icon={Heart} label="MÃ©tricas de SaÃºde" iconColor="text-red-500" iconBg="bg-red-500/10" />
          <div className="flex items-center gap-3 py-2">
            <Info size={16} className="text-gr/40 shrink-0" />
            <p className="text-xs text-gr dark:text-white/40">Complete seus dados acima para calcular IMC, TMB e idade.</p>
          </div>
            </>
          )}
        </div>
      </div>

      {/* â”€â”€ Badges â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
      <div className={cn(glassCardClass, 'p-5')}>
        <SectionHeader icon={Award} label="Badge Ativo" iconColor="text-amber-500" iconBg="bg-amber-500/10" />
        <div className="grid grid-cols-4 gap-2.5">
          {BADGES.map((badge) => {
            const isActive = currentBadgeId === badge.id;
            return (
              <button
                key={badge.id}
                onClick={() => { playSound('UI'); updateCustomization({ activeBadge: isActive ? '' : badge.id }); }}
                className={cn(
                  'flex flex-col items-center justify-center py-3 px-1 transition-all duration-200 relative rounded-[18px] border-2',
                  isActive
                    ? 'bg-gp border-gd shadow-md scale-[1.04] z-10'
                    : 'bg-cr dark:bg-white/5 border-transparent hover:border-gd/30 hover:bg-cd'
                )}
              >
                <div className="w-8 h-8 flex items-center justify-center">
                  {badge.icon(isActive ? 'var(--theme-gd)' : (state.settings?.theme === 'dark' ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.25)'))}
                </div>
                <span className={cn(
                  'mt-1.5 text-[8px] font-black uppercase tracking-tight text-center leading-none',
                  isActive ? 'text-gd' : 'text-gr'
                )}>
                  {badge.name}
                </span>
                {isActive && (
                  <div className="absolute top-1.5 right-1.5 w-4 h-4 bg-gd text-white rounded-full flex items-center justify-center shadow-sm">
                    <Check size={8} strokeWidth={4} />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* â”€â”€ Toast â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */}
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
