import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Moon, Zap, Smile, Heart, Activity, Dumbbell, Target, Cloud, Brain, ChevronLeft, CheckCircle2, Frown, Meh, SmilePlus, Laugh } from 'lucide-react';
import { cn } from '../lib/utils';
import { panelTransition, softOut } from '../lib/motion';
import { useSoundContext } from '../context/SoundContext';
import { useAppContext } from '../context/AppContext';

export const CheckinGrid = React.memo(({ onSave, initialData, hideSleep = false }: { onSave: (data: any) => void, initialData?: any, hideSleep?: boolean }) => {
  const { playSound } = useSoundContext();
  const { state } = useAppContext();

  
  const [data, setData] = useState({
    mood: initialData?.mood ?? 3,
    energy: initialData?.energy ?? 3,
    sleepHours: initialData?.sleepHours ?? 7,
    trainingIntensity: initialData?.trainingIntensity ?? 3,
    muscleSoreness: initialData?.muscleSoreness ?? 2,
    motivation: initialData?.motivation ?? 3,
    stressLevel: initialData?.stressLevel ?? 3,
    anxietyLevel: initialData?.anxietyLevel ?? 3,
  });
  const [step, setStep] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const steps = [
    { id: 'mood', title: 'Como foi o seu dia hoje?', icon: Smile, color: 'bg-gm' },
    { id: 'energy', title: 'Como está sua energia para o dia?', icon: Zap, color: 'bg-purple-500' },
    ...(hideSleep ? [] : [{ id: 'sleepHours', title: 'Quantas horas você dormiu?', icon: Moon, color: 'bg-gd' }]),
    { id: 'trainingIntensity', title: 'Qual a intensidade do seu treino hoje?', icon: Dumbbell, color: 'bg-gd' },
    { id: 'muscleSoreness', title: 'Como está seu nível de dor muscular?', icon: Activity, color: 'bg-red-500' },
    { id: 'motivation', title: 'Qual sua motivação hoje?', icon: Target, color: 'bg-blue-500' },
    { id: 'stressLevel', title: 'Qual o seu nível de estresse hoje?', icon: Cloud, color: 'bg-gray-500' },
    { id: 'anxietyLevel', title: 'Qual o seu nível de ansiedade hoje?', icon: Brain, color: 'bg-indigo-500' },
  ];

  const MOOD_ICONS = [
    { icon: Frown, color: 'text-red-500' },
    { icon: Meh, color: 'text-gd' },
    { icon: Smile, color: 'text-yellow-500' },
    { icon: SmilePlus, color: 'text-green-500' },
    { icon: Laugh, color: 'text-emerald-500' }
  ];

  const handleNext = () => {
    playSound('UI');
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      setIsCompleted(true);
      playSound('SUCCESS');
    }
  };

  const handleBack = () => {
    if (step > 0) {
      playSound('UI');
      setStep(step - 1);
    }
  };

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={panelTransition}
          className="flex flex-col items-center"
        >
          <div className="w-20 h-20 bg-gd rounded-full flex items-center justify-center mb-6 shadow-xl shadow-gd/20">
            <CheckCircle2 size={40} className="text-white" />
          </div>
          <h2 className="text-3xl font-serif font-black text-dk dark:text-white mb-2">Registro concluído!</h2>
          <p className="text-gr mb-8 max-w-xs">Seu progresso foi registrado com sucesso. Continue mantendo a constância!</p>
          
          <button 
            onClick={() => {
              playSound('UI');
              onSave(data);
            }}
            className="w-full max-w-xs py-4 bg-gd text-white rounded-2xl font-bold shadow-lg hover:bg-gm transition-[background-color,transform,box-shadow] duration-300 hover:scale-[1.02]"
          >
            Fechar e Salvar
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center h-full p-6">
      <div className="absolute top-6 left-6">
        {step > 0 && (
          <button onClick={handleBack} aria-label="Voltar" className="p-2 text-gr hover:text-dk transition-colors">
            <ChevronLeft size={24} />
          </button>
        )}
      </div>

      <AnimatePresence mode="wait">
      <motion.div 
        key={step}
        initial={{ opacity: 0, x: 12 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -12 }}
        transition={{ duration: 0.24, ease: softOut }}
        className="flex flex-col items-center w-full"
      >
        <div className={cn("p-4 rounded-full mb-6", steps[step].color)}>
          {(() => {
            const Icon = steps[step].icon;
            return <Icon size={32} className="text-white" />;
          })()}
        </div>
        <h2 className="text-2xl font-bold mb-8 text-dk dark:text-white text-center">{steps[step].title}</h2>
        
        <div className="w-full max-w-md">
          {steps[step].id === 'mood' && (
            <div className="flex gap-3 justify-center flex-wrap">
              {MOOD_ICONS.map((m, idx) => {
                const Icon = m.icon;
                const val = idx + 1;
                return (
                  <button 
                    key={idx} 
                    onClick={() => { playSound('UI'); setData({...data, mood: val}); }} 
                    aria-label={`Humor ${val} de 5`}
                    aria-pressed={data.mood === val}
                    className={cn(
                      "p-4 rounded-2xl transition-[transform,background-color,box-shadow] duration-300 hover:scale-[1.02] flex flex-col items-center gap-2", 
                      data.mood === val ? "bg-gm shadow-lg scale-[1.04]" : "bg-gp dark:bg-gxp"
                    )}
                  >
                    <Icon size={32} className={cn(data.mood === val ? "text-white" : m.color)} />
                  </button>
                );
              })}
            </div>
          )}
          {steps[step].id === 'energy' && (
            <div className="space-y-4">
              <input type="range" min="1" max="5" value={data.energy} onChange={(e) => { playSound('UI'); setData({...data, energy: Number(e.target.value)}); }} aria-label="Nível de energia" className="w-full h-2 bg-cd rounded-lg appearance-none cursor-pointer accent-purple-500" />
              <div className="flex justify-between text-[10px] font-bold text-gr uppercase">
                <span>Baixa</span>
                <span>Média</span>
                <span>Alta</span>
              </div>
            </div>
          )}
          {steps[step].id === 'sleepHours' && (
            <div className="flex flex-col items-center gap-4">
              <input type="number" min="0" max="24" value={data.sleepHours} onChange={(e) => { playSound('UI'); setData({...data, sleepHours: Number(e.target.value)}); }} aria-label="Horas dormidas" className="w-full text-center text-6xl font-bold bg-transparent text-dk dark:text-white" />
              <span className="text-gr font-bold uppercase text-xs tracking-widest">Horas</span>
            </div>
          )}
          {steps[step].id === 'trainingIntensity' && (
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map(m => (
                <button key={m} onClick={() => { playSound('UI'); setData({...data, trainingIntensity: m}); }} className={cn("px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold transition-[transform,background-color,box-shadow] duration-300", data.trainingIntensity === m ? "bg-gd text-white scale-[1.04] shadow-md" : "bg-gp dark:bg-gxp text-dk dark:text-white")}>
                  {m}
                </button>
              ))}
            </div>
          )}
          {steps[step].id === 'muscleSoreness' && (
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map(m => (
                <button key={m} onClick={() => { playSound('UI'); setData({...data, muscleSoreness: m}); }} className={cn("px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold transition-[transform,background-color,box-shadow] duration-300", data.muscleSoreness === m ? "bg-red-500 text-white scale-[1.04] shadow-md" : "bg-gp dark:bg-gxp text-dk dark:text-white")}>
                  {m}
                </button>
              ))}
            </div>
          )}
          {steps[step].id === 'motivation' && (
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map(m => (
                <button key={m} onClick={() => { playSound('UI'); setData({...data, motivation: m}); }} className={cn("px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold transition-[transform,background-color,box-shadow] duration-300", data.motivation === m ? "bg-gd text-white scale-[1.04] shadow-md" : "bg-gp dark:bg-gxp text-dk dark:text-white")}>
                  {m}
                </button>
              ))}
            </div>
          )}
          {steps[step].id === 'stressLevel' && (
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map(m => (
                <button key={m} onClick={() => { playSound('UI'); setData({...data, stressLevel: m}); }} className={cn("px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold transition-[transform,background-color,box-shadow] duration-300", data.stressLevel === m ? "bg-grl text-white scale-[1.04] shadow-md" : "bg-gp dark:bg-gxp text-dk dark:text-white")}>
                  {m}
                </button>
              ))}
            </div>
          )}
          {steps[step].id === 'anxietyLevel' && (
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map(m => (
                <button key={m} onClick={() => { playSound('UI'); setData({...data, anxietyLevel: m}); }} className={cn("px-3 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl font-bold transition-[transform,background-color,box-shadow] duration-300", data.anxietyLevel === m ? "bg-gd text-white scale-[1.04] shadow-md" : "bg-gp dark:bg-gxp text-dk dark:text-white")}>
                  {m}
                </button>
              ))}
            </div>
          )}
        </div>
      </motion.div>
      </AnimatePresence>

      <div className="mt-auto w-full pt-8">
        <div className="flex gap-2 mb-4">
          {steps.map((_, i) => (
            <div key={i} className={cn("h-2 flex-1 rounded-full transition-all", i <= step ? "bg-gd" : "bg-cd")} />
          ))}
        </div>
        <button onClick={handleNext} className="w-full py-2 sm:py-3 bg-gd text-white rounded-xl font-bold text-sm sm:text-base shadow-lg hover:bg-gm transition-all">
          {step === steps.length - 1 ? 'Finalizar' : 'Próximo'}
        </button>
      </div>
    </div>
  );
});
