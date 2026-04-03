import React, { useState, useRef, useMemo, useCallback } from 'react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, Save, User, Share2, Ruler, Scale, Target, Heart, Info, X, Check, Award, Sparkles, Trash2, ShieldCheck, Star
} from 'lucide-react';
import { DatePicker } from '../components/DatePicker';
import { useSoundContext } from '../context/SoundContext';
import { auth, updateProfile as updateFirebaseProfile } from '../firebase';
import { cn, glassCardClass } from '../lib/utils';
import { BADGES } from '../constants';

export function Perfil({ setActiveTab }: { setActiveTab?: (id: string) => void }) {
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
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentBadgeId = state.customization?.activeBadge || '';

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
        setPhotoBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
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
      setError('Erro ao atualizar perfil. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="max-w-6xl mx-auto space-y-8 pb-32"
    >
      {/* Header Visual: Identidade Visual Card */}
      <div className={cn(glassCardClass, "relative overflow-hidden group border-b-4 border-b-gd")}>
        <div className="absolute top-0 right-0 p-8 opacity-5">
          <ShieldCheck size={180} />
        </div>
        
        <div className="p-8 sm:p-10 flex flex-col lg:flex-row items-center gap-8 relative z-10">
          <div className="relative group/photo shrink-0">
            <div 
              className={cn(
                "w-36 h-36 rounded-full border-4 border-white dark:border-white/10 shadow-2xl overflow-hidden relative bg-gp cursor-pointer transition-transform hover:scale-105 ring-4 ring-transparent hover:ring-gd/20",
                !photoBase64 && "flex items-center justify-center"
              )}
              onClick={() => fileInputRef.current?.click()}
            >
              {photoBase64 ? (
                <img src={photoBase64} alt="Avatar" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <div className="text-gd text-4xl font-black">
                  {name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover/photo:opacity-100 transition-opacity">
                <Camera size={26} className="text-white mb-1" />
                <span className="text-[10px] text-white font-black uppercase tracking-widest">Alterar Foto</span>
              </div>
            </div>
            
            {/* Remove Photo Button */}
            {photoBase64 && (
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  playSound('UI');
                  setPhotoBase64('');
                }}
                className="absolute -top-1 -right-1 w-9 h-9 bg-white dark:bg-dk border-2 border-red-500/20 rounded-full flex items-center justify-center text-red-500 shadow-xl hover:bg-red-500 hover:text-white transition-all transform hover:scale-110 z-20"
                title="Remover foto"
              >
                <Trash2 size={18} />
              </button>
            )}
            
            <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} accept="image/*" className="hidden" />
          </div>

          <div className="text-center lg:text-left flex flex-col gap-3">
            <div className="flex flex-col gap-2 items-center lg:items-start w-full">
              <h1 className="text-3xl sm:text-4xl font-black text-dk dark:text-white tracking-tight leading-tight flex items-center flex-wrap justify-center lg:justify-start">
                {name}
                {currentBadgeId && (
                  <span className="text-gd w-7 h-7 sm:w-9 sm:h-9 ml-2 sm:ml-3 animate-in zoom-in duration-500 inline-flex items-center justify-center shrink-0">
                    {BADGES.find(b => b.id === currentBadgeId)?.icon('currentColor')}
                  </span>
                )}
              </h1>
              
              {currentBadgeId && (
                <div className="px-3 py-1 bg-gd/10 border border-gd/20 rounded-full flex items-center gap-2 animate-in slide-in-from-left duration-500 w-fit">
                  <span className="text-[10px] font-black text-gd uppercase tracking-widest leading-none">
                    {BADGES.find(b => b.id === currentBadgeId)?.name}
                  </span>
                </div>
              )}
            </div>

            <p className="text-gr font-medium max-w-md">Gerencie sua identidade visual, conquistas e métricas essenciais de saúde.</p>
            
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <div className="px-3 py-1.5 rounded-xl bg-cr dark:bg-white/5 border border-gl/10 flex items-center gap-2">
                <Star size={14} className="text-gd" />
                <span className="text-xs font-bold text-gr uppercase tracking-tighter">
                  {experienceLevel === 'beginner' ? 'Iniciante' : experienceLevel === 'intermediate' ? 'Intermediário' : 'Avançado'}
                </span>
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-cr dark:bg-white/5 border border-gl/10 flex items-center gap-2">
                <Heart size={14} className="text-red-500" />
                <span className="text-xs font-bold text-gr uppercase tracking-tighter">
                  {healthMetrics?.bmiCategory || 'Métricas pendentes'}
                </span>
              </div>
            </div>
          </div>

          <div className="lg:ml-auto space-y-3">
            <button
              onClick={() => setActiveTab?.('compartilhar')}
              className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-white/10 hover:bg-gd hover:text-white transition-all rounded-2xl font-bold text-sm shadow-sm group/btn"
            >
              <Share2 size={18} className="text-gd group-hover/btn:text-white" />
              Compartilhar Evolução
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Left Column: Form & Badges */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Badge Selection Grid */}
          <div className={cn(glassCardClass, "p-8 space-y-8")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gp flex items-center justify-center text-gd shadow-sm shadow-gd/20">
                  <Award size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-dk dark:text-white">Badges de Identidade</h2>
                  <p className="text-sm text-gr">Sua conquista ativa aparece para toda a comunidade.</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-4">
              {BADGES.map((badge) => {
                const isActive = currentBadgeId === badge.id;
                return (
                  <button
                    key={badge.id}
                    onClick={() => {
                      playSound('UI');
                      updateCustomization({ activeBadge: isActive ? '' : badge.id });
                    }}
                    className={cn(
                      "flex flex-col items-center justify-center p-4 transition-all duration-300 relative group min-h-[110px] rounded-[24px] border-2",
                      isActive 
                        ? "bg-gp border-gd shadow-xl scale-[1.05] z-10" 
                        : "bg-cr dark:bg-white/5 border-transparent hover:border-gd/30 hover:bg-cd"
                    )}
                  >
                    <div className="w-10 h-10 transition-transform duration-300 group-hover:scale-110 relative z-10 flex items-center justify-center">
                      {badge.icon(isActive ? 'var(--theme-gd)' : (state.settings?.theme === 'dark' ? 'rgba(255,255,255,0.4)' : 'rgba(0,0,0,0.3)'))}
                    </div>
                    <span className={cn(
                      "mt-3 text-[9px] font-black uppercase tracking-tighter text-center leading-none transition-colors",
                      isActive ? "text-gd" : "text-gr group-hover:text-dk dark:group-hover:text-white"
                    )}>
                      {badge.name}
                    </span>
                    {isActive && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-gd text-white rounded-full flex items-center justify-center shadow-md animate-in zoom-in duration-200">
                        <Check size={10} strokeWidth={4} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Personal Data Form */}
          <div className={cn(glassCardClass, "p-8 space-y-8")}>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gp flex items-center justify-center text-gd">
                <User size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-dk dark:text-white">Dados Pessoais</h2>
                <p className="text-sm text-gr">Mantenha suas informações básicas atualizadas.</p>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gm">Nome Completo</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} className="w-full px-5 py-4 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-bold text-sm" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 text-gm">Data de Nascimento</label>
                  <DatePicker value={dob} onChange={setDob} className="w-full px-5 py-4 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-bold text-sm" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 flex items-center gap-2 text-gm"><Ruler size={12} /> Altura (cm)</label>
                  <input type="text" value={height} onChange={e => setHeight(e.target.value.replace(/[^0-9.]/g, ''))} className="w-full px-5 py-4 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-bold text-sm" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 flex items-center gap-2 text-gm"><Scale size={12} /> Peso Atual (kg)</label>
                  <input type="text" value={weight} onChange={e => setWeight(e.target.value.replace(/[^0-9.]/g, ''))} className="w-full px-5 py-4 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-bold text-sm" required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest ml-1 flex items-center gap-2 text-gm"><Target size={12} /> Meta de Peso (kg)</label>
                  <input type="text" value={weightGoal} onChange={e => setWeightGoal(e.target.value.replace(/[^0-9.]/g, ''))} className="w-full px-5 py-4 rounded-2xl bg-cr dark:bg-white/5 border-2 border-transparent focus:border-gd transition-all font-bold text-sm" placeholder="Opcional" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 pt-4">
                {(['male', 'female', 'other'] as const).map(g => (
                  <button key={g} type="button" onClick={() => setGender(g)} className={cn("p-4 rounded-2xl border-2 font-bold text-xs transition-all", gender === g ? "bg-gp border-gd text-gd shadow-sm" : "bg-cr dark:bg-white/5 border-transparent text-gr hover:bg-cd")}>
                    {g === 'male' ? 'Masculino' : g === 'female' ? 'Feminino' : 'Outro'}
                  </button>
                ))}
              </div>

              <div className="pt-6">
                <button type="submit" disabled={isLoading} className="w-full bg-gd hover:bg-gm text-white rounded-2xl font-black py-4 transition-all shadow-xl shadow-gd/20 flex items-center justify-center gap-3">
                  <Save size={20} />
                  {isLoading ? 'Salvando...' : 'Salvar Todas as Alterações'}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Health & Stats */}
        <div className="lg:col-span-4 space-y-8">
          <div className={cn(glassCardClass, "p-8 space-y-8 relative overflow-hidden")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart size={20} className="text-red-500" />
                <h2 className="text-lg font-bold text-dk dark:text-white">Métricas de Saúde</h2>
              </div>
              <button onClick={() => setShowMetricsInfo(!showMetricsInfo)} className="text-gr hover:text-gd transition-colors"><Info size={18} /></button>
            </div>

            {healthMetrics ? (
              <div className="space-y-8">
                <div className="text-center p-8 rounded-3xl bg-gp/30 border border-gd/20">
                  <p className="text-[10px] font-black text-gd uppercase tracking-[3px] mb-2">Seu IMC Atual</p>
                  <p className={cn("text-6xl font-black mb-2", healthMetrics.bmiColor)}>{healthMetrics.bmi}</p>
                  <div className={cn("inline-block px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-white dark:bg-black/20", healthMetrics.bmiColor)}>
                    {healthMetrics.bmiCategory}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 rounded-[24px] bg-cr dark:bg-white/5 border border-gl/10 group hover:border-gd/50 transition-colors">
                    <p className="text-[10px] font-black text-gr uppercase tracking-tighter mb-1">TMB</p>
                    <p className="text-2xl font-black text-dk dark:text-white">{healthMetrics.bmr}</p>
                    <p className="text-[10px] text-gr font-bold uppercase tracking-tight">Kcal / Dia</p>
                  </div>
                  <div className="p-5 rounded-[24px] bg-cr dark:bg-white/5 border border-gl/10 group hover:border-gd/50 transition-colors">
                    <p className="text-[10px] font-black text-gr uppercase tracking-tighter mb-1">Idade</p>
                    <p className="text-2xl font-black text-dk dark:text-white">{healthMetrics.age}</p>
                    <p className="text-[10px] text-gr font-bold uppercase tracking-tight">Anos Vividos</p>
                  </div>
                </div>
                
                {showMetricsInfo && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="p-4 rounded-2xl bg-sb dark:bg-black/40 text-[11px] font-medium leading-relaxed border border-gl/10">
                    Sua TMB é a quantidade de calorias que seu corpo queima apenas para se manter vivo em repouso. O IMC é um indicador internacional de gordura corporal.
                  </motion.div>
                )}
              </div>
            ) : (
              <div className="text-center py-10">
                <Info size={40} className="mx-auto text-gl opacity-20 mb-4" />
                <p className="text-xs text-gr font-medium italic">Complete seus dados para calcular métricas exclusivas.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Messages */}
      <AnimatePresence>
        {(message || error) && (
          <motion.div initial={{ opacity: 0, y: 100 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 100 }} className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50">
            <div className={cn("px-8 py-4 rounded-2xl font-black text-white shadow-2xl flex items-center gap-3 min-w-[300px] justify-center", message ? "bg-gd" : "bg-red-500")}>
              {message ? <Check size={20} /> : <X size={20} />}
              {message || error}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
