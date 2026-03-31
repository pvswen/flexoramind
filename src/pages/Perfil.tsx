import React, { useState, useRef, useMemo, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Save, LogOut, Settings, User, Share2, AlertCircle, Trash2, Scale, Ruler, Target, Heart, Info, ChevronRight, X, Check, Star, Palette, Award, Music } from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { useSoundContext } from '../context/SoundContext';
import { auth, updateProfile as updateFirebaseProfile } from '../firebase';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import Cropper from 'react-easy-crop';
import { THEMES, BADGES } from '../constants';

export function Perfil({ onGoToSettings, setActiveTab }: { onGoToSettings?: () => void, setActiveTab?: (id: string) => void }) {
  const { state, updateState, updateCustomization, logout } = useAppContext();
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
  
  // Cropper state
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [showCropper, setShowCropper] = useState(false);
  const [imageToCrop, setImageToCrop] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const healthMetrics = useMemo(() => {
    const rawH = parseFloat(height.replace(',', '.'));
    const w = parseFloat(weight.replace(',', '.'));
    if (isNaN(rawH) || isNaN(w) || rawH === 0) return null;

    // Auto-detect if height is in meters (e.g. 1.75) or cm (e.g. 175)
    const h = rawH > 3 ? rawH / 100 : rawH;
    const bmi = w / (h * h);
    let bmiCategory = '';
    let bmiColor = '';

    if (bmi < 18.5) { bmiCategory = 'Abaixo do peso'; bmiColor = 'text-blue-500'; }
    else if (bmi < 25) { bmiCategory = 'Peso normal'; bmiColor = 'text-gd'; }
    else if (bmi < 30) { bmiCategory = 'Sobrepeso'; bmiColor = 'text-orange-500'; }
    else { bmiCategory = 'Obesidade'; bmiColor = 'text-red-500'; }

    // Age calculation
    if (!dob) return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: 0, age: 0 };
    
    const birthDate = new Date(dob);
    if (isNaN(birthDate.getTime())) return { bmi: bmi.toFixed(1), bmiCategory, bmiColor, bmr: 0, age: 0 };
    
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;

    // BMR (Mifflin-St Jeor)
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
        setImageToCrop(reader.result as string);
        setShowCropper(true);
      };
      reader.readAsDataURL(file);
    }
    // Reset input so the same file can be selected again if needed
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const createCroppedImage = async () => {
    if (!imageToCrop || !croppedAreaPixels) return;

    const img = new Image();
    img.src = imageToCrop;
    await new Promise((resolve) => (img.onload = resolve));

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return;

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      img,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    const MAX_SIZE = 400;
    if (canvas.width > MAX_SIZE || canvas.height > MAX_SIZE) {
      const resizedCanvas = document.createElement('canvas');
      const resizedCtx = resizedCanvas.getContext('2d');
      if (resizedCtx) {
        let newWidth = canvas.width;
        let newHeight = canvas.height;
        if (newWidth > newHeight) {
          newHeight *= MAX_SIZE / newWidth;
          newWidth = MAX_SIZE;
        } else {
          newWidth *= MAX_SIZE / newHeight;
          newHeight = MAX_SIZE;
        }
        resizedCanvas.width = newWidth;
        resizedCanvas.height = newHeight;
        resizedCtx.drawImage(canvas, 0, 0, newWidth, newHeight);
        setPhotoBase64(resizedCanvas.toDataURL('image/jpeg', 0.8));
      } else {
        setPhotoBase64(canvas.toDataURL('image/jpeg', 0.8));
      }
    } else {
      setPhotoBase64(canvas.toDataURL('image/jpeg', 0.8));
    }

    setShowCropper(false);
    setImageToCrop(null);
  };

  const handleNumberChange = (setter: (val: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/[^0-9.,]/g, '');
    val = val.replace(',', '.');
    const parts = val.split('.');
    if (parts.length > 2) {
      val = parts[0] + '.' + parts.slice(1).join('');
    }
    setter(val);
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

      if (auth.currentUser) {
        await updateFirebaseProfile(auth.currentUser, {
          displayName: name,
          photoURL: photoBase64 || null
        });
      }

      updateState({
        name,
        dob,
        height: h,
        weight: w,
        weightGoal: isNaN(wg) ? undefined : wg,
        gender,
        experienceLevel,
        photoURL: photoBase64 || ''
      });

      setMessage('Perfil atualizado com sucesso!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err: any) {
      console.error('Profile update error:', err);
      let friendlyMessage = 'Erro ao atualizar perfil. Tente novamente.';
      
      if (err.code === 'auth/invalid-profile-attribute') {
        friendlyMessage = 'A foto de perfil é muito grande ou inválida. Tente usar uma imagem menor.';
      } else if (err.code === 'auth/network-request-failed') {
        friendlyMessage = 'Erro de conexão. Verifique sua internet.';
      }
      
      setError(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="max-w-4xl lg:max-w-none mx-auto lg:mx-0 space-y-6 pb-20 px-4 sm:px-6 lg:px-4"
    >
      {/* Header Actions */}
      <div className={cn(glassCardClass, "p-4 flex items-center justify-between")}>
        <div className="flex items-center gap-3">
          <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center bg-gp text-gd")}>
            <User size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-dk dark:text-white">Meu Perfil</h1>
          </div>
        </div>

      </div>

      <AnimatePresence>
        {message && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={cn("p-4 text-white rounded-2xl font-bold text-center shadow-lg bg-gd shadow-gd/20")}
          >
            {message}
          </motion.div>
        )}
        
        {error && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="p-4 bg-red-500 text-white rounded-2xl font-bold text-center shadow-lg shadow-red-500/20"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className={cn(glassCardClass, "p-6 sm:p-8")}>
            <form onSubmit={handleSaveProfile} className="space-y-8">
              {/* Photo Section */}
              <div className="flex flex-col sm:flex-row items-center gap-6">
                <div className="relative group shrink-0">
                  <div 
                    className={cn("w-28 h-28 rounded-full bg-cr dark:bg-black/20 border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer transition-colors relative shadow-inner border-gl/40 hover:border-gd")}
                    onClick={() => {
                      playSound('UI');
                      fileInputRef.current?.click();
                    }}
                  >
                    {photoBase64 ? (
                      <img src={photoBase64} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      <Camera className={cn("transition-colors text-gr group-hover:text-gd")} size={32} />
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
                        playSound('UI');
                        setPhotoBase64('');
                      }}
                      className="absolute -top-2 -right-2 p-2 bg-red-500 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors z-10"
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
                <div className="text-center sm:text-left">
                  <h3 className="font-bold text-dk dark:text-white text-xl">Foto de Perfil</h3>
                  <p className="text-sm text-gr">Personalize sua identidade visual no app.</p>
                </div>
              </div>

              {/* Form Grid */}
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 text-gm")}>Nome Completo</label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gr" size={18} />
                    <input 
                      type="text" 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      className={cn("w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-transparent bg-cr dark:bg-black/20 outline-none transition-all font-bold text-sm focus:border-gd focus:bg-cd")}
                      required 
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 text-gm")}>Nascimento</label>
                  <DatePicker 
                    value={dob} 
                    onChange={setDob} 
                    className={cn("w-full p-3.5 rounded-2xl border-2 border-transparent bg-cr dark:bg-black/20 outline-none transition-all font-bold text-sm text-dk dark:text-white focus:border-gd focus:bg-cd")}
                  />
                </div>
                <div className="space-y-2">
                  <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 flex items-center gap-2 text-gm")}>
                    <Ruler size={12} /> Altura (cm)
                  </label>
                  <input 
                    type="text" 
                    inputMode="decimal"
                    value={height} 
                    onChange={handleNumberChange(setHeight)} 
                    className={cn("w-full p-3.5 rounded-2xl border-2 border-transparent bg-cr dark:bg-black/20 outline-none transition-all font-bold text-sm focus:border-gd focus:bg-cd")}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 flex items-center gap-2 text-gm")}>
                    <Scale size={12} /> Peso Atual (kg)
                  </label>
                  <input 
                    type="text" 
                    inputMode="decimal"
                    value={weight} 
                    onChange={handleNumberChange(setWeight)} 
                    className={cn("w-full p-3.5 rounded-2xl border-2 border-transparent bg-cr dark:bg-black/20 outline-none transition-all font-bold text-sm focus:border-gd focus:bg-cd")}
                    required 
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 flex items-center gap-2 text-gm")}>
                    <Target size={12} /> Meta de Peso (kg)
                  </label>
                  <input 
                    type="text" 
                    inputMode="decimal"
                    value={weightGoal} 
                    onChange={handleNumberChange(setWeightGoal)} 
                    className={cn("w-full p-3.5 rounded-2xl border-2 border-transparent bg-cr dark:bg-black/20 outline-none transition-all font-bold text-sm focus:border-gd focus:bg-cd")}
                    placeholder="Ex: 75"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 text-gm")}>Gênero</label>
                <div className="grid grid-cols-3 gap-3">
                  {(['male', 'female', 'other'] as const).map(g => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => {
                        playSound('UI');
                        setGender(g);
                      }}
                      className={cn(
                        "p-3.5 rounded-2xl border-2 font-bold text-xs transition-all flex items-center justify-center",
                        gender === g 
                          ? "bg-gp border-gd text-gd shadow-sm"
                          : "bg-cr dark:bg-black/20 border-transparent text-gr hover:bg-cd"
                      )}
                    >
                      {g === 'male' ? 'Masculino' : g === 'female' ? 'Feminino' : 'Outro'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className={cn("text-[10px] font-bold uppercase tracking-[2px] ml-1 text-gm")}>Nível de Experiência</label>
                  <span className="text-[9px] font-bold text-gr italic">* Aplica-se apenas ao Modo Físico</span>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {(['beginner', 'intermediate', 'advanced'] as const).map(level => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => {
                        playSound('UI');
                        setExperienceLevel(level);
                      }}
                      className={cn(
                        "p-3.5 rounded-2xl border-2 font-bold text-xs transition-all flex items-center justify-center",
                        experienceLevel === level 
                          ? "bg-gp border-gd text-gd shadow-sm"
                          : "bg-cr dark:bg-black/20 border-transparent text-gr hover:bg-cd"
                      )}
                    >
                      {level === 'beginner' ? 'Iniciante' : level === 'intermediate' ? 'Intermediário' : 'Avançado'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className={cn("w-full text-white rounded-2xl font-bold py-4 transition-all shadow-lg disabled:opacity-50 flex items-center justify-center gap-3 text-sm bg-gd hover:bg-gm shadow-gd/20")}
                >
                  <Save size={20} />
                  {isLoading ? 'Salvando...' : 'Salvar Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar Metrics */}
        <div className="space-y-6">
          {/* Health Summary Card */}
          <div className={cn(glassCardClass, "p-6 space-y-6")}>
            <div className="flex items-center justify-between">
              <div className={cn("text-[10px] font-bold tracking-[2.5px] uppercase flex items-center gap-2 text-gm")}>
                <Heart size={14} className="text-red-500" /> Saúde
              </div>
              <button 
                onClick={() => {
                  playSound('UI');
                  setShowMetricsInfo(!showMetricsInfo);
                }}
                className="text-gr hover:text-gd transition-colors"
              >
                <Info size={16} />
              </button>
            </div>

            {healthMetrics ? (
              <div className="space-y-6">
                <div className={cn("text-center p-4 rounded-2xl border bg-cr border-gl/5")}>
                  <p className="text-[10px] font-bold text-gr uppercase tracking-widest mb-1">Seu IMC</p>
                  <p className={cn("text-4xl font-black mb-1", healthMetrics.bmiColor)}>
                    {healthMetrics.bmi}
                  </p>
                  <p className={cn("text-xs font-bold uppercase tracking-wider", healthMetrics.bmiColor)}>
                    {healthMetrics.bmiCategory}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className={cn("p-4 rounded-2xl border bg-cr border-gl/5")}>
                    <p className="text-[9px] font-bold text-gr uppercase tracking-widest mb-1">TMB</p>
                    <p className="text-lg font-bold text-dk dark:text-white">{healthMetrics.bmr}</p>
                    <p className="text-[9px] text-gr font-bold uppercase">kcal/dia</p>
                  </div>
                  <div className={cn("p-4 rounded-2xl border bg-cr border-gl/5")}>
                    <p className="text-[9px] font-bold text-gr uppercase tracking-widest mb-1">Idade</p>
                    <p className="text-lg font-bold text-dk dark:text-white">{healthMetrics.age}</p>
                    <p className="text-[9px] text-gr font-bold uppercase">Anos</p>
                  </div>
                </div>

                <AnimatePresence>
                  {showMetricsInfo && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className={cn("p-4 rounded-2xl text-[11px] font-medium leading-relaxed bg-gp text-gd")}>
                        <strong>TMB (Taxa Metabólica Basal):</strong> Calorias que seu corpo queima em repouso absoluto.<br /><br />
                        <strong>IMC:</strong> Índice de Massa Corporal, uma medida de gordura corporal baseada na altura e no peso.
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <p className="text-xs text-gr text-center py-10 italic">Preencha seus dados para ver suas métricas.</p>
            )}
          </div>

          {/* Share Card */}
          <div className={cn("rounded-3xl p-6 shadow-lg text-white space-y-4 relative overflow-hidden group bg-gd shadow-gd/20")}>
            <div className="absolute -right-4 -bottom-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
              <Share2 size={120} />
            </div>
            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-1">Evolução</h3>
              <p className="text-xs text-white/80 mb-6 font-medium">Compartilhe seu progresso e inspire sua comunidade!</p>
              <button 
                onClick={() => {
                  playSound('UI');
                  setActiveTab?.('compartilhar');
                }}
                className={cn("w-full py-3 bg-white font-bold rounded-xl text-xs transition-all flex items-center justify-center gap-2 text-gd hover:bg-gp")}
              >
                <Share2 size={14} /> Gerar Card
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cropper Modal */}
      <AnimatePresence>
        {showCropper && imageToCrop && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-sb rounded-3xl overflow-hidden w-full max-w-md shadow-2xl flex flex-col"
            >
              <div className="p-4 border-b border-gl/20 flex justify-between items-center">
                <h3 className="font-bold text-dk dark:text-white">Ajustar Foto</h3>
                <button 
                  onClick={() => {
                    playSound('UI');
                    setShowCropper(false);
                    setImageToCrop(null);
                  }}
                  className="p-2 text-gr hover:text-red-500 transition-colors rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                >
                  <X size={20} />
                </button>
              </div>
              
              <div className="relative w-full h-64 sm:h-80 bg-black/5">
                <Cropper
                  image={imageToCrop}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  cropShape="round"
                  showGrid={false}
                  onCropChange={setCrop}
                  onCropComplete={onCropComplete}
                  onZoomChange={setZoom}
                />
              </div>
              
              <div className="p-4 space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-gr">Zoom</span>
                  <input
                    type="range"
                    value={zoom}
                    min={1}
                    max={3}
                    step={0.1}
                    aria-labelledby="Zoom"
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="flex-1 h-2 bg-gl/20 rounded-lg appearance-none cursor-pointer accent-gd"
                  />
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={() => {
                      playSound('UI');
                      setShowCropper(false);
                      setImageToCrop(null);
                    }}
                    className="flex-1 py-3 rounded-xl font-bold text-sm text-gr border-2 border-gl/20 hover:bg-gl/10 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={() => {
                      playSound('SUCCESS');
                      createCroppedImage();
                    }}
                    className="flex-1 py-3 rounded-xl font-bold text-sm text-white bg-gd hover:bg-gm transition-colors flex items-center justify-center gap-2"
                  >
                    <Check size={18} />
                    Confirmar
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
