import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, Heart, Wind, AlertCircle, Shield, MessageCircle, CheckCircle2, Activity, Eye, Ear, Hand, Flower2, Coffee, Sparkles, Star, Plus, FileText, X, IceCream2 } from 'lucide-react';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import { useAppContext } from '../../context/AppContext';

const A = {
  text: 'text-red-500',
  bg: 'bg-red-500',
  bgLt: 'bg-red-500/10',
  border: 'border-red-500/30',
  grad: 'from-red-500 to-orange-500',
};

const EMERGENCY_CONTACTS = [
  { name: 'CVV - Centro de Valorização da Vida', number: '188', desc: 'Apoio emocional gratuito 24h', icon: Phone },
  { name: 'SAMU - Emergência Médica', number: '192', desc: 'Atendimento de urgência', icon: AlertCircle },
  { name: 'Polícia Militar', number: '190', desc: 'Emergências policiais', icon: Shield },
  { name: 'Bombeiros', number: '193', desc: 'Emergências e resgates', icon: Shield },
];

const GROUNDING_TECHNIQUES = {
  '5-4-3-2-1': [
    { n: 5, icon: Eye, label: 'Vejo', desc: '5 coisas que você consegue ver agora' },
    { n: 4, icon: Hand, label: 'Sinto', desc: '4 texturas que pode tocar' },
    { n: 3, icon: Ear, label: 'Ouço', desc: '3 sons ao seu redor' },
    { n: 2, icon: Flower2, label: 'Sinto cheiro', desc: '2 aromas que percebe' },
    { n: 1, icon: Coffee, label: 'Sinto gosto', desc: '1 gosto na boca ou beba água' },
  ],
  ice: [
    { n: 1, icon: IceCream2, label: 'Gelo na mão', desc: 'Segure um cubo de gelo. Foque na sensação fria.' },
  ],
  muscle: [
    { n: 1, icon: Hand, label: 'Relaxar mãos', desc: 'Aperte os punhos por 5s, solte lentamente.' },
    { n: 2, icon: Hand, label: 'Relaxar ombros', desc: 'Leve os ombros até as orelhas, solte.' },
    { n: 3, icon: Hand, label: 'Relaxar pés', desc: 'Flexione os pés para cima, segure, solte.' },
  ],
};

const BREATHING_TECHNIQUES = [
  {
    id: 'box',
    title: 'Box 4x4',
    sub: 'Inspire 4s • Segure 4s • Expire 4s • Segure 4s',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure', dur: 4, scale: 1 },
      { name: 'Expire', dur: 4, scale: 0 },
      { name: 'Segure', dur: 4, scale: 0 },
    ],
  },
  {
    id: '478',
    title: '4-7-8',
    sub: 'Inspire 4s • Segure 7s • Expire 8s',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure', dur: 7, scale: 1 },
      { name: 'Expire', dur: 8, scale: 0 },
    ],
  },
  {
    id: 'calm',
    title: 'Calma 6x6',
    sub: 'Inspire 6s • Expire 6s',
    phases: [
      { name: 'Inspire', dur: 6, scale: 1 },
      { name: 'Expire', dur: 6, scale: 0 },
    ],
  },
];

const CALMING_TECHNIQUES = [
  {
    id: 'box',
    title: 'Respiração Box',
    sub: '4s inspire / 4s segure / 4s expire / 4s segure',
    phases: [
      { name: 'Inspire', dur: 4, scale: 1 },
      { name: 'Segure', dur: 4, scale: 1 },
      { name: 'Expire', dur: 4, scale: 0 },
      { name: 'Segure', dur: 4, scale: 0 },
    ],
  },
];

const DEFAULT_AFFIRMATIONS = [
  'Esta dor é temporária. Eu sou permanente.',
  'Já passei por momentos difíceis antes e sobrevivi.',
  'Não estou sozinho. Existem pessoas que querem me ajudar.',
  'Meus sentimentos são válidos.',
  'Posso pedir ajuda. Isso é força.',
  'Um passo de cada vez.',
  'Estou seguro neste momento.',
  'Posso lidar com isto.',
];

export const CrisisModePage = React.memo(() => {
  const { awardXP } = useAppContext();
  
  const [activeTab, setActiveTab] = useState<'emergency' | 'grounding' | 'breathing' | 'affirmations'>('emergency');
  const [activeGroundingTech, setActiveGroundingTech] = useState<'5-4-3-2-1' | 'ice' | 'muscle'>('5-4-3-2-1');
  const [checkedGrounding, setCheckedGrounding] = useState<number[]>([]);
  const [customAffirmations, setCustomAffirmations] = useState<string[]>([]);
  const [favAffirmations, setFavAffirmations] = useState<number[]>([]);
  const [showAddAffirmation, setShowAddAffirmation] = useState(false);
  const [newAffirmation, setNewAffirmation] = useState('');
  const allAffirmations = [...DEFAULT_AFFIRMATIONS, ...customAffirmations];
  const [currentAffirmation, setCurrentAffirmation] = useState(allAffirmations[0]);
  const [currentAffirmationIdx, setCurrentAffirmationIdx] = useState(0);
  const [safetySteps, setSafetySteps] = useState({
    step1: false,
    step2: false,
    step3: false,
  });
  const [breathingTech, setBreathingTech] = useState(0);
  const currentBreathingTech = BREATHING_TECHNIQUES[breathingTech];
  
  const [isBreathing, setIsBreathing] = useState(false);
  const breathRef = useRef({ phaseIdx: 0, elapsed: 0 });
  const [breathDisplay, setBreathDisplay] = useState({ phaseIdx: 0, elapsed: 0 });
  const [breathCount, setBreathCount] = useState(0);

  useEffect(() => {
    if (!isBreathing) {
      breathRef.current = { phaseIdx: 0, elapsed: 0 };
      setBreathDisplay({ phaseIdx: 0, elapsed: 0 });
      return;
    }
    
    const tech = BREATHING_TECHNIQUES[breathingTech];
    const iv = setInterval(() => {
      const { phaseIdx, elapsed } = breathRef.current;
      const phase = tech.phases[phaseIdx % tech.phases.length];
      const next = elapsed + 1;
      
      if (next >= phase.dur) {
        const nextPhaseIdx = (phaseIdx + 1) % tech.phases.length;
        breathRef.current = { phaseIdx: nextPhaseIdx, elapsed: 0 };
        if (nextPhaseIdx === 0) setBreathCount(c => c + 1);
      } else {
        breathRef.current = { phaseIdx, elapsed: next };
      }
      setBreathDisplay({ ...breathRef.current });
    }, 1000);
    
    return () => clearInterval(iv);
  }, [isBreathing, breathingTech]);

  const currentTech = currentBreathingTech;
  const currentPhase = currentTech.phases[breathDisplay.phaseIdx % currentTech.phases.length];
  const breathScale = currentPhase?.scale ?? 0;

  const handleGroundingCheck = (n: number) => {
    if (!checkedGrounding.includes(n)) {
      setCheckedGrounding([...checkedGrounding, n]);
      awardXP(3, 'Técnica de aterramento', 'mental');
    }
  };

  const nextAffirmation = () => {
    const nextIdx = (currentAffirmationIdx + 1) % allAffirmations.length;
    setCurrentAffirmationIdx(nextIdx);
    setCurrentAffirmation(allAffirmations[nextIdx]);
  };

  const toggleFav = () => {
    const idx = currentAffirmationIdx;
    if (favAffirmations.includes(idx)) {
      setFavAffirmations(favAffirmations.filter(i => i !== idx));
    } else {
      setFavAffirmations([...favAffirmations, idx]);
    }
  };

  const addCustomAffirmation = () => {
    if (newAffirmation.trim()) {
      setCustomAffirmations([...customAffirmations, newAffirmation.trim()]);
      setNewAffirmation('');
      setShowAddAffirmation(false);
    }
  };

  const currentGrounding = GROUNDING_TECHNIQUES[activeGroundingTech];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.12, ease: [0.25, 0.1, 0.25, 1] }}
      className="space-y-3 pb-28 pt-4 md:pt-6 overflow-x-hidden px-3 sm:px-4 will-change-transform"
    >
      {/* Header Simplificado - Sem título Modo Crise */}
      <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5 bg-red-500/5 border-red-500/20')}>
        <div className={`absolute top-0 left-0 right-0 h-1 bg-linear-to-r ${A.grad}`} />
        <CardGlow />
        <div className="relative z-10 flex items-start gap-3 sm:gap-4">
          <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${A.bgLt} ${A.text} flex items-center justify-center shrink-0`}>
            <AlertCircle size={20} className="sm:w-6 sm:h-6" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm sm:text-base text-gr dark:text-white/70 leading-relaxed">
              Você não está sozinho. Estes recursos estão disponíveis para ajudar você a passar por este momento.
            </p>
            <p className={`text-sm sm:text-base font-semibold ${A.text} mt-1`}>
              Sua vida tem valor. A dor é temporária.
            </p>
          </div>
        </div>
      </div>

      {/* Tabs - Mobile First */}
      <div className="relative flex items-center gap-1 p-1 bg-black/5 dark:bg-white/5 rounded-xl sm:rounded-2xl border border-black/5 dark:border-white/5">
        {[
          { id: 'emergency', label: 'Emergência', shortLabel: '188', icon: Phone },
          { id: 'grounding', label: 'Aterramento', shortLabel: '5-4-3', icon: Activity },
          { id: 'breathing', label: 'Respirar', shortLabel: 'Resp.', icon: Wind },
          { id: 'affirmations', label: 'Afirmações', shortLabel: 'Afirm.', icon: Sparkles },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-1 sm:gap-2 py-3 sm:py-3 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-bold transition-all min-h-[48px]',
              activeTab === t.id 
                ? 'bg-red-500 text-white shadow-lg shadow-red-500/20' 
                : 'text-gr dark:text-white/40 hover:text-dk dark:hover:text-white'
            )}
            aria-label={t.label}
          >
            <t.icon size={16} className="sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{t.label}</span>
            <span className="sm:hidden">{t.shortLabel}</span>
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {/* TAB: EMERGÊNCIA */}
        {activeTab === 'emergency' && (
          <motion.div 
            key="emergency" 
            initial={{ opacity: 0, y: 8 }} 
            animate={{ opacity: 1, y: 0 }} 
            exit={{ opacity: 0, y: -8 }} 
            transition={{ duration: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
            className="space-y-3 will-change-transform"
          >
            <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5 bg-red-500/5 border-red-500/20')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad}`} />
              <CardGlow />
              <div className="relative z-10">
                <div className={`text-[10px] font-bold tracking-[2px] uppercase mb-3 flex items-center gap-2 ${A.text}`}>
                  <Phone size={13} /> Ligar Agora
                </div>
                
                {/* Botão CVV Destaque */}
                <a
                  href="tel:188"
                  className={`flex items-center justify-center gap-2 w-full py-4 rounded-xl sm:rounded-2xl font-black text-white bg-linear-to-r ${A.grad} shadow-lg shadow-red-500/20 hover:opacity-90 active:scale-[0.98] transition-all min-h-[56px] mb-3`}
                >
                  <Phone size={20} />
                  <span className="text-lg">Ligar 188 - CVV</span>
                </a>
                
                <p className="text-xs text-gr dark:text-white/60 mb-3">
                  Atendimento gratuito e sigiloso 24 horas
                </p>
                
                <div className="space-y-2">
                  {EMERGENCY_CONTACTS.slice(1).map((contact) => (
                    <a
                      key={contact.number}
                      href={`tel:${contact.number}`}
                      className="flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border border-red-500/20 bg-red-500/5 hover:bg-red-500/10 transition-all min-h-[56px]"
                    >
                      <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-xl ${A.bgLt} ${A.text} flex items-center justify-center shrink-0`}>
                        <contact.icon size={18} className="sm:w-5 sm:h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-dk dark:text-white truncate">{contact.name}</p>
                        <p className="text-[10px] sm:text-xs text-gr dark:text-white/60">{contact.desc}</p>
                      </div>
                      <div className={`text-lg sm:text-xl font-black ${A.text}`}>{contact.number}</div>
                    </a>
                  ))}
                </div>
                
                {/* Plano de Segurança */}
                <div className="mt-4 p-3 rounded-xl border border-red-500/20 bg-red-500/5">
                  <p className={`text-xs font-bold ${A.text} mb-2 flex items-center gap-1`}>
                    <FileText size={12} /> Plano de Segurança
                  </p>
                  <div className="space-y-2">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={safetySteps.step1}
                        onChange={(e) => setSafetySteps({...safetySteps, step1: e.target.checked})}
                        className="mt-0.5 w-4 h-4 accent-red-500"
                      />
                      <span className="text-xs text-gr dark:text-white/70">Me afastei de objetos perigosos</span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={safetySteps.step2}
                        onChange={(e) => setSafetySteps({...safetySteps, step2: e.target.checked})}
                        className="mt-0.5 w-4 h-4 accent-red-500"
                      />
                      <span className="text-xs text-gr dark:text-white/70">Entrei em lugar seguro</span>
                    </label>
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={safetySteps.step3}
                        onChange={(e) => setSafetySteps({...safetySteps, step3: e.target.checked})}
                        className="mt-0.5 w-4 h-4 accent-red-500"
                      />
                      <span className="text-xs text-gr dark:text-white/70">Liguei ou vou ligar para alguém</span>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10">
                <div className={`text-[10px] font-bold tracking-[2px] uppercase mb-3 flex items-center gap-2 ${A.text}`}>
                  <Heart size={13} /> Você Não Está Sozinho
                </div>
                <div className="space-y-2.5 text-sm text-gr dark:text-white/70">
                  <p>
                    <strong className="text-dk dark:text-white">A crise é temporária.</strong> Muitas pessoas que pensaram em desistir hoje vivem vidas plenas.
                  </p>
                  <p>
                    <strong className="text-dk dark:text-white">Pedir ajuda é coragem.</strong> Ligar para o 188 pode ser o primeiro passo.
                  </p>
                  <p>
                    <strong className="text-dk dark:text-white">Você importa.</strong> Mesmo que agora não consiga ver, existem pessoas que se importam.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: ATERRAMENTO */}
        {activeTab === 'grounding' && (
          <motion.div key="grounding" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
            <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10">
                <div className={`text-[10px] font-bold tracking-[2px] uppercase mb-3 flex items-center gap-2 ${A.text}`}>
                  <Activity size={13} /> Ancorar no Presente
                </div>
                
                {/* Seletor de Técnica */}
                <div className="flex gap-1 mb-3">
                  {[
                    { id: '5-4-3-2-1', label: '5-4-3-2-1' },
                    { id: 'ice', label: 'Gelo' },
                    { id: 'muscle', label: 'Músculos' },
                  ].map((t) => (
                    <button
                      key={t.id}
                      onClick={() => { setActiveGroundingTech(t.id as any); setCheckedGrounding([]); }}
                      className={cn(
                        'flex-1 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all',
                        activeGroundingTech === t.id
                          ? 'bg-red-500 text-white'
                          : 'bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 hover:text-dk dark:hover:text-white'
                      )}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
                
                <p className="text-xs text-gr dark:text-white/60 mb-3">
                  {activeGroundingTech === '5-4-3-2-1' && 'Use seus sentidos para voltar ao agora.'}
                  {activeGroundingTech === 'ice' && 'O frio intenso ajuda a interromper pensamentos.'}
                  {activeGroundingTech === 'muscle' && 'Relaxar o corpo relaxa a mente.'}
                </p>
                
                <div className="space-y-2">
                  {currentGrounding.map(({ n, icon: Ic, label, desc }, idx) => {
                    const uniqueId = activeGroundingTech === '5-4-3-2-1' ? n : idx + 100;
                    const done = checkedGrounding.includes(uniqueId);
                    return (
                      <button
                        key={uniqueId}
                        onClick={() => handleGroundingCheck(uniqueId)}
                        className={cn(
                          'w-full flex items-center gap-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-left transition-all min-h-[56px]',
                          done ? `${A.bgLt} ${A.border}` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-red-500/20'
                        )}
                      >
                        <div className={cn(
                          'w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 font-black text-sm sm:text-base',
                          done ? `${A.bg} text-white` : `${A.bgLt} ${A.text}`
                        )}>
                          {done ? <CheckCircle2 size={16} className="sm:w-5 sm:h-5" /> : (activeGroundingTech === '5-4-3-2-1' ? n : idx + 1)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className={cn('text-sm font-bold flex items-center gap-1.5', done ? A.text : 'text-dk dark:text-white/85')}>
                            <Ic size={14} /> {label}
                          </div>
                          <p className="text-[10px] sm:text-xs text-gr dark:text-white/55 leading-relaxed">{desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                
                {checkedGrounding.length === currentGrounding.length && checkedGrounding.length > 0 && (
                  <motion.div 
                    initial={{ opacity: 0, y: 6 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    transition={{ duration: 0.1 }}
                    className="mt-3 p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-green-500/10 border border-green-500/20 will-change-transform"
                  >
                    <p className="text-sm text-center text-green-600 dark:text-green-400 font-bold">
                      <CheckCircle2 size={16} className="inline mr-2" />
                      Excelente! Você completou a técnica.
                    </p>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: RESPIRAÇÃO */}
        {activeTab === 'breathing' && (
          <motion.div key="breathing" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
            <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10">
                <div className={`text-[10px] font-bold tracking-[2px] uppercase mb-3 flex items-center gap-2 ${A.text}`}>
                  <Wind size={13} /> Respirar
                </div>
                
                {/* Seletor de Técnica */}
                <div className="flex gap-1 mb-3 overflow-x-auto">
                  {BREATHING_TECHNIQUES.map((t, idx) => (
                    <button
                      key={t.id}
                      onClick={() => { setBreathingTech(idx); setIsBreathing(false); setBreathCount(0); }}
                      className={cn(
                        'flex-shrink-0 px-3 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all',
                        breathingTech === idx
                          ? 'bg-red-500 text-white'
                          : 'bg-black/5 dark:bg-white/5 text-gr dark:text-white/60 hover:text-dk dark:hover:text-white'
                      )}
                    >
                      {t.title}
                    </button>
                  ))}
                </div>
                
                <p className="text-xs text-gr dark:text-white/60 mb-4">
                  {currentTech.sub}
                </p>
                
                <div className="flex flex-col items-center gap-4 sm:gap-6 py-4 sm:py-6">
                  <div className="relative w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center">
                    <div className={`absolute inset-0 rounded-full border-4 ${A.border} opacity-30`} />
                    <motion.div
                      animate={{ scale: isBreathing ? (breathScale ? 1.5 : 1.0) : 1.0 }}
                      transition={{ duration: currentPhase?.dur ?? 4, ease: 'easeInOut' }}
                      className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-linear-to-br ${A.grad} opacity-60 blur-sm`}
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1">
                      {isBreathing && (
                        <motion.span
                          key={breathDisplay.phaseIdx}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={`text-sm font-black ${A.text}`}
                        >
                          {currentPhase?.name}
                        </motion.span>
                      )}
                      <span className="text-xl sm:text-2xl font-black tabular-nums text-dk dark:text-white">
                        {breathCount}
                      </span>
                      <span className="text-xs text-gr dark:text-white/50">ciclos</span>
                    </div>
                  </div>

                  <button
                    onClick={() => setIsBreathing(!isBreathing)}
                    className={cn(
                      'w-full sm:w-auto px-6 sm:px-8 py-4 rounded-xl sm:rounded-2xl font-black text-white shadow-lg transition-all active:scale-[0.98] min-h-[52px] text-sm sm:text-base',
                      isBreathing ? 'bg-orange-500 hover:bg-orange-600' : `bg-linear-to-r ${A.grad} hover:opacity-90`
                    )}
                  >
                    {isBreathing ? 'Pausar' : 'Iniciar Respiração'}
                  </button>
                  
                  {breathCount > 0 && (
                    <p className="text-xs text-gr dark:text-white/50">
                      {breathCount} {breathCount === 1 ? 'ciclo completo' : 'ciclos completos'}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB: AFIRMAÇÕES */}
        {activeTab === 'affirmations' && (
          <motion.div key="affirmations" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
            <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-60`} />
              <CardGlow />
              <div className="relative z-10">
                <div className={`text-[10px] font-bold tracking-[2px] uppercase mb-3 flex items-center gap-2 ${A.text}`}>
                  <Sparkles size={13} /> Fortalecer
                </div>
                
                {/* Favoritos Badge */}
                {favAffirmations.length > 0 && (
                  <p className="text-xs text-gr dark:text-white/60 mb-2">
                    {favAffirmations.length} favorita{favAffirmations.length > 1 ? 's' : ''} guardada{favAffirmations.length > 1 ? 's' : ''}
                  </p>
                )}
                
                <div className="p-4 sm:p-6 rounded-xl sm:rounded-2xl bg-red-500/5 border border-red-500/20 min-h-[120px] sm:min-h-[140px] flex items-center justify-center relative">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={currentAffirmation}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="text-center font-serif text-base sm:text-lg italic text-dk dark:text-white/90 leading-relaxed"
                    >
                      "{currentAffirmation}"
                    </motion.p>
                  </AnimatePresence>
                  
                  {/* Botão Favoritar */}
                  <button
                    onClick={toggleFav}
                    className={cn(
                      'absolute top-2 right-2 p-2 rounded-lg transition-all',
                      favAffirmations.includes(currentAffirmationIdx)
                        ? 'text-yellow-500 bg-yellow-500/10'
                        : 'text-gr dark:text-white/40 hover:text-yellow-500'
                    )}
                    aria-label="Favoritar"
                  >
                    <Star size={18} fill={favAffirmations.includes(currentAffirmationIdx) ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <div className="flex gap-2 mt-3">
                  <button
                    onClick={nextAffirmation}
                    className={`flex-1 py-4 rounded-xl sm:rounded-2xl font-black text-white bg-linear-to-r ${A.grad} shadow-lg hover:opacity-90 active:scale-[0.98] transition-all min-h-[52px] text-sm sm:text-base`}
                  >
                    Próxima
                  </button>
                  <button
                    onClick={() => setShowAddAffirmation(true)}
                    className="px-4 py-4 rounded-xl sm:rounded-2xl font-black text-gr dark:text-white/70 bg-black/5 dark:bg-white/5 border border-white/10 hover:border-red-500/30 transition-all min-h-[52px]"
                    aria-label="Adicionar afirmação"
                  >
                    <Plus size={20} />
                  </button>
                </div>
                
                {/* Adicionar Afirmação Modal */}
                {showAddAffirmation && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 p-3 rounded-xl border border-red-500/20 bg-red-500/5"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-xs font-bold ${A.text}`}>Sua afirmação</span>
                      <button onClick={() => setShowAddAffirmation(false)} className="p-1 text-gr dark:text-white/60" aria-label="Fechar">
                        <X size={14} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={newAffirmation}
                      onChange={(e) => setNewAffirmation(e.target.value)}
                      placeholder="Escreva algo que te fortaleça..."
                      className="w-full px-3 py-2 rounded-lg bg-black/5 dark:bg-white/5 border border-white/10 text-sm text-dk dark:text-white placeholder:text-gr dark:placeholder:text-white/40 focus:outline-none focus:border-red-500/30 mb-2"
                      maxLength={100}
                    />
                    <button
                      onClick={addCustomAffirmation}
                      disabled={!newAffirmation.trim()}
                      className="w-full py-2 rounded-lg bg-red-500 text-white text-sm font-bold disabled:opacity-50"
                    >
                      Adicionar
                    </button>
                  </motion.div>
                )}
              </div>
            </div>

            <div className={cn(glassCardClass, 'relative overflow-hidden p-4 sm:p-5')}>
              <div className={`absolute top-0 left-0 right-0 h-0.5 bg-linear-to-r ${A.grad} opacity-40`} />
              <CardGlow />
              <div className="relative z-10">
                <div className={`text-[10px] font-bold tracking-[2px] uppercase mb-3 flex items-center gap-2 ${A.text}`}>
                  <Heart size={13} /> Lembrar
                </div>
                <ul className="space-y-2.5 text-sm text-gr dark:text-white/70">
                  <li className="flex gap-2">
                    <span className={A.text}>•</span>
                    <span>Crises passam. <strong className="text-dk dark:text-white">Você já superou momentos difíceis antes.</strong></span>
                  </li>
                  <li className="flex gap-2">
                    <span className={A.text}>•</span>
                    <span>Sua mente pode estar mentindo. <strong className="text-dk dark:text-white">A dor distorce a realidade.</strong></span>
                  </li>
                  <li className="flex gap-2">
                    <span className={A.text}>•</span>
                    <span>Não precisa acreditar agora. <strong className="text-dk dark:text-white">Apenas sobreviva mais um dia.</strong></span>
                  </li>
                  <li className="flex gap-2">
                    <span className={A.text}>•</span>
                    <span>Liga para 188. <strong className="text-dk dark:text-white">Não enfrente isso sozinho.</strong></span>
                  </li>
                </ul>
                
                {/* Botão Preciso de Ajuda Agora */}
                <a
                  href="tel:188"
                  className={`flex items-center justify-center gap-2 w-full mt-4 py-3 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 transition-all`}
                >
                  <Phone size={16} />
                  Preciso de ajuda agora
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
