import React, { useState, useEffect, useMemo } from 'react';
import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from './CardGlow';
import { 
  TrendingUp, 
  Moon, 
  Stars, 
  ZapOff, 
  CloudFog, 
  CloudMoon, 
  Star, 
  Award, 
  Lightbulb, 
  Smartphone, 
  Thermometer, 
  Coffee, 
  VolumeX 
} from 'lucide-react';

export const SleepTracker = React.memo(() => {
  const { playSound } = useSoundContext();
  const { state, saveCheckin } = useAppContext();
  
  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayCheckin = state.dailyCheckins?.[today] || {};

  const [sleepHours, setSleepHours] = useState(todayCheckin?.sleepHours || 8);
  const [sleepQuality, setSleepQuality] = useState(todayCheckin?.sleepQuality || 4);
  const [sleepNotes, setSleepNotes] = useState(todayCheckin?.sleepNotes || '');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    if (todayCheckin) {
      setSleepHours(todayCheckin.sleepHours || 8);
      setSleepQuality(todayCheckin.sleepQuality || 4);
      setSleepNotes(todayCheckin.sleepNotes || '');
    }
  }, [todayCheckin?.sleepHours, todayCheckin?.sleepQuality, todayCheckin?.sleepNotes]);

  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => setSaveMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  const handleSaveSleep = () => {
    playSound('SUCCESS');
    saveCheckin({
      date: today,
      sleepHours,
      sleepQuality,
      sleepNotes
    });
    setSaveMessage('Registro de sono salvo com sucesso!');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      {/* Quick Summary Card */}
      <div className={cn(glassCardClass, "p-6 flex flex-col gap-6 relative overflow-hidden")}>
        <CardGlow />
        <div className="flex justify-between items-center relative z-10">
          <h3 className="font-serif text-lg font-bold text-dk flex items-center gap-2">
            <TrendingUp size={20} className="text-[#3A86FF]" />
            Métricas de Recuperação
          </h3>
          <div className="px-3 py-1 bg-[#3A86FF]/10 rounded-full text-[10px] font-bold text-[#3A86FF] uppercase">Histórico Geral</div>
        </div>

        <div className="grid grid-cols-2 gap-4 relative z-10">
          <div className="bg-white/40 dark:bg-white/5 p-5 rounded-3xl border border-[#3A86FF]/10 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#3A86FF]/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
            <p className="text-[10px] font-bold text-gr uppercase tracking-widest mb-2 relative z-10">Média de Sono</p>
            <div className="flex items-end gap-1 mb-1 relative z-10">
              <span className="text-4xl font-serif font-black text-[#3A86FF] drop-shadow-sm">
                {(() => {
                  const checkins: any[] = Object.values(state.dailyCheckins || {}).filter(c => (c as any).sleepHours);
                  if (checkins.length === 0) return "--";
                  const totalHours = checkins.reduce((acc, c) => acc + (c.sleepHours || 0), 0);
                  return (totalHours / checkins.length).toFixed(1);
                })()}
              </span>
              <span className="text-xs font-bold text-gr mb-2">h</span>
            </div>
          </div>
          <div className="bg-white/40 dark:bg-white/5 p-5 rounded-3xl border border-[#3A86FF]/10 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-16 h-16 bg-[#3A86FF]/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />
            <p className="text-[10px] font-bold text-gr uppercase tracking-widest mb-2 relative z-10">Qualidade Média</p>
            <div className="flex items-center gap-2 mb-1 relative z-10">
              <div className="w-10 h-10 rounded-xl bg-[#3A86FF]/10 flex items-center justify-center text-[#3A86FF]">
                <Stars size={20} />
              </div>
              <span className="text-xl font-serif font-black text-[#3A86FF] tracking-tighter">
                Nível {(() => {
                  const checkins: any[] = Object.values(state.dailyCheckins || {}).filter(c => (c as any).sleepQuality);
                  if (checkins.length === 0) return "--";
                  const totalQuality = checkins.reduce((acc, c) => acc + (c.sleepQuality || 0), 0);
                  return Math.round(totalQuality / checkins.length);
                })()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Logger Card */}
      <div className={cn(glassCardClass, "p-6 relative overflow-hidden")}>
        <CardGlow />
        <div className="relative z-10 space-y-8">
          <div className="flex items-center gap-3 mb-2">
             <div className="w-10 h-10 rounded-2xl bg-[#3A86FF]/10 text-[#3A86FF] flex items-center justify-center">
                <Moon size={20} />
             </div>
             <div>
                <h4 className="text-sm font-bold text-dk font-serif">Registro Diário</h4>
                <p className="text-[10px] text-gr uppercase font-bold tracking-wider">Como foi sua noite?</p>
             </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gr uppercase tracking-widest mb-3 block">1. Horas Dormidas</label>
            <div className="flex items-center justify-between bg-white/40 dark:bg-black/20 p-4 rounded-3xl border border-[#3A86FF]/10">
              <button 
                onClick={() => { playSound('UI'); setSleepHours(Math.max(0, sleepHours - 0.5)); }}
                className="w-12 h-12 rounded-2xl bg-sb dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-sm flex items-center justify-center hover:bg-gd hover:text-white hover:border-transparent transition-all text-xl text-dk dark:text-white"
              >-</button>
              <div className="text-5xl font-serif font-black text-[#3A86FF]">{sleepHours.toFixed(1)} <span className="text-base text-gr">h</span></div>
              <button 
                onClick={() => { playSound('UI'); setSleepHours(Math.min(24, sleepHours + 0.5)); }}
                className="w-12 h-12 rounded-2xl bg-sb dark:bg-white/5 border border-black/5 dark:border-white/5 shadow-sm flex items-center justify-center hover:bg-gd hover:text-white hover:border-transparent transition-all text-xl text-dk dark:text-white"
              >+</button>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gr uppercase tracking-widest mb-3 block">2. Qualidade da Noite</label>
            <div className="flex justify-between items-center gap-2 sm:gap-3">
              {[
                { val: 1, icon: ZapOff, label: 'Péssimo', color: 'text-red-500' },
                { val: 2, icon: CloudFog, label: 'Ruim', color: 'text-[#3A86FF]' },
                { val: 3, icon: CloudMoon, label: 'Regular', color: 'text-blue-400' },
                { val: 4, icon: Star, label: 'Bom', color: 'text-[#3A86FF]' },
                { val: 5, icon: Award, label: 'Excelente', color: 'text-[#3A86FF]' }
              ].map((q) => (
                <button
                  key={q.val}
                  onClick={() => { playSound('UI'); setSleepQuality(q.val); }}
                  className={cn(
                    "flex-1 flex flex-col items-center justify-center p-4 rounded-2xl transition-all border duration-300",
                    sleepQuality === q.val 
                      ? "bg-[#3A86FF] text-white border-[#3A86FF] shadow-xl scale-105" 
                      : "bg-sb dark:bg-white/5 border-black/5 dark:border-white/5 hover:bg-[#3A86FF]/5 hover:border-[#3A86FF]/30"
                  )}
                >
                  <q.icon size={22} className={cn("mb-2", sleepQuality === q.val ? "text-white" : q.color)} />
                  <span className={cn("text-[8px] font-black uppercase tracking-wider", sleepQuality === q.val ? "text-white" : "text-gr")}>{q.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-gr uppercase tracking-widest mb-3 block">3. Notas (Opcional)</label>
            <textarea
              value={sleepNotes}
              onChange={(e) => setSleepNotes(e.target.value)}
              placeholder="Dificuldade para dormir? Acordou de madrugada?"
              className="w-full p-4 rounded-3xl bg-white/40 dark:bg-black/20 border border-[#3A86FF]/10 resize-none h-28 text-sm focus:border-[#3A86FF] outline-none transition-all dark:text-white placeholder:text-dk/30"
            />
          </div>
          
          <button 
            onClick={handleSaveSleep}
            className="w-full py-5 text-white rounded-3xl font-black shadow-sh transition-all flex items-center justify-center gap-3 bg-[#3A86FF] hover:bg-[#3A86FF]/90 active:scale-[0.98] text-sm uppercase tracking-widest"
          >
            <Moon size={20} /> Salvar Registro de Sono
          </button>

          {saveMessage && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 bg-gd/10 border border-gd/20 rounded-xl text-center"
            >
              <p className="text-xs font-bold text-[#3A86FF]">{saveMessage}</p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Hygiene Tips Card */}
      <div className={cn(glassCardClass, "p-8 relative overflow-hidden")}>
        <CardGlow />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-serif text-[10px] font-bold tracking-[3px] uppercase text-[#3A86FF] flex items-center gap-2">
              <Lightbulb size={16} className="text-[#3A86FF] animate-pulse" /> Dicas de Higiene do Sono
            </h3>
            <div className="h-px flex-1 bg-gradient-to-r from-[#3A86FF]/20 to-transparent ml-4" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { id: 1, icon: Smartphone, color: 'text-blue-500', text: "Desconecte-se de telas azuis ao menos 1h antes de deitar.", title: "Detox Digital" },
              { id: 2, icon: Thermometer, color: 'text-[#3A86FF]', text: "Mantenha a temperatura do quarto fresca (18°C a 22°C).", title: "Climatização" },
              { id: 3, icon: Coffee, color: 'text-amber-500', text: "Evite o consumo de cafeína ou estimulantes após as 15h.", title: "Estímulos" },
              { id: 4, icon: VolumeX, color: 'text-red-500', text: "Garanta que o ambiente esteja totalmente escuro e silencioso.", title: "Ambiente" }
            ].map((item) => (
              <div key={item.id} className="flex gap-4 p-5 bg-white/30 dark:bg-white/5 rounded-[22px] border border-white/40 dark:border-white/10 backdrop-blur-md group hover:border-[#3A86FF]/30 transition-all duration-500 hover:translate-y-[-2px]">
                <div className={cn("w-12 h-12 rounded-2xl bg-sb dark:bg-black/20 flex items-center justify-center shrink-0 shadow-sm border border-black/5 dark:border-white/5 transition-transform group-hover:rotate-6", item.color)}>
                  <item.icon size={20} />
                </div>
                <div className="space-y-1">
                   <p className="text-[10px] font-black uppercase tracking-widest text-[#3A86FF]/70">{item.title}</p>
                   <p className="text-xs text-gr leading-relaxed font-semibold">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
});
