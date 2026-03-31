import { Play, Pause, RotateCcw, Dumbbell, Activity, Heart, CheckCircle2, Circle, Target, Bell, X, Plus, Trash2, Info, ChevronRight, ChevronLeft, Clock, Weight, ListChecks, Save, Timer, PlusCircle, MinusCircle, MessageSquare, ImageOff, ImageIcon, Minus, Square, Share2 } from 'lucide-react';
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { useAppContext, CustomWorkout, WorkoutSession, WorkoutSet } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { useSoundContext } from '../context/SoundContext';
import { Desafios } from './Desafios';
import { getExerciseImage } from '../utils/exerciseImages';
import { translateToEnglish } from '../utils/translations';
import { EXERCISE_MAPPING } from '../constants';

import { triggerHaptic } from '../utils/haptic';



export const WORKOUTS = {
  beginner: {
    title: 'Despertar do Corpo (Iniciante)',
    icon: Heart,
    color: 'text-gd dark:text-gl',
    bg: 'bg-gp dark:bg-gd/20',
    border: 'border-gl/30 dark:border-gd/50',
    desc: 'Movimentos suaves para despertar o corpo e acalmar a mente.',
    rounds: '2 a 3 ciclos calmos',
    exercises: [
      { id: 'b1', name: 'Agachamento Básico', reps: '12 vezes', desc: 'Mantenha os pés na largura dos ombros, desça o quadril como se fosse sentar em uma cadeira, mantendo o peito erguido.', icon: <Dumbbell size={16} /> },
      { id: 'b2', name: 'Flexão de Joelho', reps: '10 vezes', desc: 'Com os joelhos no chão, mãos alinhadas aos ombros, desça o peito em direção ao solo e empurre de volta.', icon: <Dumbbell size={16} /> },
      { id: 'b3', name: 'Prancha Estática', reps: '30 segundos', desc: 'Apoie os antebraços no chão, mantenha o corpo alinhado da cabeça aos calcanhares, contraindo o abdômen.', icon: <Dumbbell size={16} /> },
      { id: 'b4', name: 'Abdominal Básico', reps: '15 vezes', desc: 'Deitado, joelhos dobrados, levante apenas os ombros do chão contraindo o abdômen, sem puxar o pescoço.', icon: <Dumbbell size={16} /> },
      { id: 'b5', name: 'Ponte de Glúteo', reps: '15 vezes', desc: 'Deitado, pés próximos ao quadril, eleve a bacia contraindo os glúteos no topo, depois desça devagar.', icon: <Dumbbell size={16} /> },
      { id: 'b6', name: 'Passada Simples', reps: '10 cada lado', desc: 'Dê um passo à frente, desça o joelho de trás em direção ao chão, mantendo o tronco ereto, depois volte.', icon: <Dumbbell size={16} /> },
      { id: 'b7', name: 'Elevação de Panturrilha', reps: '15 vezes', desc: 'Em pé, suba na ponta dos pés o máximo que puder, segurando um segundo no topo, depois desça.', icon: <Dumbbell size={16} /> },
      { id: 'b8', name: 'Alongamento Gato-Vaca', reps: '10 vezes', desc: 'Em quatro apoios, arqueie as costas para cima soltando o ar (gato), depois desça a barriga para baixo inspirando (vaca).', icon: <Dumbbell size={16} /> },
    ]
  },
  intermediate: {
    title: 'Chama Crescente (Intermediário)',
    icon: Activity,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-100 dark:bg-sky-900/30',
    border: 'border-sky-200 dark:border-sky-800',
    desc: 'Um pouco mais de energia para fortalecer sua disposição diária.',
    rounds: '3 a 4 ciclos fluídos',
    exercises: [
      { id: 'm1', name: 'Agachamento Básico', reps: '15 vezes', desc: 'Mantenha os pés na largura dos ombros, desça o quadril como se fosse sentar em uma cadeira, mantendo o peito erguido.', icon: <Dumbbell size={16} /> },
      { id: 'm2', name: 'Flexão de Joelho', reps: '12 vezes', desc: 'Com os joelhos no chão, mãos alinhadas aos ombros, desça o peito em direção ao solo e empurre de volta.', icon: <Dumbbell size={16} /> },
      { id: 'm3', name: 'Abdominal Básico', reps: '20 vezes', desc: 'Deitado, joelhos dobrados, levante apenas os ombros do chão contraindo o abdômen, sem puxar o pescoço.', icon: <Dumbbell size={16} /> },
      { id: 'm4', name: 'Escalador', reps: '40 segundos', desc: 'Em posição de prancha, traga os joelhos alternadamente em direção ao peito em um ritmo constante.', icon: <Dumbbell size={16} /> },
      { id: 'm5', name: 'Ponte de Glúteo', reps: '15 vezes', desc: 'Deitado, pés próximos ao quadril, eleve a bacia contraindo os glúteos no topo, depois desça devagar.', icon: <Dumbbell size={16} /> },
      { id: 'm6', name: 'Passada Simples', reps: '12 cada lado', desc: 'Dê um passo à frente, desça o joelho de trás em direção ao chão, mantendo o tronco ereto, depois volte.', icon: <Dumbbell size={16} /> },
      { id: 'm7', name: 'Prancha Lateral', reps: '30 segundos cada lado', desc: 'Apoie o antebraço no chão, corpo de lado, eleve o quadril mantendo o alinhamento reto, segure a posição.', icon: <Dumbbell size={16} /> },
      { id: 'm8', name: 'Elevação de Quadril', reps: '15 vezes', desc: 'Deitado, pés próximos ao quadril, eleve a bacia contraindo os glúteos no topo, depois desça devagar.', icon: <Dumbbell size={16} /> },
    ]
  },
  advanced: {
    title: 'Vigor Supremo (Avançado)',
    icon: Dumbbell,
    color: 'text-rose-600 dark:text-rose-400',
    bg: 'bg-rose-100 dark:bg-rose-900/30',
    border: 'border-rose-200 dark:border-rose-800',
    desc: 'Desafio intenso para liberar endorfina e renovar o ânimo.',
    rounds: '4 a 5 ciclos vigorosos',
    exercises: [
      { id: 'a1', name: 'Agachamento com Salto', reps: '15 vezes', desc: 'Agache e, ao subir, impulsione-se para cima saltando, aterrissando suavemente e já descendo para o próximo.', icon: <Dumbbell size={16} /> },
      { id: 'a2', name: 'Agachamento com Salto', reps: '12 vezes', desc: 'Agache e, ao subir, impulsione-se para cima saltando, aterrissando suavemente e já descendo para o próximo.', icon: <Dumbbell size={16} /> },
      { id: 'a3', name: 'Flexão Desafiadora', reps: '15 vezes', desc: 'Com pés elevados em uma cadeira ou sofá, faça a flexão de braços, focando na parte superior do peito.', icon: <Dumbbell size={16} /> },
      { id: 'a4', name: 'Elevação de Pernas', reps: '20 vezes', desc: 'Deitado, mãos sob o quadril, eleve as pernas esticadas até 90 graus e desça devagar sem tocar o chão.', icon: <Dumbbell size={16} /> },
      { id: 'a5', name: 'Escalador Veloz', reps: '60 segundos', desc: 'Em posição de prancha, traga os joelhos alternadamente em direção ao peito em um ritmo acelerado.', icon: <Dumbbell size={16} /> },
      { id: 'a6', name: 'Flexão Declinada', reps: '15 vezes', desc: 'Com pés elevados em uma cadeira ou sofá, faça a flexão de braços, focando na parte superior do peito.', icon: <Dumbbell size={16} /> },
      { id: 'a7', name: 'Elevação de Pernas', reps: '12 cada lado', desc: 'Deitado, mãos sob o quadril, eleve as pernas esticadas até 90 graus e desça devagar sem tocar o chão.', icon: <Dumbbell size={16} /> },
      { id: 'a8', name: 'Prancha Estática', reps: '24 vezes', desc: 'Apoie os antebraços no chão, mantenha o corpo alinhado da cabeça aos calcanhares, contraindo o abdômen.', icon: <Dumbbell size={16} /> },
    ]
  }
};

export const GYM_WORKOUTS = {
  superior: {
    title: 'Força Elevada (Superiores)',
    icon: Activity,
    color: 'text-slate-600 dark:text-slate-400',
    bg: 'bg-slate-100 dark:bg-slate-900/30',
    border: 'border-slate-200 dark:border-slate-800',
    desc: 'Foco em peito, costas, ombros e braços.',
    rounds: '4 séries de 10-12 reps',
    exercises: [
      { id: 'g1', name: 'Supino com Halteres', reps: '12 vezes', desc: 'Deite-se no banco, segure os halteres acima do peito com os braços estendidos. Desça os halteres controladamente até que fiquem próximos ao peito, mantendo os cotovelos em um ângulo de 45 graus, depois empurre de volta à posição inicial.', icon: <Dumbbell size={16} /> },
      { id: 'g2', name: 'Puxada Aberta', reps: '12 vezes', desc: 'Sente-se na máquina, segure a barra com uma pegada aberta. Puxe a barra em direção à parte superior do peito, focando em contrair as costas e aproximar as escápulas, depois retorne lentamente.', icon: <Dumbbell size={16} /> },
      { id: 'g3', name: 'Desenvolvimento Militar', reps: '12 vezes', desc: 'Em pé ou sentado, segure a barra na altura dos ombros. Empurre a barra para cima até estender os braços, mantendo o abdômen contraído para estabilidade, depois desça controladamente.', icon: <Dumbbell size={16} /> },
      { id: 'g4', name: 'Remada Curvada', reps: '12 vezes', desc: 'Incline o tronco para frente mantendo as costas retas. Segure a barra com as mãos na largura dos ombros. Puxe a barra em direção ao abdômen, contraindo as costas, e retorne devagar.', icon: <Dumbbell size={16} /> },
      { id: 'g5', name: 'Rosca Scott', reps: '12 vezes', desc: 'Sente-se no banco Scott, apoie os braços na almofada. Segure a barra ou halteres e faça a flexão dos braços, focando no bíceps, sem tirar os cotovelos do apoio, depois desça controladamente.', icon: <Dumbbell size={16} /> },
      { id: 'g6', name: 'Tríceps Corda', reps: '12 vezes', desc: 'Na polia alta, segure a corda. Mantenha os cotovelos fixos ao lado do corpo e estenda os braços para baixo, separando a corda no final, depois retorne devagar.', icon: <Dumbbell size={16} /> },
    ]
  },
  inferior: {
    title: 'Alicerce de Aço (Inferiores)',
    icon: Activity,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-100 dark:bg-orange-900/30',
    border: 'border-orange-200 dark:border-orange-800',
    desc: 'Foco em quadríceps, posteriores, glúteos e panturrilhas.',
    rounds: '4 séries de 10-12 reps',
    exercises: [
      { id: 'gm1', name: 'Agachamento Livre', reps: '12 vezes', desc: 'Com a barra nas costas (sobre os trapézios), pés na largura dos ombros. Desça o quadril como se fosse sentar, mantendo o peito erguido e joelhos alinhados com os pés, depois suba.', icon: <Dumbbell size={16} /> },
      { id: 'gm2', name: 'Leg Press 45°', reps: '12 vezes', desc: 'Sente-se na máquina, pés na plataforma. Destrave a máquina, desça a plataforma até que os joelhos fiquem em um ângulo de 90 graus, depois empurre de volta sem travar os joelhos.', icon: <Dumbbell size={16} /> },
      { id: 'gm3', name: 'Cadeira Extensora', reps: '12 vezes', desc: 'Sente-se na máquina, ajuste o rolo nas canelas. Estenda as pernas até quase esticá-las completamente, contraindo o quadríceps, depois retorne devagar.', icon: <Dumbbell size={16} /> },
      { id: 'gm4', name: 'Mesa Flexora', reps: '12 vezes', desc: 'Deite-se de bruços na máquina, ajuste o rolo nos calcanhares. Flexione os joelhos trazendo os calcanhares em direção aos glúteos, contraindo o posterior de coxa, depois retorne devagar.', icon: <Dumbbell size={16} /> },
      { id: 'gm5', name: 'Stiff com Barra', reps: '12 vezes', desc: 'Com a barra nas mãos, pés na largura dos ombros. Desça a barra rente às pernas, inclinando o tronco e empurrando o quadril para trás, sentindo o alongamento dos posteriores, depois suba contraindo glúteos.', icon: <Dumbbell size={16} /> },
    ]
  },
  fullbody: {
    title: 'Sinergia Total (Full Body)',
    icon: Dumbbell,
    color: 'text-amber-600 dark:text-amber-400',
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    border: 'border-amber-200 dark:border-amber-800',
    desc: 'Treino completo para o corpo todo.',
    rounds: '3 séries de 10-12 reps',
    exercises: [
      { id: 'ga1', name: 'Levantamento Terra', reps: '10 vezes', desc: 'Pés na largura dos ombros, barra no chão. Agache, segure a barra, mantenha as costas retas e o peito erguido. Levante a barra estendendo pernas e quadril simultaneamente, depois desça controladamente.', icon: <Dumbbell size={16} /> },
      { id: 'ga2', name: 'Supino Inclinado Barra', reps: '12 vezes', desc: 'Deite-se no banco inclinado (30-45 graus). Segure a barra, desça até a parte superior do peito e empurre de volta, focando na parte superior do peitoral.', icon: <Dumbbell size={16} /> },
      { id: 'ga3', name: 'Barra Fixa', reps: 'Falha', desc: 'Segure a barra com pegada aberta. Puxe o corpo para cima até que o queixo passe da barra, mantendo o controle, depois desça devagar.', icon: <Dumbbell size={16} /> },
      { id: 'ga4', name: 'Agachamento Frontal', reps: '10 vezes', desc: 'Barra apoiada na parte frontal dos ombros. Mantenha o tronco o mais ereto possível enquanto desce o quadril, depois suba.', icon: <Dumbbell size={16} /> },
      { id: 'ga5', name: 'Elevação Lateral', reps: '15 vezes', desc: 'Em pé, halteres nas mãos. Eleve os braços para os lados até a altura dos ombros, mantendo uma leve flexão nos cotovelos, depois desça devagar.', icon: <Dumbbell size={16} /> },
      { id: 'ga6', name: 'Elevação de Pernas Barra', reps: '15 vezes', desc: 'Pendurado na barra fixa, eleve as pernas esticadas ou dobradas até a altura do quadril ou peito, contraindo o abdômen, depois desça controladamente.', icon: <Dumbbell size={16} /> },
    ]
  }
};

const PHASES_INFO: Record<number, { name: string; focus: string; tip: string; color: string }> = {
  1: { name: 'Despertar', focus: 'Conexão Corpo & Mente', tip: 'Comece devagar. O objetivo hoje é apenas sentir o seu corpo se movimentando.', color: 'from-gd to-gm' },
  2: { name: 'Hábito Doce', focus: 'Consistência Gentil', tip: 'Não se cobre perfeição. O importante é aparecer para você mesmo todos os dias.', color: 'from-gm to-gd' },
  3: { name: 'Fluidez', focus: 'Ritmo & Respiração', tip: 'Tente sincronizar cada movimento com uma respiração profunda e calma.', color: 'from-sky-400 to-sky-600' },
  4: { name: 'Presença', focus: 'Foco no Agora', tip: 'Se a mente divagar, gentilmente traga o foco de volta para a sensação do exercício.', color: 'from-sky-500 to-sky-700' },
  5: { name: 'Fortalecer', focus: 'Resiliência Interna', tip: 'Sinta a força que você já tem. Cada repetição constrói segurança em si mesmo.', color: 'from-amber-400 to-amber-600' },
  6: { name: 'Energia Vital', focus: 'Disposição & Ânimo', tip: 'Use o exercício como uma ferramenta para renovar sua energia mental.', color: 'from-amber-500 to-amber-700' },
  7: { name: 'Superação', focus: 'Pequenas Vitórias', tip: 'Celebre o fato de ter começado. Cada fase vencida é um carinho na sua autoestima.', color: 'from-orange-400 to-orange-600' },
  8: { name: 'Harmonia', focus: 'Equilíbrio Total', tip: 'Corpo e mente trabalham juntos. Sinta essa integração durante o treino.', color: 'from-orange-500 to-orange-700' },
  9: { name: 'Vigor', focus: 'Confiança Renovada', tip: 'Você está mais forte do que imagina. Deixe essa confiança transbordar para sua vida.', color: 'from-rose-400 to-rose-600' },
  10: { name: 'Plenitude', focus: 'Autocuidado Ativo', tip: 'Treinar é um ato de amor próprio. Aproveite este tempo que é só seu.', color: 'from-rose-500 to-rose-700' },
  11: { name: 'Liberdade', focus: 'Expressão Corporal', tip: 'Sinta a liberdade de se movimentar sem julgamentos. Você é capaz.', color: 'from-indigo-400 to-indigo-600' },
  12: { name: 'Estilo de Vida', focus: 'Bem-Estar Eterno', tip: 'Parabéns! O movimento agora faz parte de quem você é. Siga brilhando.', color: 'from-indigo-500 to-indigo-700' },
};

const LEVEL_WARMUPS: Record<string, string[]> = {
  beginner: ['Respiração profunda (2 min)', 'Soltar as articulações (1 min)', 'Caminhada calma (2 min)'],
  intermediate: ['Polichinelos lentos (2 min)', 'Rotação de punhos e tornozelos (1 min)', 'Agachamento leve (2 min)'],
  advanced: ['Caminhada com joelhos altos (2 min)', 'Alongamento global (1 min)', 'Movimentos livres (2 min)'],
  superior: ['Rotação de ombros (2 min)', 'Alongamento de peitoral (1 min)', 'Ativação de manguito (2 min)'],
  inferior: ['Agachamento sem peso (2 min)', 'Alongamento de quadril (1 min)', 'Elevação de joelhos (2 min)'],
  fullbody: ['Polichinelos (2 min)', 'Alongamento dinâmico (2 min)', 'Rotação de tronco (1 min)'],
  default: ['Respiração suave (1 min)', 'Alongamento leve (2 min)', 'Soltura articular (2 min)']
};

const COACH_TIPS = {
  beginner: {
    tip: "Foque na execução correta de cada movimento. A consistência é mais importante que a intensidade agora.",
    focus: "Forma & Respiração",
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-50 dark:bg-emerald-900/20"
  },
  intermediate: {
    tip: "Tente manter um ritmo constante. Desafie-se a diminuir o tempo de descanso entre as séries gradualmente.",
    focus: "Ritmo & Resistência",
    color: "text-sky-600 dark:text-sky-400",
    bg: "bg-sky-50 dark:bg-sky-900/20"
  },
  advanced: {
    tip: "Explore a conexão mente-músculo. Controle a fase negativa dos exercícios para máxima ativação.",
    focus: "Performance & Intensidade",
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-50 dark:bg-rose-900/20"
  }
};

export const Treinos = React.memo(({ setActiveTab, setActiveSubTab }: { setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
  const { state, toggleWorkout, setExperienceLevel, setEvolutionPhase, addCustomWorkout, deleteCustomWorkout, saveWorkoutSession, awardXP } = useAppContext();
  const { workoutTimer, updateWorkoutTimer } = useTimerContext();
  const { playSound } = useSoundContext();
  const [workoutType, setWorkoutType] = useState<'casa' | 'academia'>('casa');
  const [reminderTime, setReminderTime] = useState('08:00');
  const [reminderDays, setReminderDays] = useState<number[]>([]);
  const [reminderSaved, setReminderSaved] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => JSON.parse(localStorage.getItem('favorites') || '[]'));

  useEffect(() => localStorage.setItem('favorites', JSON.stringify(favorites)), [favorites]);

  const toggleFavorite = (exerciseId: string) => {
    triggerHaptic('light');
    setFavorites(prev => prev.includes(exerciseId) ? prev.filter(id => id !== exerciseId) : [...prev, exerciseId]);
  };

  const shareExercise = (ex: any) => {
    const text = `Confira este exercício: ${ex.name}. ${ex.desc || ''}`;
    if (navigator.share) {
      navigator.share({ title: ex.name, text: text }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      alert('Resumo copiado!');
    }
  };

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showWorkoutSuccess, setShowWorkoutSuccess] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<{ id: string; name: string; reps: string; desc: string; icon: React.ReactNode } | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customExercises, setCustomExercises] = useState<{ name: string; reps: string; desc: string; icon: React.ReactNode; image?: string }[]>([
    { name: '', reps: '', desc: '', icon: <Dumbbell size={16} />, image: '' }
  ]);

  // Workout Tracker State
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [pendingSession, setPendingSession] = useState<WorkoutSession | null>(() => {
    const saved = sessionStorage.getItem('fitness_pendingWorkoutSession');
    return saved ? JSON.parse(saved) : null;
  });

  useEffect(() => {
    if (activeSession) {
      sessionStorage.setItem('fitness_pendingWorkoutSession', JSON.stringify(activeSession));
      setPendingSession(activeSession);
    }
  }, [activeSession]);

  const [restTimer, setRestTimer] = useState<number>(0);
  const [isResting, setIsResting] = useState(false);
  const restIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const initialLevel = (state.experienceLevel as keyof typeof WORKOUTS) || 'intermediate';
  const [activeWorkout, setActiveWorkout] = useState<string>(initialLevel);

  const [exerciseDb, setExerciseDb] = useState<any[]>([]);
  const [isLoadingDb, setIsLoadingDb] = useState(false);

  useEffect(() => {
    const fetchDb = async () => {
      setIsLoadingDb(true);
      try {
        const res = await fetch("https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json");
        const data = await res.json();
        setExerciseDb(data);
      } catch (error) {
        console.error("Error fetching exercise DB:", error);
      } finally {
        setIsLoadingDb(false);
      }
    };
    fetchDb();
  }, []);

    const exerciseImagesMemo = useMemo(() => {
    const map = new Map<string, string>();
    if (!exerciseDb || exerciseDb.length === 0) return map;
    Object.values(EXERCISE_MAPPING).forEach(searchKey => {
      const match = exerciseDb.find(ex => ex.name.toLowerCase().includes(searchKey.toLowerCase()));
      if (match && match.images && match.images.length > 0) {
        map.set(searchKey, `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[0]}`);
      }
    });
    return map;
  }, [exerciseDb]);

  const getExerciseImageFromDb = React.useCallback((exerciseName: string) => {
    const searchKey = EXERCISE_MAPPING[exerciseName];
    if (searchKey) {
      return exerciseImagesMemo.get(searchKey) || null;
    }
    return null;
  }, [exerciseImagesMemo]);

  const getOriginalExercise = React.useCallback((exerciseId: string) => {
    // Search in WORKOUTS
    for (const key in WORKOUTS) {
      const ex = WORKOUTS[key as keyof typeof WORKOUTS].exercises.find(e => e.id === exerciseId);
      if (ex) return ex;
    }
    // Search in GYM_WORKOUTS
    for (const key in GYM_WORKOUTS) {
      const ex = GYM_WORKOUTS[key as keyof typeof GYM_WORKOUTS].exercises.find(e => e.id === exerciseId);
      if (ex) return ex;
    }
    // Search in custom workouts
    for (const type in state.customWorkouts) {
      for (const w of state.customWorkouts[type as 'casa' | 'academia']) {
        const ex = w.exercises.find(e => e.id === exerciseId);
        if (ex) return ex;
      }
    }
    return null;
  }, [state.customWorkouts]);

  // Rest Timer Logic
  useEffect(() => {
    if (isResting && restTimer > 0) {
      restIntervalRef.current = setInterval(() => {
        setRestTimer(prev => {
          if (prev <= 1) {
            setIsResting(false);
            playSound('UI');
            if (restIntervalRef.current) clearInterval(restIntervalRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    }
    return () => {
      if (restIntervalRef.current) clearInterval(restIntervalRef.current);
    };
  }, [isResting, restTimer, playSound]);

  const startWorkout = (workoutData: any) => {
    triggerHaptic('medium');
    playSound('UI');
    const newSession: WorkoutSession = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString(),
      workoutTitle: workoutData.title,
      duration: 0,
      totalVolume: 0,
      totalSets: 0,
      exercises: workoutData.exercises.map((ex: any) => ({
        exerciseId: ex.id,
        name: ex.name,
        notes: '',
        sets: [
          { id: `set-${Date.now()}-0`, type: 'N', weight: 0, reps: 0, completed: false }
        ]
      }))
    };
    setActiveSession(newSession);
    updateWorkoutTimer({ time: 0, running: true, isCountdown: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishWorkout = () => {
    if (!activeSession) return;
    triggerHaptic('success');
    playSound('SUCCESS');

    const finalSession = {
      ...activeSession,
      duration: workoutTimer.time
    };

    saveWorkoutSession(finalSession);
    setActiveSession(null);
    sessionStorage.removeItem('fitness_pendingWorkoutSession');
    setPendingSession(null);
    updateWorkoutTimer({ running: false });
    setShowWorkoutSuccess(true);

    // Award extra XP for finishing
    awardXP(100, 'Treino concluído com sucesso!', 'physical');
  };

  const addSet = (exerciseId: string) => {
    if (!activeSession) return;
    triggerHaptic('light');
    playSound('UI');
    const newSession = { ...activeSession };
    const exercise = newSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const lastSet = exercise.sets[exercise.sets.length - 1];
      exercise.sets.push({
        id: `set-${Date.now()}`,
        type: 'N',
        weight: lastSet?.weight || 0,
        reps: lastSet?.reps || 0,
        completed: false
      });
      setActiveSession(newSession);
    }
  };

  const updateSet = (exerciseId: string, setId: string, updates: Partial<WorkoutSet>) => {
    if (!activeSession) return;
    const newSession = { ...activeSession };
    const exercise = newSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const setIndex = exercise.sets.findIndex(s => s.id === setId);
      if (setIndex !== -1) {
        exercise.sets[setIndex] = { ...exercise.sets[setIndex], ...updates };

        // Recalculate volume and sets
        let volume = 0;
        let sets = 0;
        newSession.exercises.forEach(ex => {
          ex.sets.forEach(s => {
            if (s.completed) {
              volume += (s.weight || 0) * (s.reps || 0);
              sets++;
            }
          });
        });
        newSession.totalVolume = volume;
        newSession.totalSets = sets;

        setActiveSession(newSession);
      }
    }
  };

  const toggleSetCompletion = (exerciseId: string, setId: string) => {
    if (!activeSession) return;
    const exercise = activeSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      const set = exercise.sets.find(s => s.id === setId);
      if (set) {
        const isNowCompleted = !set.completed;
        if (isNowCompleted) {
          triggerHaptic('success');
          playSound('UI');
        } else {
          triggerHaptic('light');
          playSound('UI');
        }
        updateSet(exerciseId, setId, { completed: isNowCompleted });

        if (isNowCompleted) {
          // Start rest timer
          setRestTimer(restTime);
          setIsResting(true);
        }
      }
    }
  };

  const updateNotes = (exerciseId: string, notes: string) => {
    if (!activeSession) return;
    const newSession = { ...activeSession };
    const exercise = newSession.exercises.find(ex => ex.exerciseId === exerciseId);
    if (exercise) {
      exercise.notes = notes;
      setActiveSession(newSession);
    }
  };

  // Sync active workout with state level
  useEffect(() => {
    if (state.experienceLevel && WORKOUTS[state.experienceLevel as keyof typeof WORKOUTS]) {
      setActiveWorkout(state.experienceLevel as keyof typeof WORKOUTS);
    }
  }, [state.experienceLevel]);

  const coachTip = useMemo(() => COACH_TIPS[activeWorkout as keyof typeof COACH_TIPS] || COACH_TIPS.intermediate, [activeWorkout]);

  const restTime = useMemo(() => {
    if (activeWorkout === 'beginner') return 60;
    if (activeWorkout === 'intermediate') return 45;
    return 30;
  }, [activeWorkout]);

  const totalWorkoutsCompleted = useMemo(() => {
    return Object.values(state.workouts || {}).reduce((acc: number, curr: string[]) => acc + (curr.length > 0 ? 1 : 0), 0);
  }, [state.workouts]);

  const showProgressionSuggestion = useMemo(() => {
    if (state.experienceLevel === 'beginner' && totalWorkoutsCompleted >= 10) return true;
    if (state.experienceLevel === 'intermediate' && totalWorkoutsCompleted >= 25) return true;
    return false;
  }, [state.experienceLevel, totalWorkoutsCompleted]);

  const phase = useMemo(() => state.evolutionPhase || 1, [state.evolutionPhase]);
  const currentPhaseInfo = useMemo(() => PHASES_INFO[phase] || PHASES_INFO[1], [phase]);

  const today = useMemo(() => new Date(), []);
  const dayOfWeek = useMemo(() => today.getDay(), [today]);
  const currentWarmup = useMemo(() => LEVEL_WARMUPS[activeWorkout as keyof typeof LEVEL_WARMUPS] || LEVEL_WARMUPS.default, [activeWorkout]);

  const daysInMonth = useMemo(() => new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate(), [today]);
  const startDate = useMemo(() => new Date(state.startDate + 'T00:00:00'), [state.startDate]);
  const currentDay = useMemo(() => {
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    return Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
  }, [today, startDate, daysInMonth]);

  const completedExercises = useMemo(() => state.workouts[currentDay] || [], [state.workouts, currentDay]);

  const handleToggleWorkout = React.useCallback((exId: string) => {
    const isDone = completedExercises.includes(exId);
    toggleWorkout(currentDay, exId);
    if (!isDone) {
      triggerHaptic('success');
      playSound('SUCCESS');
      // Reset and start timer for rest/next set tracking
      updateWorkoutTimer({ time: 0, running: true, isCountdown: false });
    }
  }, [completedExercises, toggleWorkout, currentDay, playSound, updateWorkoutTimer]);

  const formatTime = React.useCallback((s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }, []);

  const getAnteriorData = React.useCallback((exerciseName: string, setIndex: number) => {
    // Look for the most recent session that included this exercise
    const lastSession = [...state.workoutHistory]
      .reverse()
      .find(session => session.exercises.some(ex => ex.name === exerciseName));

    if (!lastSession) return "---";

    const lastEx = lastSession.exercises.find(ex => ex.name === exerciseName);
    if (!lastEx) return "---";

    // Try to find the same set index, or the last set
    const lastSet = lastEx.sets[setIndex] || lastEx.sets[lastEx.sets.length - 1];
    if (!lastSet) return "---";

    return `${lastSet.weight}kg x ${lastSet.reps}`;
  }, [state.workoutHistory]);

  const workout = useMemo(() => {
    const baseWorkouts = workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS;
    const customOnes = state.customWorkouts?.[workoutType] || [];

    if (activeWorkout in baseWorkouts) {
      return baseWorkouts[activeWorkout as keyof typeof baseWorkouts];
    }

    const custom = customOnes.find(w => w.id === activeWorkout);
    if (custom) {
      return {
        title: custom.title,
        icon: Dumbbell,
        color: 'text-indigo-600 dark:text-indigo-400',
        bg: 'bg-indigo-100 dark:bg-indigo-900/30',
        border: 'border-indigo-200 dark:border-indigo-800',
        desc: 'Série personalizada criada por você.',
        rounds: 'Série Única',
        exercises: custom.exercises
      };
    }

    return workoutType === 'casa' ? WORKOUTS.intermediate : GYM_WORKOUTS.superior;
  }, [workoutType, activeWorkout, state.customWorkouts]);

  const [exerciseSuggestions, setExerciseSuggestions] = useState<any[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState<number | null>(null);

  const handleExerciseNameChange = (idx: number, value: string) => {
    const newExs = [...customExercises];
    newExs[idx].name = value;
    setCustomExercises(newExs);

    if (value.length > 2) {
      // First try to find in local DB
      const localImage = getExerciseImageFromDb(value);
      if (localImage) {
        const updatedExs = [...customExercises];
        updatedExs[idx].image = localImage;
        setCustomExercises(updatedExs);
      }
    }
  };

  const handleAddCustomWorkout = React.useCallback(() => {
    if (!customTitle.trim() || customExercises.some(ex => !ex.name.trim())) {
      return;
    }

    triggerHaptic('success');
    const newWorkout: CustomWorkout = {
      id: `custom-${Date.now()}`,
      title: customTitle,
      exercises: customExercises.map((ex, i) => ({
        ...ex,
        id: `ex-${Date.now()}-${i}`,
        image: ex.image
      }))
    };

    addCustomWorkout(workoutType, newWorkout);
    playSound('SUCCESS');
    setShowCustomModal(false);
    setCustomTitle('');
    setCustomExercises([{ name: '', reps: '', desc: '', icon: <Dumbbell size={16} />, image: '' }]);
    setActiveWorkout(newWorkout.id);
  }, [customTitle, customExercises, addCustomWorkout, workoutType, playSound]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.15 }}
      className={cn(
        "space-y-6 sm:space-y-8 min-h-screen",
        activeSession ? "pt-[64px] md:pt-[80px]" : "pt-20 md:pt-28"
      )}
    >
      {/* Progression Suggestion Banner */}
      {showProgressionSuggestion && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={{ duration: 0.15 }}
          className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-4 text-white shadow-lg border border-white/20 overflow-hidden"
        >
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <Target size={20} />
              </div>
              <div>
                <p className="text-sm font-bold">Pronto para o próximo nível?</p>
                <p className="text-[10px] opacity-80">Você já completou {totalWorkoutsCompleted} treinos! Que tal mudar para o nível {state.experienceLevel === 'beginner' ? 'Intermediário' : 'Avançado'}?</p>
              </div>
            </div>
            <button
              onClick={() => {
                playSound('SUCCESS');
                setExperienceLevel(state.experienceLevel === 'beginner' ? 'intermediate' : 'advanced');
              }}
              className="bg-white text-indigo-600 px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-opacity-90 transition-all shrink-0"
            >
              Subir de Nível
            </button>
          </div>
        </motion.div>
      )}

      {/* Workout Type Selector */}
      {!activeSession && (
        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <Info className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={20} />
          <p className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
            <strong>Aviso:</strong> Os exercícios e séries presentes neste aplicativo são apenas sugestões. Consulte sempre um profissional especializado antes de iniciar qualquer atividade. O uso deste aplicativo não garante resultados, como ganho de massa muscular ou perda de peso.
          </p>
        </div>
      )}
      {!activeSession && (
        <div className="grid grid-cols-2 bg-white/40 dark:bg-black/20 p-1.5 rounded-2xl border border-white/20 backdrop-blur-md shadow-inner">
          <button
            onClick={() => {
              playSound('UI');
              setWorkoutType('casa');
              setActiveWorkout('intermediate');
              updateWorkoutTimer({ time: 0, running: false, isCountdown: false });
            }}
            className={cn(
              "flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 py-3 sm:py-4 rounded-xl text-[12px] sm:text-sm font-black transition-all duration-300",
              workoutType === 'casa'
                ? "bg-gd text-white shadow-[0_4px_12px_rgba(194,65,12,0.3)] scale-[1.02]"
                : "text-gr hover:bg-white/50 dark:hover:bg-white/5"
            )}
          >
            <div className={cn("p-1.5 rounded-lg transition-colors", workoutType === 'casa' ? "bg-white/20" : "bg-black/5 dark:bg-white/10")}>
              <Activity size={18} className="sm:w-5 sm:h-5" />
            </div>
            <span className="text-center leading-tight uppercase tracking-wide">Treinos em Casa</span>
          </button>
          <button
            onClick={() => {
              playSound('UI');
              setWorkoutType('academia');
              setActiveWorkout('superior');
              updateWorkoutTimer({ time: 0, running: false, isCountdown: false });
            }}
            className={cn(
              "flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 py-3 sm:py-4 rounded-xl text-[12px] sm:text-sm font-black transition-all duration-300",
              workoutType === 'academia'
                ? "bg-slate-800 dark:bg-slate-700 text-white shadow-[0_4px_12px_rgba(30,41,59,0.3)] scale-[1.02]"
                : "text-gr hover:bg-white/50 dark:hover:bg-white/5"
            )}
          >
            <div className={cn("p-1.5 rounded-lg transition-colors", workoutType === 'academia' ? "bg-white/20" : "bg-black/5 dark:bg-white/10")}>
              <Dumbbell size={18} className="sm:w-5 sm:h-5" />
            </div>
            <span className="text-center leading-tight uppercase tracking-wide">Treinos na Academia</span>
          </button>
        </div>
      )}

      {/* Top Section: Evolution & Level/Timer */}
      {!activeSession && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* New: Quick Link to Desafios & Reminder */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a href="#desafios-section" className="bg-gradient-to-r from-gd to-gm rounded-2xl p-5 sm:p-6 shadow-sm border border-gd/20 flex items-center justify-between group hover:shadow-md transition-all">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">Desafios Diários</h3>
                <p className="text-xs sm:text-sm text-white/80">Complete seus desafios e ganhe XP!</p>
              </div>
              <div className="bg-white/20 p-3 rounded-full group-hover:bg-white/30 transition-all">
                <Target size={24} className="text-white" />
              </div>
            </a>

            <button onClick={() => { playSound('UI'); setActiveSubTab('treinos-personalizados'); setActiveTab('calendario'); }} className="bg-white dark:bg-sb rounded-2xl p-5 sm:p-6 shadow-sm border border-gd/20 dark:border-white/10 flex items-center justify-between group hover:shadow-md transition-all text-left">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-dk dark:text-white">Lembrete de Treino</h3>
                <p className="text-xs sm:text-sm text-gr dark:text-gray-400">Configure alertas para não esquecer</p>
              </div>
              <div className="bg-gd/10 p-3 rounded-full group-hover:bg-gd/20 transition-all text-gd">
                <Bell size={24} />
              </div>
            </button>
          </div>

          {/* Left: Evolution Phase */}
          <div className={cn(glassCardClass, "p-5 sm:p-6 h-fit")}>
            <CardGlow />
            <div className="relative z-10">
              <div className={cn("text-[10px] font-bold tracking-[2.5px] uppercase mb-5 sm:mb-6 flex items-center gap-2", workoutType === 'casa' ? "text-gd" : "text-orange-600 dark:text-orange-400")}>
                <Activity size={14} /> ✦ {workoutType === 'academia' ? 'Jornada de Força' : 'Jornada de Bem-Estar'}
              </div>

              <div className="space-y-5 sm:space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center font-black text-lg sm:text-xl shadow-lg",
                      workoutType === 'academia' ? "bg-slate-800 text-white" : `bg-gradient-to-br text-white ${currentPhaseInfo.color}`
                    )}>
                      {phase}
                    </div>
                    <div>
                      <p className="text-lg sm:text-xl font-black text-dk dark:text-white">{currentPhaseInfo.name}</p>
                      <p className="text-[10px] sm:text-xs font-bold uppercase tracking-tighter text-gd">Foco: {currentPhaseInfo.focus}</p>
                    </div>
                  </div>
                  <div className="flex gap-1.5 sm:gap-2">
                    <button
                      onClick={() => {
                        playSound('UI');
                        setEvolutionPhase(Math.max(1, phase - 1));
                      }}
                      className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center border rounded-lg sm:rounded-xl transition-all font-bold bg-white/50 dark:bg-white/5 border-white/20 text-dk dark:text-white hover:bg-white dark:hover:bg-white/10"
                    >
                      -
                    </button>
                    <button
                      onClick={() => {
                        playSound('UI');
                        setEvolutionPhase(Math.min(12, phase + 1));
                      }}
                      className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center rounded-lg sm:rounded-xl transition-all font-bold shadow-sm text-white bg-gd hover:bg-gm"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5 sm:space-y-2">
                  <div className="flex justify-between text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-gr dark:text-gray-400">
                    <span>Caminho Percorrido</span>
                    <span>{Math.round((phase / 12) * 100)}%</span>
                  </div>
                  <div className="h-4 sm:h-5 rounded-full overflow-hidden border p-1 bg-white/40 dark:bg-white/5 border-white/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${(phase / 12) * 100}%` }}
                      className={`h-full rounded-full transition-all duration-500 shadow-sm bg-gradient-to-r ${currentPhaseInfo.color}`}
                    />
                  </div>
                </div>

                <div className="rounded-xl p-3 sm:p-4 border bg-white/40 dark:bg-white/5 border-white/20">
                  <div className="flex items-center gap-3 mb-2 sm:mb-3">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-gd/20 text-gd">
                      <Heart size={14} />
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-dk dark:text-white">
                      {workoutType === 'academia' ? 'Foco do Treino' : 'Dica para o Coração & Mente'}
                    </h4>
                  </div>
                  <p className="text-[11px] sm:text-xs leading-relaxed text-gr dark:text-gray-400">
                    {currentPhaseInfo.tip}
                  </p>
                </div>

                <div className="rounded-xl p-3 sm:p-4 border bg-white/40 dark:bg-white/5 border-white/20">
                  <div className="flex items-center gap-3 mb-2 sm:mb-3">
                    <div className="p-1.5 sm:p-2 rounded-lg bg-gd/20 text-gd">
                      <RotateCcw size={14} />
                    </div>
                    <h4 className="text-xs sm:text-sm font-bold text-dk dark:text-white">
                      {workoutType === 'academia' ? 'Preparando o Corpo' : 'Para Começar Bem'}
                    </h4>
                  </div>
                  <ul className="space-y-1.5 sm:space-y-2">
                    {currentWarmup.map((item, i) => (
                      <li key={i} className="flex items-center gap-2 text-[11px] sm:text-xs text-gr dark:text-gray-400">
                        <div className="w-1 h-1 rounded-full bg-gd" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Coach's Tip Card */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn("rounded-2xl p-4 sm:p-5 shadow-sm border transition-all duration-500", coachTip.bg, "border-white/10")}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className={cn("p-2 rounded-xl bg-white/50 dark:bg-black/20", coachTip.color)}>
                      <Target size={18} />
                    </div>
                    <div>
                      <h4 className={cn("text-xs font-black uppercase tracking-wider", coachTip.color)}>Dica do Treinador</h4>
                      <p className="text-[10px] font-bold opacity-70">Foco: {coachTip.focus}</p>
                    </div>
                  </div>
                  <p className="text-[11px] sm:text-xs leading-relaxed text-dk dark:text-white/80 italic">
                    "{coachTip.tip}"
                  </p>
                </motion.div>
              </div>

              <p className="text-[9px] sm:text-[10px] text-[#6b7280] dark:text-gray-400 mt-4 italic text-center">
                Respeite o seu tempo. O bem-estar é uma jornada, não uma corrida.
              </p>
            </div>
          </div>

          {/* Right: Level Experience & Timer */}
          <div className="space-y-4 sm:space-y-6">
            <div className={cn(glassCardClass, "p-5 sm:p-6")}>
              <CardGlow />
              <div className="relative z-10">
                <div className={cn("text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2", workoutType === 'casa' ? "text-gd" : "text-orange-600 dark:text-orange-400")}>
                  <Dumbbell size={14} /> ✦ {workoutType === 'academia' ? 'Foco Muscular' : 'Nível de Experiência'}
                </div>
                <div className="flex flex-col gap-2 sm:gap-3">
                  {(Object.keys(workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS) as Array<keyof typeof WORKOUTS>).map((key) => {
                    const w = workoutType === 'casa' ? WORKOUTS[key] : GYM_WORKOUTS[key];
                    const WIcon = w.icon;
                    const isActive = activeWorkout === key;
                    return (
                      <button
                        key={key}
                        onClick={() => {
                          playSound('UI');
                          setExperienceLevel(key);
                          setActiveWorkout(key);
                        }}
                        className={cn(
                          "flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 rounded-xl font-bold transition-all border-2 text-left",
                          isActive
                            ? `${w.bg} ${w.border} ${w.color} shadow-sm`
                            : "bg-white/40 dark:bg-white/5 border-transparent text-gr dark:text-gray-400 hover:border-white/20"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          <div className={cn("p-1.5 sm:p-2 rounded-lg", isActive ? "bg-white/50 dark:bg-black/20" : "bg-gray-100 dark:bg-white/5")}>
                            <WIcon size={18} />
                          </div>
                          <div>
                            <div className="text-xs sm:text-sm">{w.title}</div>
                            <div className="text-[9px] sm:text-[10px] font-normal opacity-70">{w.desc}</div>
                          </div>
                        </div>
                        {isActive && <CheckCircle2 size={16} />}
                      </button>
                    );
                  })}

                  {/* Custom Workouts */}
                  {(state.customWorkouts?.[workoutType] || []).map((w) => {
                    const isActive = activeWorkout === w.id;
                    return (
                      <div key={w.id} className="relative group">
                        <button
                          onClick={() => {
                            playSound('UI');
                            setActiveWorkout(w.id);
                          }}
                          className={cn(
                            "w-full flex items-center justify-between px-4 sm:px-5 py-3 sm:py-4 rounded-xl font-bold transition-all border-2 text-left",
                            isActive
                              ? workoutType === 'casa'
                                ? "bg-indigo-100 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 shadow-sm"
                                : "bg-orange-100 dark:bg-orange-900/30 border-orange-200 dark:border-orange-800 text-orange-600 dark:text-orange-400 shadow-sm"
                              : "bg-white/40 dark:bg-white/5 border-transparent text-gr dark:text-gray-400 hover:border-white/20"
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <div className={cn("p-1.5 sm:p-2 rounded-lg", isActive ? "bg-white/50 dark:bg-black/20" : "bg-gray-100 dark:bg-white/5")}>
                              <Dumbbell size={18} />
                            </div>
                            <div>
                              <div className="text-xs sm:text-sm">{w.title}</div>
                              <div className="text-[9px] sm:text-[10px] font-normal opacity-70">Série Personalizada</div>
                            </div>
                          </div>
                          {isActive && <CheckCircle2 size={16} />}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playSound('UI');
                            deleteCustomWorkout(workoutType, w.id);
                            if (activeWorkout === w.id) setActiveWorkout('intermediate');
                          }}
                          className="absolute right-10 top-1/2 -translate-y-1/2 p-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}

                  <button
                    onClick={() => {
                      playSound('UI');
                      setShowCustomModal(true);
                    }}
                    className="flex items-center justify-center gap-2 px-4 py-4 rounded-xl font-black border-2 border-dashed border-gd/30 text-gd hover:bg-gd/5 transition-all"
                  >
                    <Plus size={18} />
                    <span>Criar Série Personalizada</span>
                  </button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Workout Tracker View */}
      {activeSession && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6"
        >
          {/* Top Status Bar */}
          <div className="sticky top-[64px] md:top-[80px] z-40 bg-white/80 dark:bg-black/80 backdrop-blur-2xl border-b border-black/5 dark:border-white/10 p-5 sm:p-6 rounded-b-3xl flex flex-col gap-5 shadow-[0_4px_30px_rgba(0,0,0,0.03)] transition-all duration-300">
            {/* Top Row: Back, Title, Finish */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => {
                    playSound('UI');
                    setShowCancelModal(true);
                  }}
                  className="w-11 h-11 flex items-center justify-center bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors shrink-0 border border-transparent hover:border-black/10 dark:hover:border-white/10"
                  aria-label="Voltar e Cancelar Treino"
                >
                  <ChevronLeft size={24} className="text-dk dark:text-white" />
                </button>
                <div className="flex flex-col">
                  <h2 className="text-base sm:text-lg font-black text-dk dark:text-white leading-tight truncate max-w-[150px] sm:max-w-[300px]">
                    {workoutType === 'academia' ? 'Treino na Academia' : 'Treino em Casa'}
                  </h2>
                  <p className="text-xs sm:text-sm text-gr dark:text-gray-400 font-medium truncate max-w-[150px] sm:max-w-[300px] mt-0.5">
                    {activeSession.workoutTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={finishWorkout}
                className="bg-gd hover:bg-gm text-white px-5 sm:px-6 py-3 rounded-xl font-black text-sm sm:text-base shadow-lg shadow-gd/30 transition-all flex items-center gap-2.5 shrink-0"
              >
                <Save size={18} />
                <span className="hidden sm:inline">Finalizar Treino</span>
              </button>
            </div>

            {/* Stats Row */}
            <div className="flex items-center justify-between bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/5 rounded-[20px] p-4 sm:p-5">
              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gr dark:text-gray-400 uppercase tracking-widest mb-1.5">
                  <Timer size={14} className="text-sky-500" />
                  <span>Duração</span>
                </div>
                <span className="text-lg sm:text-xl font-black text-sky-500 tabular-nums leading-none">
                  {formatTime(workoutTimer.time)}
                </span>
              </div>

              <div className="w-px h-10 bg-black/10 dark:bg-white/10 mx-2"></div>

              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gr dark:text-gray-400 uppercase tracking-widest mb-1.5">
                  <Weight size={14} className="text-indigo-500" />
                  <span>Volume</span>
                </div>
                <span className="text-lg sm:text-xl font-black text-dk dark:text-white tabular-nums leading-none">
                  {activeSession.totalVolume} <span className="text-xs sm:text-sm text-gr dark:text-gray-500 font-bold">kg</span>
                </span>
              </div>

              <div className="w-px h-10 bg-black/10 dark:bg-white/10 mx-2"></div>

              <div className="flex flex-col items-center flex-1">
                <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-gr dark:text-gray-400 uppercase tracking-widest mb-1.5">
                  <ListChecks size={14} className="text-emerald-500" />
                  <span>Séries</span>
                </div>
                <span className="text-lg sm:text-xl font-black text-dk dark:text-white tabular-nums leading-none">
                  {activeSession.totalSets}
                </span>
              </div>
            </div>
          </div>

          {/* Persistent Rest Timer */}
          <div className="bg-white dark:bg-sb rounded-[32px] p-4 sm:p-6 shadow-xl border border-white/20 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-sky-500/10 flex items-center justify-center text-sky-500 shrink-0">
                <Timer size={20} className={isResting ? "animate-pulse" : ""} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-dk dark:text-white truncate">Timer de Descanso</h3>
                <p className="text-[10px] sm:text-xs text-gr dark:text-gray-400 truncate">Entre exercícios e séries</p>
              </div>
            </div>

            <div className="flex items-center justify-between w-full sm:w-auto gap-2 sm:gap-6">
              <div className="flex items-center gap-1 sm:gap-3">
                <button
                  onClick={() => { playSound('UI'); setRestTimer(Math.max(0, restTimer - 15)); }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-dk dark:text-white shrink-0"
                >
                  <Minus size={16} />
                </button>
                <div className="text-2xl sm:text-3xl font-black font-mono w-16 sm:w-24 text-center tabular-nums text-sky-500 shrink-0">
                  {formatTime(restTimer)}
                </div>
                <button
                  onClick={() => { playSound('UI'); setRestTimer(restTimer + 15); }}
                  className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-black/5 dark:bg-white/5 flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 transition-colors text-dk dark:text-white shrink-0"
                >
                  <Plus size={16} />
                </button>
              </div>

              <button
                onClick={() => {
                  playSound('UI');
                  if (isResting) {
                    setIsResting(false);
                  } else {
                    if (restTimer === 0) setRestTimer(restTime);
                    setIsResting(true);
                  }
                }}
                className={cn(
                  "px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-xl font-black text-xs sm:text-sm transition-all flex items-center gap-1.5 sm:gap-2 min-w-[90px] sm:min-w-[120px] justify-center shrink-0",
                  isResting
                    ? "bg-rose-500 hover:bg-rose-600 text-white shadow-lg shadow-rose-500/20"
                    : "bg-sky-500 hover:bg-sky-600 text-white shadow-lg shadow-sky-500/20"
                )}
              >
                {isResting ? <Square size={14} className="fill-current" /> : <Play size={14} className="fill-current" />}
                {isResting ? 'Parar' : 'Iniciar'}
              </button>
            </div>
          </div>

          {/* Exercise List for Tracker */}
          <div className="space-y-8">
            {activeSession.exercises.map((ex) => {
              const exerciseImage = getExerciseImageFromDb(ex.name);
              return (
                <motion.div
                  key={ex.exerciseId}
                  initial={{ opacity: 1, scale: 1 }}
                  animate={{
                    opacity: ex.sets.every(s => s.completed) ? 0.8 : 1,
                    scale: ex.sets.every(s => s.completed) ? 0.98 : 1
                  }}
                  className="bg-white dark:bg-sb rounded-[32px] p-4 sm:p-6 shadow-xl border border-white/20 dark:border-white/10 space-y-6"
                >
                  {/* Exercise Header */}
                  <div className="flex items-start gap-4">
                    <div
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border border-black/5 dark:border-white/10 shrink-0 bg-black/5 dark:bg-white/5 flex items-center justify-center cursor-pointer"
                      onClick={() => {
                        playSound('UI');
                        const originalEx = getOriginalExercise(ex.exerciseId);
                        setSelectedExercise({
                          id: ex.exerciseId,
                          name: ex.name,
                          reps: originalEx?.reps || '',
                          desc: originalEx?.desc || '',
                          icon: originalEx?.icon || <Dumbbell size={16} />
                        });
                      }}
                    >
                      {ex.image || exerciseImage ? (
                        <img
                          src={ex.image || exerciseImage || ''}
                          alt={ex.name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center w-full h-full bg-gray-200 text-gray-500 text-[10px] p-1 text-center">
                          <ImageOff size={20} />
                          <span>Sem imagem</span>
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg sm:text-xl font-black text-sky-500 truncate">{ex.name}</h3>
                        <div className="flex items-center gap-2">
                          <button onClick={() => toggleFavorite(ex.exerciseId)} className={cn("p-2 rounded-full transition-colors", favorites.includes(ex.exerciseId) ? "text-rose-500" : "text-gr dark:text-gray-400 hover:text-rose-500")}>
                            <Heart size={20} className={favorites.includes(ex.exerciseId) ? "fill-current" : ""} />
                          </button>
                          <button onClick={() => shareExercise(ex)} className="p-2 rounded-full text-gr dark:text-gray-400 hover:text-sky-500 transition-colors">
                            <Share2 size={20} />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-2.5 text-gr dark:text-gray-400 bg-black/5 dark:bg-white/5 px-3.5 py-2.5 rounded-xl transition-all focus-within:bg-black/10 dark:focus-within:bg-white/10 focus-within:ring-2 focus-within:ring-gd/30 border border-transparent">
                        <MessageSquare size={16} className="shrink-0" />
                        <input
                          type="text"
                          placeholder="RPE alvo, ajuste na máquina..."
                          value={ex.notes}
                          onChange={(e) => updateNotes(ex.exerciseId, e.target.value)}
                          className="bg-transparent border-none focus:ring-0 p-0 text-xs sm:text-sm w-full placeholder:text-gr/50 outline-none font-medium"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Series List */}
                  <div className="space-y-2 mt-4">
                    {/* Header */}
                    <div className="flex items-center text-[10px] font-bold text-gr dark:text-gray-400 uppercase tracking-widest px-1 mb-2">
                      <div className="w-6 sm:w-8 text-center shrink-0">Série</div>
                      <div className="flex-1 min-w-0 hidden sm:block px-2">Anterior</div>
                      <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0">KG</div>
                      <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0">Reps</div>
                      <div className="w-10 sm:w-12 text-center shrink-0">PSE</div>
                      <div className="w-8 sm:w-12 text-center shrink-0"><ListChecks size={16} className="mx-auto" /></div>
                    </div>
                    {/* Rows */}
                    {ex.sets.map((set, idx) => (
                      <motion.div
                        key={set.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className={cn(
                          "flex items-center p-1.5 sm:p-2 rounded-xl transition-all duration-300",
                          set.completed ? "bg-emerald-500/10 dark:bg-emerald-500/20" : "bg-black/5 dark:bg-white/5"
                        )}
                      >
                        <div className="w-6 sm:w-8 text-center font-black text-sm text-dk dark:text-white shrink-0">
                          {set.type === 'W' ? 'W' : idx + 1}
                        </div>
                        <div className="flex-1 min-w-0 hidden sm:flex flex-col justify-center px-2">
                          <span className="text-[10px] sm:text-xs text-gr dark:text-gray-400 font-medium truncate block">
                            {getAnteriorData(ex.name, idx) || '-'}
                          </span>
                        </div>
                        <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0 px-1">
                          <input
                            type="number"
                            placeholder="0"
                            value={set.weight || ''}
                            onChange={(e) => updateSet(ex.exerciseId, set.id, { weight: parseFloat(e.target.value) || 0 })}
                            className="w-full min-w-[40px] bg-white dark:bg-black/40 border border-black/5 dark:border-white/5 rounded-xl p-2 sm:p-2.5 text-center text-sm font-black text-dk dark:text-white focus:ring-2 focus:ring-gd outline-none shadow-sm transition-all placeholder:text-black/20 dark:placeholder:text-white/20"
                          />
                        </div>
                        <div className="flex-1 sm:w-16 sm:flex-none text-center shrink-0 px-1">
                          <input
                            type="number"
                            placeholder="0"
                            value={set.reps || ''}
                            onChange={(e) => updateSet(ex.exerciseId, set.id, { reps: parseInt(e.target.value) || 0 })}
                            className="w-full min-w-[40px] bg-white dark:bg-black/40 border border-black/5 dark:border-white/5 rounded-xl p-2 sm:p-2.5 text-center text-sm font-black text-dk dark:text-white focus:ring-2 focus:ring-gd outline-none shadow-sm transition-all placeholder:text-black/20 dark:placeholder:text-white/20"
                          />
                        </div>
                        <div className="w-10 sm:w-12 text-center shrink-0 px-1">
                          <button
                            onClick={() => {
                              const nextRpe = ((set.rpe || 0) % 10) + 1;
                              updateSet(ex.exerciseId, set.id, { rpe: nextRpe });
                            }}
                            className="w-full bg-white dark:bg-black/40 border border-white/20 dark:border-white/10 rounded-lg py-1.5 text-[10px] font-black text-gr dark:text-gray-400 hover:text-gd transition-colors"
                          >
                            {set.rpe || 'PSE'}
                          </button>
                        </div>
                        <div className="w-8 sm:w-12 flex justify-center shrink-0">
                          <button
                            onClick={() => toggleSetCompletion(ex.exerciseId, set.id)}
                            className={cn(
                              "w-8 h-8 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all border",
                              set.completed
                                ? "bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/30 scale-105"
                                : "bg-white dark:bg-black/40 border-black/10 dark:border-white/10 text-gr dark:text-gray-400 hover:border-emerald-500/50 hover:text-emerald-500"
                            )}
                          >
                            <motion.div
                              initial={false}
                              animate={{ scale: set.completed ? [1, 1.2, 1] : 1 }}
                              transition={{ duration: 0.15 }}
                            >
                              <CheckCircle2 size={16} className={set.completed ? "fill-current" : ""} />
                            </motion.div>
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Add Set Button */}
                  <button
                    onClick={() => addSet(ex.exerciseId)}
                    className="w-full py-3.5 sm:py-4 mt-2 rounded-2xl border-2 border-dashed border-black/10 dark:border-white/10 text-gr dark:text-gray-400 font-bold text-xs flex items-center justify-center gap-2 hover:bg-black/5 dark:hover:bg-white/5 hover:border-gd/50 hover:text-gd transition-all"
                  >
                    <PlusCircle size={16} />
                    Adicionar Série
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Cancel Workout Button */}
          <button
            onClick={() => {
              playSound('UI');
              setShowCancelModal(true);
            }}
            className="w-full py-4 rounded-2xl font-bold text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all text-sm"
          >
            Cancelar Treino
          </button>
        </motion.div>
      )}

      {/* Workout List Section */}
      {!activeSession && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          <div className="space-y-4 sm:space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeWorkout}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.15 }}
                className={cn("rounded-[32px] p-5 sm:p-6 shadow-xl transition-all duration-500", workoutType === 'casa' ? "bg-white dark:bg-sb border border-gd/10 dark:border-white/5" : "bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800")}
              >
                <div className="flex justify-between items-start mb-5 sm:mb-6">
                  <div>
                    <h3 className="text-lg sm:text-xl font-bold flex items-center gap-2 text-dk dark:text-white">
                      Série {workout.title}
                    </h3>
                    <p className="text-xs sm:text-sm mt-1 text-gr dark:text-gray-400">{workout.desc}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={cn("text-[10px] sm:text-xs font-bold px-2 sm:px-3 py-1 rounded-full", workout.bg, workout.color)}>
                      {workout.rounds}
                    </span>
                    <button
                      onClick={() => startWorkout(workout)}
                      className="bg-gd hover:bg-gm text-white px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-wider shadow-lg shadow-gd/20 transition-all flex items-center gap-2"
                    >
                      <Play size={14} fill="currentColor" />
                      Iniciar Treino
                    </button>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Resume Session Card */}
            {pendingSession && !activeSession && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/40 dark:bg-white/5 backdrop-blur-md rounded-[32px] p-5 sm:p-6 shadow-xl border border-gd/20 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-5 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-gd/5 to-transparent pointer-events-none" />
                <div className="relative z-10 text-center sm:text-left">
                  <h4 className="text-sm sm:text-base font-black text-gd flex items-center justify-center sm:justify-start gap-2">
                    <Timer size={16} />
                    Treino em Andamento
                  </h4>
                  <p className="text-xs sm:text-sm text-gr dark:text-gray-400 mt-1 font-medium">Você tem as séries de <strong>{pendingSession.workoutTitle}</strong> salvas. O que deseja fazer?</p>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto relative z-10">
                  <button
                    onClick={() => {
                      playSound('UI');
                      sessionStorage.removeItem('fitness_pendingWorkoutSession');
                      setPendingSession(null);
                      updateWorkoutTimer({ running: false, time: 0 });
                    }}
                    className="flex-1 sm:flex-none px-4 py-3 rounded-2xl text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors"
                  >
                    Descartar
                  </button>
                  <button
                    onClick={() => {
                      playSound('UI');
                      setActiveSession(pendingSession);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex-1 sm:flex-none px-6 py-3 rounded-2xl text-xs font-black bg-gd text-white shadow-lg shadow-gd/20 transition-all hover:bg-gm flex items-center justify-center gap-2"
                  >
                    <Play fill="currentColor" size={14} />
                    Retomar
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      <Desafios />

      {/* Exercise Detail Modal */}
      <AnimatePresence>
        {selectedExercise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="bg-white dark:bg-sb rounded-[32px] overflow-hidden w-full max-w-lg shadow-2xl border border-white/10"
            >
              <div className="relative h-64 sm:h-80 w-full bg-black/5 dark:bg-white/5 flex items-center justify-center">
                {getExerciseImageFromDb(selectedExercise.name) ? (
                  <img
                    src={getExerciseImageFromDb(selectedExercise.name) || ''}
                    alt={selectedExercise.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center w-full h-full bg-gray-200 text-gray-500 text-sm p-4 text-center">
                    <ImageOff size={48} />
                    <span>Sem imagem</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <button
                  onClick={() => { playSound('UI'); setSelectedExercise(null); }}
                  className="absolute top-4 right-4 p-2 bg-black/30 backdrop-blur-md text-white rounded-full border border-white/20 hover:bg-black/50 transition-all"
                >
                  <X size={20} />
                </button>
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-gd text-white text-[10px] font-black px-2 py-0.5 rounded-lg uppercase tracking-widest shadow-lg">
                      {selectedExercise.reps}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white drop-shadow-md">
                    {selectedExercise.name}
                  </h3>
                </div>
              </div>

              <div className="p-6 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-[2px] text-gd">Instruções de Execução</h4>
                  <p className="text-sm sm:text-base text-gr dark:text-gray-300 leading-relaxed">
                    {selectedExercise.desc}
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  {!activeSession && (
                    <button
                      onClick={() => {
                        playSound('SUCCESS');
                        handleToggleWorkout(selectedExercise.id);
                        setSelectedExercise(null);
                      }}
                      className={cn(
                        "w-full py-4 rounded-2xl font-black transition-all shadow-lg flex items-center justify-center gap-3 text-base",
                        completedExercises.includes(selectedExercise.id)
                          ? "bg-gray-100 dark:bg-white/10 text-gr dark:text-gray-400"
                          : "bg-gd hover:bg-gm text-white"
                      )}
                    >
                      {completedExercises.includes(selectedExercise.id) ? (
                        <>
                          <RotateCcw size={20} />
                          Refazer Exercício
                        </>
                      ) : (
                        <>
                          <CheckCircle2 size={20} />
                          Concluir Exercício
                        </>
                      )}
                    </button>
                  )}

                  <button
                    onClick={() => { playSound('UI'); setSelectedExercise(null); }}
                    className="w-full py-4 rounded-2xl font-bold text-gr dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-white/5 transition-all text-sm"
                  >
                    Voltar para a Série
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Workout Modal */}
      <AnimatePresence>
        {showCustomModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-sb rounded-3xl p-6 w-full max-w-2xl shadow-2xl border border-gd/20 dark:border-white/10 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-black text-dk dark:text-white flex items-center gap-2">
                  <Plus className="text-gd" size={24} />
                  Nova Série Personalizada
                </h3>
                <button
                  onClick={() => { playSound('UI'); setShowCustomModal(false); }}
                  className="p-2 text-gr hover:bg-cr dark:hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-dk dark:text-white mb-2 uppercase tracking-wider">Título da Série</label>
                  <input
                    type="text"
                    value={customTitle}
                    onChange={(e) => setCustomTitle(e.target.value)}
                    placeholder="Ex: Treino de Feriado"
                    className="w-full bg-cr dark:bg-white/5 border border-cd dark:border-white/10 rounded-xl p-3 text-sm font-bold text-dk dark:text-white focus:outline-none focus:border-gd transition-colors"
                  />
                </div>

                <div className="space-y-4">
                  <label className="block text-sm font-bold text-dk dark:text-white uppercase tracking-wider">Exercícios</label>
                  {customExercises.map((ex, idx) => (
                    <div key={idx} className="p-4 rounded-2xl border border-gd/10 bg-gd/5 space-y-3 relative">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="relative">
                          <input
                            type="text"
                            placeholder="Nome do exercício"
                            value={ex.name}
                            onChange={(e) => handleExerciseNameChange(idx, e.target.value)}
                            className="bg-white dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs font-bold w-full"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="Repetições (ex: 12x ou 30s)"
                          value={ex.reps}
                          onChange={(e) => {
                            const newExs = [...customExercises];
                            newExs[idx].reps = e.target.value;
                            setCustomExercises(newExs);
                          }}
                          className="bg-white dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs font-bold"
                        />
                      </div>
                      <div className="flex gap-2">
                        <div className="flex-1">
                          <input
                            type="text"
                            placeholder="URL da imagem (opcional)"
                            value={ex.image || ''}
                            onChange={(e) => {
                              const newExs = [...customExercises];
                              newExs[idx].image = e.target.value;
                              setCustomExercises(newExs);
                            }}
                            className="w-full bg-white dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs"
                          />
                        </div>
                        <div className="w-10 h-10 rounded-lg bg-white dark:bg-black/20 border border-cd dark:border-white/10 flex items-center justify-center overflow-hidden shrink-0">
                          {ex.image || getExerciseImageFromDb(ex.name) ? (
                            <img src={ex.image || getExerciseImageFromDb(ex.name) || ''} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <ImageOff size={16} className="text-gr/30" />
                          )}
                        </div>
                      </div>
                      <input
                        type="text"
                        placeholder="Breve descrição ou dica"
                        value={ex.desc}
                        onChange={(e) => {
                          const newExs = [...customExercises];
                          newExs[idx].desc = e.target.value;
                          setCustomExercises(newExs);
                        }}
                        className="w-full bg-white dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs"
                      />
                      {customExercises.length > 1 && (
                        <button
                          onClick={() => {
                            playSound('UI');
                            setCustomExercises(customExercises.filter((_, i) => i !== idx));
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white p-1 rounded-full shadow-md"
                        >
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    onClick={() => {
                      playSound('UI');
                      setCustomExercises([...customExercises, { name: '', reps: '', desc: '', icon: <Dumbbell size={16} /> }]);
                    }}
                    className="w-full py-3 border-2 border-dashed border-gd/30 rounded-xl text-gd font-bold text-xs flex items-center justify-center gap-2 hover:bg-gd/5 transition-all"
                  >
                    <Plus size={14} /> Adicionar Exercício
                  </button>
                </div>

                <button
                  onClick={handleAddCustomWorkout}
                  className="w-full bg-gd hover:bg-gm text-white py-4 rounded-xl font-black transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  <CheckCircle2 size={20} />
                  Criar Série
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* Cancel Workout Confirmation Modal */}
      <AnimatePresence>
        {showWorkoutSuccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[70] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white dark:bg-sb rounded-3xl p-8 w-full max-w-sm shadow-2xl border border-gd/20 dark:border-white/10 text-center"
            >
              <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h3 className="text-2xl font-black text-dk dark:text-white mb-2">Treino Concluído!</h3>
              <p className="text-gr dark:text-gray-400 text-sm mb-8">
                Parabéns! Seu treino foi salvo com sucesso no seu histórico.
              </p>
              <button
                onClick={() => {
                  playSound('UI');
                  setShowWorkoutSuccess(false);
                  setActiveTab('calendario');
                }}
                className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-black text-sm shadow-lg shadow-sky-500/20 transition-all"
              >
                Ver na Agenda
              </button>
            </motion.div>
          </motion.div>
        )}
        {showCancelModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white dark:bg-sb rounded-3xl p-6 w-full max-sm:max-w-xs max-w-sm shadow-2xl border border-red-500/20 dark:border-red-500/10 text-center"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-black text-dk dark:text-white mb-2">Cancelar Treino?</h3>
              <p className="text-gr dark:text-gray-400 text-sm mb-6">
                Tem certeza que deseja cancelar o treino atual? Todos os dados registrados nesta sessão serão perdidos.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    playSound('UI');
                    setActiveSession(null);
                    sessionStorage.removeItem('fitness_pendingWorkoutSession');
                    setPendingSession(null);
                    updateWorkoutTimer({ running: false });
                    setShowCancelModal(false);
                  }}
                  className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-black text-sm shadow-lg shadow-red-500/20 transition-all"
                >
                  Sim, Cancelar Treino
                </button>
                <button
                  onClick={() => {
                    playSound('UI');
                    setShowCancelModal(false);
                  }}
                  className="w-full py-3.5 bg-cr dark:bg-white/5 text-dk dark:text-white rounded-xl font-bold text-sm transition-all"
                >
                  Continuar Treinando
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
