import { WORKOUTS, GYM_WORKOUTS } from './workoutData';
export { WORKOUTS, GYM_WORKOUTS };
import { Play, Pause, RotateCcw, Dumbbell, Activity, Heart, CheckCircle2, Circle, Target, Bell, X, Plus, Trash2, Info, ChevronRight, ChevronLeft, Clock, Weight, ListChecks, Flag, Timer, PlusCircle, MinusCircle, MessageSquare, ImageOff, ImageIcon, Minus, Square, Share2, ClipboardList, ArrowRight, Zap, ArrowUp, ArrowDown, Search } from 'lucide-react';
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition, panelTransition, softSpring } from '../../lib/motion';
import { PageHero } from '../../components/PageHero';
import { localDateKey } from '../../utils/dateKey';
import { Button, Dialog, Surface } from '../../components/ui';
import { CardGlow } from '../../components/CardGlow';
import {
  GymAdvancedLevelIcon,
  GymBeginnerLevelIcon,
  GymIntermediateLevelIcon,
  HomeAdvancedLevelIcon,
  HomeBeginnerLevelIcon,
  HomeIntermediateLevelIcon,
} from '../../components/GymWorkoutLevelIcons';
import { useAppContext, CustomWorkout, WorkoutSession, WorkoutSet } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';
import { useSoundContext } from '../../context/SoundContext';
import { useExerciseImage, useExerciseImageById } from '../../hooks/useExerciseImage';
import { useExerciseTranslation } from '../../hooks/useExerciseTranslation';
import { getExerciseContentPtBr } from '../../data/exerciseContentPtBr';
import { loadExercises } from '../../data/exercisesLoader';
import { useBilling } from '../../billing/BillingContext';
import {
  type ExerciseCatalogPresentation,
  type ExerciseCatalogStats,
  type CatalogExercise as ExerciseDbCatalogExercise,
  getExerciseCatalogPresentation,
  getExerciseById,
  getAllExercises,
  getCreatedExerciseLibrary,
  getExerciseCatalogStats,
  initExerciseCatalog,
  matchesExerciseCatalogSearch,
} from '../../services/exerciseCatalog';
import { triggerHaptic } from '../../utils/haptic';





type ExerciseRecommendationOverride = {
  name: string;
  desc: string;
};

// ── TRANSLATION COMPONENTS ──────────────────────────────────────────────────
const TranslatedName = ({ id, originalName }: { id: string, originalName: string }) => {
  const exercise = getExerciseById(id);
  const translated = useExerciseTranslation(id, originalName, exercise?.instructions || []);
  return <>{translated.name}</>;
};

const TranslatedInstructions = ({ id, fallback }: { id: string, fallback: string }) => {
  const exercise = getExerciseById(id);
  const translated = useExerciseTranslation(id, exercise?.name || '', exercise?.instructions || []);
  const steps = translated.instructions.length > 0
    ? translated.instructions
    : fallback
      ? [fallback]
      : ['Execute o movimento com controle, mantendo postura estável e respiração contínua.'];

  return (
    <ol className="space-y-3">
      {steps.map((step, index) => (
        <li key={`${id || 'custom'}-${index}`} className="flex gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gd/10 text-[11px] font-black text-gd">
            {index + 1}
          </span>
          <span className="text-sm sm:text-base text-gr dark:text-gray-300 leading-relaxed">
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
};

const EXERCISE_RECOMMENDATION_OVERRIDES: Record<string, ExerciseRecommendationOverride> = {
  // Casa
  Bodyweight_Squat: { name: 'Agachamento Livre', desc: 'Mantenha os pés na largura dos ombros, desça o quadril com controle e suba empurrando o chão com os calcanhares.' },
  Pushups: { name: 'Flexão de Braço', desc: 'Mantenha o corpo em linha reta, desça o peito próximo ao solo e empurre com firmeza mantendo o core contraído.' },
  Plank: { name: 'Prancha Isométrica', desc: 'Apoie-se nos antebraços e pontas dos pés, mantendo o abdômen e glúteos sob tensão constante.' },
  Crunches: { name: 'Abdominal Crunch', desc: 'Eleve apenas as escápulas do chão focando na contração da parte superior do abdômen.' },
  Bodyweight_Walking_Lunge: { name: 'Afundo Alternado', desc: 'Dê um passo à frente e flexione ambos os joelhos até formar ângulos de 90 graus.' },
  Dumbbell_Lunges: { name: 'Afundo', desc: 'Desça com o tronco ereto e o joelho de trás próximo ao solo para recrutar pernas e glúteos.' },
  Freehand_Jump_Squat: { name: 'Agachamento com Salto', desc: 'Agache e salte de forma explosiva, amortecendo a aterrissagem para iniciar a próxima repetição.' },
  Burpees: { name: 'Burpee Completo', desc: 'Movimento dinâmico que combina agachamento, flexão e salto para condicionamento total.' },
  Russian_Twist: { name: 'Giro Russo', desc: 'Sentado com tronco inclinado, gire de lado a lado para trabalhar os oblíquos com controle.' },
  Hyperextensions_Back_Extensions: { name: 'Hiperextensão Lombar', desc: 'Eleve o tronco na cadeira romana para fortalecer a lombar e eretores da espinha.' },
  Air_Bike: { name: 'Bicicleta Abdominal', desc: 'Alterne cotovelo e joelho opostos em movimento contínuo simulando um pedal.' },
  Butt_Lift_Bridge: { name: 'Ponte de Glúteo', desc: 'Eleve o quadril em direção ao teto apertando os glúteos intensamente no topo do movimento.' },
  'Push-Ups_-_Close_Triceps_Position': { name: 'Flexão Diamante', desc: 'Mãos juntas formando um diamante para focar a carga de trabalho no tríceps.' },
  Bench_Dips: { name: 'Mergulho no Banco', desc: 'Apoie as mãos em um banco e desça o corpo flexionando os cotovelos para isolar o tríceps.' },
  Pullups: { name: 'Barra Fixa', desc: 'Puxe o corpo até o queixo passar a barra, controlando a descida para maximizar dorsais.' },
  'Chin-Up': { name: 'Barra Supinada', desc: 'Puxe o corpo com as palmas voltadas para você para enfatizar o trabalho de bíceps.' },
  Mountain_Climbers: { name: 'Escalador', desc: 'Em posição de prancha, traga os joelhos ao peito alternadamente em ritmo acelerado.' },
  Side_Bridge: { name: 'Prancha Lateral', desc: 'Sustente o peso sobre um antebraço mantendo o corpo reto e quadril elevado.' },
  Inchworm: { name: 'Caminhada de Mãos', desc: 'Saia da posição de pé, caminhe com as mãos até a prancha e retorne sentindo o alongamento.' },

  // Academia
  Barbell_Full_Squat: { name: 'Agachamento Barra', desc: 'Posicione a barra no trapézio, desça com coluna neutra e suba com potência nas pernas.' },
  'Barbell_Bench_Press_-_Medium_Grip': { name: 'Supino Reto', desc: 'Desça a barra até tocar levemente o peito e empurre com explosão mantendo as costas firmes.' },
  'One-Arm_Dumbbell_Row': { name: 'Remada Alternada', desc: 'Puxe a carga em direção ao abdômen apertando as costas.' },
  Seated_Cable_Rows: { name: 'Remada Baixa Polia', desc: 'Puxe o triângulo em direção ao abdômen retraindo totalmente as escápulas no final.' },
  Barbell_Shoulder_Press: { name: 'Desenvolvimento Barra', desc: 'Empurre a barra acima da cabeça com o core travado e sem usar impulso das pernas.' },
  Ab_Crunch_Machine: { name: 'Abdominal Máquina', desc: 'Flexione o tronco na máquina focando na contração profunda do reto abdominal.' },
  Leg_Press: { name: 'Leg Press 45°', desc: 'Empurre a plataforma com os calcanhares sem travar totalmente os joelhos no topo.' },
  'Barbell_Incline_Bench_Press_-_Medium_Grip': { name: 'Supino Inclinado', desc: 'Trabalhe a porção superior do peitoral controlando a barra em todo o range.' },
  'Close-Grip_Front_Lat_Pulldown': { name: 'Puxada Frontal', desc: 'Puxe a barra em direção ao peito focando em trazer os cotovelos para baixo e para trás.' },
  'Wide-Grip_Lat_Pulldown': { name: 'Puxada Aberta', desc: 'Utilize pegada larga para focar na expansão lateral das dorsais.' },
  Leg_Extensions: { name: 'Cadeira Extensora', desc: 'Estenda os joelhos até o topo e aperte o quadríceps por um segundo.' },
  Barbell_Curl: { name: 'Rosca Direta Barra', desc: 'Flexione os braços mantendo os cotovelos fixos ao lado do corpo para isolar o bíceps.' },
  Triceps_Pushdown: { name: 'Tríceps Pulley', desc: 'Empurre a barra para baixo até estender completamente os braços sentindo o tríceps.' },
  Barbell_Deadlift: { name: 'Levantamento Terra', desc: 'Tire a barra do chão mantendo-a próxima às pernas e use a força do quadril e costas.' },
  Dumbbell_Alternate_Bicep_Curl: { name: 'Rosca Alternada', desc: 'Alterne a flexão dos braços com halteres, girando o punho no topo.' },
  Lying_Leg_Curls: { name: 'Mesa Flexora', desc: 'Puxe o rolo em direção aos glúteos focando nos isquiotibiais.' },
  Seated_Calf_Raise: { name: 'Panturrilha Sentado', desc: 'Suba e desça a carga focando no alongamento e contração do sóleo.' },
  Cable_Crossover: { name: 'Cross Over', desc: 'Traga as polias à frente do corpo cruzando levemente para pico de contração no peito.' },
  'Lying_Close-Grip_Barbell_Triceps_Extension_Behind_The_Head': { name: 'Tríceps Testa', desc: 'Deitado, leve a barra em direção à testa flexionando apenas os cotovelos.' },
  Preacher_Curl: { name: 'Rosca Scott', desc: 'Apoie os braços no banco scott para isolamento total do bíceps sem roubo.' },
  Hack_Squat: { name: 'Agachamento Hack', desc: 'Use a máquina hack para enfatizar o quadríceps com segurança lombar.' },
  Face_Pull: { name: 'Puxada para o rosto', desc: 'Puxe a corda em direção ao rosto abrindo os cotovelos para atingir o deltoide posterior.' },
  'Stiff-Legged_Barbell_Deadlift': { name: 'Stiff Barra', desc: 'Desça a barra mantendo as pernas quase estendidas para alongar os posteriores.' },
};

const STATIC_EXERCISE_MAP = new Map<string, any>();
for (const plan of [...Object.values(WORKOUTS), ...Object.values(GYM_WORKOUTS)]) {
  for (const day of Object.values(plan.schedule)) {
    for (const exercise of (day as any).exercises) {
      const localizedContent = getExerciseContentPtBr(exercise.id);
      const override = EXERCISE_RECOMMENDATION_OVERRIDES[exercise.id];
      STATIC_EXERCISE_MAP.set(exercise.id, {
        ...exercise,
        ...(localizedContent ? {
          name: localizedContent.title,
          desc: localizedContent.description,
          image: localizedContent.image,
        } : {}),
        ...(override || {}),
      });
    }
  }
}

const PHASES_INFO: Record<number, { name: string; focus: string; tip: string; color: string }> = {
  1: { name: 'Despertar', focus: 'Conexão Corpo & Mente', tip: 'Comece devagar. O objetivo hoje é apenas sentir o seu corpo se movimentando.', color: 'from-gd to-gm' },
  2: { name: 'Hábito Doce', focus: 'Consistência Gentil', tip: 'Não se cobre perfeição. O importante é aparecer para você mesmo todos os dias.', color: 'from-gm to-gd' },
  3: { name: 'Fluidez', focus: 'Ritmo & Respiração', tip: 'Tente sincronizar cada movimento com uma respiração profunda e calma.', color: 'from-gd/80 to-gm/80' },
  4: { name: 'Presença', focus: 'Foco no Agora', tip: 'Se a mente divagar, gentilmente traga o foco de volta para a sensação do exercício.', color: 'from-gm/80 to-gd/80' },
  5: { name: 'Fortalecer', focus: 'Resiliência Interna', tip: 'Sinta a força que você já tem. Cada repetição constrói segurança em si mesmo.', color: 'from-gd to-gl' },
  6: { name: 'Energia Vital', focus: 'Disposição & Ânimo', tip: 'Use o exercício como uma ferramenta para renovar sua energia mental.', color: 'from-gl to-gd' },
  7: { name: 'Superação', focus: 'Pequenas Vitórias', tip: 'Celebre o fato de ter começado. Cada fase vencida é um carinho na sua autoestima.', color: 'from-gd to-gm' },
  8: { name: 'Harmonia', focus: 'Equilíbrio Total', tip: 'Corpo e mente trabalham juntos. Sinta essa integração durante o treino.', color: 'from-gm to-gd' },
  9: { name: 'Vigor', focus: 'Confiança Renovada', tip: 'Você está mais forte do que imagina. Deixe essa confiança transbordar para sua vida.', color: 'from-gd/90 to-gl/90' },
  10: { name: 'Plenitude', focus: 'Autocuidado Ativo', tip: 'Treinar é um ato de amor próprio. Aproveite este tempo que é só seu.', color: 'from-gl/90 to-gd/90' },
  11: { name: 'Liberdade', focus: 'Expressão Corporal', tip: 'Sinta a liberdade de se movimentar sem julgamentos. Você é capaz.', color: 'from-gd to-gm' },
  12: { name: 'Estilo de Vida', focus: 'Bem-Estar Eterno', tip: 'Parabéns! O movimento agora faz parte de quem você é. Siga brilhando.', color: 'from-gm to-gd' },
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
    tip: "Foque na execução e resistência inicial. Iniciantes respondem melhor a treinos full body com volume moderado (Schoenfeld, 2016).",
    focus: "Forma & Adaptação",
    color: "text-gd",
    bg: "bg-gp dark:bg-gd/10"
  },
  intermediate: {
    tip: "Aumente o volume progressivamente. Maior volume semanal (~10–20 séries por músculo) gera mais hipertrofia.",
    focus: "Hipertrofia Consistente",
    color: "text-gm",
    bg: "bg-gp dark:bg-gm/10"
  },
  advanced: {
    tip: "Explore técnicas como Drop set e Rest-pause. Intensidade + volume + progressão = hipertrofia máxima.",
    focus: "Desempenho e hipertrofia máxima",
    color: "text-gd dark:text-gl",
    bg: "bg-gp dark:bg-gd/10"
  }
};

type SelectedExercise = {
  id: string;
  exerciseId?: string;
  name: string;
  reps: string;
  desc: string;
  icon: React.ReactNode;
  image?: string;
};

type CustomExerciseDraft = {
  name: string;
  reps: string;
  desc: string;
  icon: React.ReactNode;
  image?: string;
  exerciseDbId?: string;
  restTime?: number;
  instructions?: string[];
  bodyPartLabel?: string;
  targetLabel?: string;
  equipmentLabel?: string;
  environment?: 'casa' | 'academia';
};

type ResolvedExerciseImageProps = {
  exerciseName: string;
  exerciseId?: string;
  alt: string;
  overrideSrc?: string;
  className?: string;
  fallbackClassName?: string;
  iconSize?: number;
  emptyLabel?: string;
  loadingLabel?: string;
};

type ExerciseCatalogItemProps = {
  exercise: ExerciseDbCatalogExercise;
  presentation: ExerciseCatalogPresentation;
  isSelected: boolean;
  onSelect: () => void;
};

type ExerciseCatalogEntry = {
  exercise: ExerciseDbCatalogExercise;
  presentation: ExerciseCatalogPresentation;
};

const CUSTOM_WORKOUT_CATALOG_LIMIT = 800;
const CUSTOM_WORKOUT_CATALOG_BATCH_SIZE = 5;

const createEmptyCustomExercise = (): CustomExerciseDraft => ({
  name: '',
  reps: '',
  desc: '',
  icon: <Dumbbell size={16} />,
  image: '',
  exerciseDbId: '',
  restTime: 60,
});

const ExerciseImageLoadingIndicator = React.memo(({
  iconSize = 18,
  label,
  className,
}: {
  iconSize?: number;
  label?: string;
  className?: string;
}) => (
  <div className={cn(
    'relative flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden bg-gd/[0.06] text-gd',
    className,
  )}>
    <motion.div
      className="absolute inset-0 bg-linear-to-r from-transparent via-white/55 to-transparent dark:via-white/12"
      animate={{ x: ['-140%', '140%'] }}
      transition={{ duration: 1.25, repeat: Infinity, ease: 'easeInOut' }}
    />
    <div className="relative flex items-center justify-center">
      <motion.div
        className="absolute rounded-full border-2 border-transparent border-r-gd border-t-gd"
        style={{ width: iconSize + 18, height: iconSize + 18 }}
        animate={{ rotate: 360 }}
        transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
      />
      <ImageIcon size={iconSize} className="relative z-10" />
    </div>
    {label ? <span className="relative z-10 text-[10px] font-black uppercase tracking-[0.12em]">{label}</span> : null}
  </div>
));

ExerciseImageLoadingIndicator.displayName = 'ExerciseImageLoadingIndicator';

const ResolvedExerciseImage = React.memo(({
  exerciseName,
  exerciseId,
  alt,
  overrideSrc,
  className = 'h-full w-full object-cover',
  fallbackClassName,
  iconSize = 18,
  emptyLabel,
  loadingLabel,
}: ResolvedExerciseImageProps) => {
  const hasExerciseId = !!exerciseId?.trim();
  const { imageUrl: imageById, isLoading: imageByIdLoading } = useExerciseImageById(
    exerciseId || '',
    hasExerciseId,
    overrideSrc,
  );
  const { imageUrl: imageByName, isLoading: imageByNameLoading } = useExerciseImage(
    hasExerciseId ? '' : exerciseName,
    hasExerciseId ? null : overrideSrc,
  );
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const imageUrl = hasExerciseId ? imageById : imageByName;
  const isLoading = hasExerciseId ? imageByIdLoading : imageByNameLoading;

  useEffect(() => {
    setFailedSource(null);
    setHasLoaded(false);
  }, [imageUrl]);

  const resolvedSource = imageUrl && imageUrl !== failedSource ? imageUrl : null;
  const isImagePending = Boolean(resolvedSource) && !hasLoaded;
  const label = isLoading || isImagePending ? loadingLabel : emptyLabel;

  if (resolvedSource) {
    return (
      <div className="relative h-full w-full overflow-hidden">
        <img
          src={resolvedSource}
          alt={alt}
          className={cn(className, hasLoaded ? 'opacity-100' : 'opacity-0')}
          referrerPolicy="no-referrer"
          onLoad={() => setHasLoaded(true)}
          onError={() => setFailedSource(resolvedSource)}
        />
        {!hasLoaded && (
          <ExerciseImageLoadingIndicator
            iconSize={iconSize}
            label={label || 'Imagem'}
            className={cn('absolute inset-0', fallbackClassName)}
          />
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <ExerciseImageLoadingIndicator
        iconSize={iconSize}
        label={label || 'Imagem'}
        className={fallbackClassName}
      />
    );
  }

  return (
    <div className={cn(
      'flex h-full w-full flex-col items-center justify-center gap-2 text-grl',
      fallbackClassName,
    )}>
      <ImageOff size={iconSize} />
      {label ? <span>{label}</span> : null}
    </div>
  );
});

ResolvedExerciseImage.displayName = 'ResolvedExerciseImage';

const CATALOG_BODY_FILTERS = [
  { key: 'all', label: 'Tudo', terms: [] },
  { key: 'peito', label: 'Peito', terms: ['peito', 'peitoral'] },
  { key: 'costas', label: 'Costas', terms: ['costas', 'dorsais', 'trapézio'] },
  { key: 'pernas', label: 'Pernas', terms: ['pernas', 'quadríceps', 'posterior de coxa', 'glúteos', 'panturrilhas'] },
  { key: 'ombros', label: 'Ombros', terms: ['ombros', 'deltoides'] },
  { key: 'bracos', label: 'Braços', terms: ['braços', 'bíceps', 'tríceps', 'antebraços'] },
  { key: 'abdomen', label: 'Abdômen', terms: ['abdômen', 'abdominal', 'lombar'] },
  { key: 'cardio', label: 'Cardio', terms: ['cardio', 'condicionamento', 'cardiorrespiratório'] },
] as const;

const CATALOG_EQUIPMENT_FILTERS = [
  { key: 'all', label: 'Todos', terms: [] },
  { key: 'peso-corporal', label: 'Peso corporal', terms: ['peso corporal'] },
  { key: 'halter', label: 'Halter', terms: ['halter'] },
  { key: 'barra', label: 'Barra', terms: ['barra', 'barra w', 'barra olímpica'] },
  { key: 'polia', label: 'Polia', terms: ['polia'] },
  { key: 'maquina', label: 'Máquina', terms: ['máquina', 'smith'] },
  { key: 'elastico', label: 'Elástico', terms: ['elástico', 'faixa elástica'] },
] as const;

const CATALOG_ENVIRONMENT_FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'casa', label: 'Casa' },
  { key: 'academia', label: 'Academia' },
] as const;

const ExerciseCatalogLoadingState = React.memo(({
  loadedCount,
  compact = false,
}: {
  loadedCount: number;
  compact?: boolean;
}) => (
  <div className={compact ? '' : 'space-y-3'}>
    <div className={cn(
      'rounded-[22px] border border-gd/20 bg-linear-to-r from-gd/[0.08] via-gd/[0.04] to-transparent px-4 py-4',
      compact ? 'mt-4' : '',
    )}>
      <div className="flex items-center gap-3">
        <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gd/20 bg-gd/10">
          <motion.div
            className="absolute inset-1 rounded-full border-2 border-transparent border-r-gd border-t-gd"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          />
          <Activity size={16} className="text-gd" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-black uppercase tracking-[0.18em] text-gd">
            {compact ? 'Atualizando busca' : 'Preparando biblioteca'}
          </p>
        </div>
      </div>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-gd/10">
        <motion.div
          className="h-full w-24 rounded-full bg-linear-to-r from-gd via-gm to-gd"
          animate={{ x: ['-120%', '360%'] }}
          transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>
    </div>

    {!compact && Array.from({ length: 3 }, (_, index) => (
      <motion.div
        key={index}
        className="flex items-center gap-3 rounded-[20px] border border-black/6 bg-white/70 px-3 py-3 dark:border-white/8 dark:bg-white/[0.04]"
        animate={{ opacity: [0.42, 1, 0.42] }}
        transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.12, ease: 'easeInOut' }}
      >
        <div className="h-14 w-14 shrink-0 rounded-[18px] bg-gd/12" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-3.5 w-2/3 rounded-full bg-black/8 dark:bg-white/10" />
          <div className="h-3 w-1/2 rounded-full bg-black/6 dark:bg-white/8" />
          <div className="h-3 w-1/3 rounded-full bg-black/5 dark:bg-white/7" />
        </div>
      </motion.div>
    ))}
  </div>
));

ExerciseCatalogLoadingState.displayName = 'ExerciseCatalogLoadingState';

const CatalogLocalLoadingState = React.memo(() => (
  <div className="space-y-3">
    {Array.from({ length: 5 }, (_, index) => (
      <motion.div
        key={`local-catalog-loader-${index}`}
        className="relative overflow-hidden rounded-[20px] border border-black/6 bg-white/72 p-3 dark:border-white/8 dark:bg-white/[0.04]"
        animate={{ opacity: [0.68, 1, 0.68] }}
        transition={{ duration: 1.4, repeat: Infinity, delay: index * 0.08, ease: 'easeInOut' }}
      >
        <motion.div
          className="absolute inset-y-0 left-0 w-24 bg-linear-to-r from-transparent via-white/70 to-transparent dark:via-white/10"
          animate={{ x: ['-140%', '520%'] }}
          transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut' }}
        />
        <div className="relative flex gap-3">
          <div className="h-20 w-20 shrink-0 rounded-[18px] bg-gd/[0.08]" />
          <div className="min-w-0 flex-1 space-y-2 py-1">
            <div className="h-3.5 w-4/5 rounded-full bg-black/8 dark:bg-white/10" />
            <div className="h-3 w-2/3 rounded-full bg-black/6 dark:bg-white/8" />
            <div className="h-3 w-full rounded-full bg-black/5 dark:bg-white/7" />
            <div className="h-3 w-1/2 rounded-full bg-black/5 dark:bg-white/7" />
          </div>
        </div>
      </motion.div>
    ))}
  </div>
));

CatalogLocalLoadingState.displayName = 'CatalogLocalLoadingState';

const ExerciseCatalogItem = React.memo(({ exercise, presentation, isSelected, onSelect }: ExerciseCatalogItemProps) => {
  const rowRef = useRef<HTMLButtonElement | null>(null);
  const [shouldLoadImage, setShouldLoadImage] = useState(false);
  const { imageUrl, isLoading } = useExerciseImageById(exercise.id, shouldLoadImage);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    if (!rowRef.current || shouldLoadImage) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShouldLoadImage(true);
        observer.disconnect();
      }
    }, { rootMargin: '220px' });

    observer.observe(rowRef.current);
    return () => observer.disconnect();
  }, [shouldLoadImage]);

  useEffect(() => {
    setImageLoaded(false);
    setImageFailed(false);
  }, [imageUrl]);

  const translated = useExerciseTranslation(exercise.id, presentation.displayName, exercise.instructions);
  const showImageLoading = !shouldLoadImage || isLoading || Boolean(imageUrl && !imageLoaded && !imageFailed);
  const visibleInstructions = translated.instructions.length > 0
    ? translated.instructions.slice(0, 3)
    : presentation.instructions.slice(0, 3);

  return (
    <button
      ref={rowRef}
      onClick={onSelect}
      aria-label={presentation.displayName}
      className={cn(
        'grid w-full grid-cols-[96px_minmax(0,1fr)] gap-3 rounded-[20px] border p-3 text-left transition-all active:scale-[0.99]',
        isSelected
          ? 'border-gd/45 bg-gd/10 shadow-[0_16px_32px_rgba(37,99,235,0.12)]'
          : 'border-black/6 bg-white/70 hover:border-gd/22 hover:bg-gd/[0.05] dark:border-white/8 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]',
      )}
    >
      <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-[18px] border border-black/6 bg-black/[0.04] dark:border-white/8 dark:bg-white/[0.05]">
        {imageUrl && !imageFailed ? (
          <div className="relative h-full w-full">
            <img
              src={imageUrl}
              alt={exercise.name}
              className={cn('h-full w-full object-cover transition-opacity', imageLoaded ? 'opacity-100' : 'opacity-0')}
              referrerPolicy="no-referrer"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageFailed(true)}
            />
            {showImageLoading && (
              <ExerciseImageLoadingIndicator
                iconSize={16}
                className="absolute inset-0"
              />
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-grl">
            {showImageLoading ? (
              <ExerciseImageLoadingIndicator iconSize={16} />
            ) : (
              <ImageOff size={16} />
            )}
          </div>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <p className="line-clamp-2 text-[14px] font-black leading-snug text-dk dark:text-white">{translated.name}</p>
          {isSelected ? <CheckCircle2 size={16} className="shrink-0 text-gd" /> : null}
        </div>
        <p className="mt-1 text-[11px] font-semibold text-gr dark:text-white/45">
          {presentation.targetLabel} • {presentation.equipmentLabel}
        </p>
        <p className="mt-1 line-clamp-2 text-[11px] font-medium text-gr dark:text-white/55">
          {presentation.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-gd/18 bg-gd/[0.08] px-2 py-0.5 text-[10px] font-black text-gd">
            {presentation.instructions.length} passos
          </span>
          <span className="rounded-full border border-black/8 bg-white/70 px-2 py-0.5 text-[10px] font-bold text-gr dark:border-white/10 dark:bg-white/[0.05] dark:text-white/50">
            {presentation.environment === 'academia' ? 'Academia' : 'Casa'}
          </span>
        </div>
        {visibleInstructions.length > 0 && (
          <ol className="mt-3 space-y-1.5 border-t border-black/6 pt-3 dark:border-white/8">
            {visibleInstructions.map((step, index) => (
              <li key={`${exercise.id}-catalog-step-${index}`} className="flex gap-2 text-[11px] font-medium leading-relaxed text-gr dark:text-white/55">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gd/10 text-[9px] font-black text-gd">
                  {index + 1}
                </span>
                <span className="line-clamp-2">{step}</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </button>
  );
});

ExerciseCatalogItem.displayName = 'ExerciseCatalogItem';

export const Treinos = React.memo(({ setActiveTab, setActiveSubTab }: { setActiveTab: (tab: string) => void, setActiveSubTab: (tab: string | null) => void }) => {
  const { state, user, toggleWorkout, setExperienceLevel, updateState, addCustomWorkout, deleteCustomWorkout, saveWorkoutSession, toggleFavoriteExercise, completeRoutineActivity } = useAppContext();
  const { workoutTimer, updateWorkoutTimer } = useTimerContext();
  const { playSound } = useSoundContext();
  const { entitlements, openUpgrade } = useBilling();
  const [workoutType, setWorkoutType] = useState<'casa' | 'academia'>('casa');
  const favoriteExerciseIds = useMemo(() => new Set(state.favoriteExercises || []), [state.favoriteExercises]);
  const customWorkoutTotal = useMemo(
    () => Object.values(state.customWorkouts || {}).reduce((total, workouts) => total + (workouts?.length || 0), 0),
    [state.customWorkouts],
  );

  const toggleFavorite = React.useCallback((exerciseId: string) => {
    triggerHaptic('light');
    toggleFavoriteExercise(exerciseId);
  }, [toggleFavoriteExercise]);

  const shareExercise = (ex: any) => {
    const text = `Confira este exercício: ${ex.name}. ${ex.desc || ''}`;
    if (navigator.share) {
      navigator.share({ title: ex.name, text: text }).catch(console.error);
    } else {
      navigator.clipboard.writeText(text);
      import('../../components/Toast').then(({ showToast }) => {
        showToast('Resumo copiado para a área de transferência!', 'success');
      });
    }
  };

  const [showCustomModal, setShowCustomModal] = useState(false);
  const [customDays, setCustomDays] = useState<number[]>([]);
  const [customWorkoutError, setCustomWorkoutError] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [pendingWorkoutData, setPendingWorkoutData] = useState<any>(null);
  const [showWorkoutSuccess, setShowWorkoutSuccess] = useState(false);
  const [advancedTracking, setAdvancedTracking] = useState(false);
  const [reviewingWorkout, setReviewingWorkout] = useState(false);
  const [treinosTab, setTreinosTab] = useState<'biblioteca' | 'ativo'>('biblioteca');
  const [selectedExercise, setSelectedExercise] = useState<SelectedExercise | null>(null);
  const [customTitle, setCustomTitle] = useState('');
  const [customExercises, setCustomExercises] = useState<CustomExerciseDraft[]>([]);
  const [exerciseCatalog, setExerciseCatalog] = useState<ExerciseDbCatalogExercise[]>([]);
  const [exerciseCatalogStats, setExerciseCatalogStats] = useState<ExerciseCatalogStats | null>(null);
  const [isExerciseCatalogLoading, setIsExerciseCatalogLoading] = useState(false);
  const [exerciseCatalogError, setExerciseCatalogError] = useState<string | null>(null);
  const [exerciseCatalogLoadedCount, setExerciseCatalogLoadedCount] = useState(0);
  const [hasAttemptedExerciseCatalogLoad, setHasAttemptedExerciseCatalogLoad] = useState(false);
  const [exerciseCatalogSearch, setExerciseCatalogSearch] = useState('');
  const [exerciseCatalogVisibleCount, setExerciseCatalogVisibleCount] = useState(CUSTOM_WORKOUT_CATALOG_BATCH_SIZE);
  const deferredExerciseCatalogSearch = useDeferredValue(exerciseCatalogSearch);
  const hasExerciseCatalogSearch = exerciseCatalogSearch.trim().length > 0;
  const [exerciseCatalogBodyFilter, setExerciseCatalogBodyFilter] = useState<(typeof CATALOG_BODY_FILTERS)[number]['key']>('all');
  const [exerciseCatalogEquipmentFilter, setExerciseCatalogEquipmentFilter] = useState<(typeof CATALOG_EQUIPMENT_FILTERS)[number]['key']>('all');
  const [exerciseCatalogEnvironmentFilter, setExerciseCatalogEnvironmentFilter] = useState<(typeof CATALOG_ENVIRONMENT_FILTERS)[number]['key']>('all');
  const hasExerciseCatalogFilters = exerciseCatalogBodyFilter !== 'all' || exerciseCatalogEquipmentFilter !== 'all' || exerciseCatalogEnvironmentFilter !== 'all';

  const [activeCustomExerciseIndex, setActiveCustomExerciseIndex] = useState(0);
  const openCustomWorkoutModal = React.useCallback(() => {
    playSound('UI');
    if (customWorkoutTotal >= entitlements.maxCustomWorkouts) {
      openUpgrade('custom_workouts', 'treinos');
      return;
    }
    setCustomTitle('');
    setCustomDays([]);
    setCustomExercises([]);
    setActiveCustomExerciseIndex(0);
    setCustomWorkoutError(null);
    setShowCustomModal(true);
  }, [customWorkoutTotal, entitlements.maxCustomWorkouts, openUpgrade, playSound]);

  // Workout Tracker State
  const workoutStorageKey = `flexoramind:workout-session:${user?.uid || 'public'}`;
  const [activeSession, setActiveSession] = useState<WorkoutSession | null>(null);
  const [pendingSession, setPendingSession] = useState<WorkoutSession | null>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(workoutStorageKey) || 'null');
      return saved && typeof saved.id === 'string' && Array.isArray(saved.exercises) && saved.exercises.every((exercise: { sets?: unknown }) => Array.isArray(exercise?.sets)) ? saved : null;
    } catch { return null; }
  });

  useEffect(() => {
    if (activeSession) {
      const snapshot = { ...activeSession, duration: workoutTimer.time };
      try { sessionStorage.setItem(workoutStorageKey, JSON.stringify(snapshot)); } catch { /* Keep the in-memory session usable. */ }
      setPendingSession(snapshot);
    }
  }, [activeSession, workoutTimer.time, workoutStorageKey]);

  const [restTimer, setRestTimer] = useState<number>(0);
  const [isResting, setIsResting] = useState(false);
  const restIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const catalogListRef = useRef<HTMLDivElement>(null);

  const initialLevel = (state.experienceLevel as keyof typeof WORKOUTS) || 'intermediate';
  const [activeWorkout, setActiveWorkout] = useState<string>(initialLevel);
  const [selectedScheduleDay, setSelectedScheduleDay] = useState(() => new Date().getDay());

  const originalExerciseById = useMemo(() => {
    const map = new Map<string, any>(STATIC_EXERCISE_MAP);
    for (const type in state.customWorkouts) {
      for (const workout of state.customWorkouts[type as 'casa' | 'academia']) {
        for (const exercise of workout.exercises) {
          map.set(exercise.id, exercise);
          if (exercise.exerciseDbId) {
            map.set(exercise.exerciseDbId, exercise);
          }
        }
      }
    }
    return map;
  }, [state.customWorkouts]);

  const getOriginalExercise = React.useCallback((exerciseId: string) => {
    return originalExerciseById.get(exerciseId) || null;
  }, [originalExerciseById]);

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

  const handleStartWorkout = (workoutData: any) => {
    if (activeSession) {
      setPendingWorkoutData(workoutData);
      return;
    }
    startWorkout(workoutData);
  };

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
        exerciseId: ex.id || ex.exerciseDbId || '',
        catalogExerciseId: ex.exerciseDbId || (getExerciseById(ex.id) ? ex.id : undefined),
        name: ex.name,
        image: ex.image,
        notes: '',
        sets: Array.from({ length: 3 }, (_, i) => ({
          id: `set-${Date.now()}-${i}`,
          type: 'N' as const,
          weight: 0,
          reps: 0,
          completed: false,
        }))
      }))
    };
    setActiveSession(newSession);
    setTreinosTab('ativo');
    updateWorkoutTimer({ time: 0, running: true, isCountdown: false });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const finishWorkout = () => {
    if (!activeSession) return;
    triggerHaptic('success');
    playSound('SUCCESS');

    const finalSession = {
      ...activeSession,
      startedAt: activeSession.date,
      date: new Date().toISOString(),
      duration: workoutTimer.time
    };

    saveWorkoutSession(finalSession);
    completeRoutineActivity({ kind: 'workout', id: finalSession.id, date: localDateKey() });
    setReviewingWorkout(false);
    setActiveSession(null);
    try { sessionStorage.removeItem(workoutStorageKey); } catch { /* Saved session remains retry-safe by ID. */ }
    setPendingSession(null);
    updateWorkoutTimer({ running: false, time: 0 });
    setShowWorkoutSuccess(true);
    setTreinosTab('biblioteca');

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

  const toggleExerciseCompletion = (exerciseId: string) => {
    setActiveSession(previous => {
      if (!previous) return previous;
      const exercises = previous.exercises.map(exercise => {
        if (exercise.exerciseId !== exerciseId) return exercise;
        const completed = !exercise.sets.every(set => set.completed);
        return { ...exercise, sets: exercise.sets.map(set => ({ ...set, completed })) };
      });
      const completed = exercises.flatMap(exercise => exercise.sets).filter(set => set.completed);
      return { ...previous, exercises, totalSets: completed.length, totalVolume: completed.reduce((volume, set) => volume + (set.weight || 0) * (set.reps || 0), 0) };
    });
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

  // Intercept global Topbar back button
  useEffect(() => {
    const handleAppBackRequest = (e: Event) => {
      if (activeSession) {
        e.preventDefault();
        playSound('UI');
        setShowCancelModal(true);
      }
    };
    window.addEventListener('app-back-request', handleAppBackRequest);
    return () => window.removeEventListener('app-back-request', handleAppBackRequest);
  }, [activeSession, playSound]);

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

  const today = useMemo(() => new Date(), []);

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

  const lastPerformanceByExercise = useMemo(() => {
    const map = new Map<string, WorkoutSet[]>();
    const history = state.workoutHistory ?? [];
    for (let i = history.length - 1; i >= 0; i--) {
      const session = history[i];
      for (const exercise of session.exercises) {
        if (!map.has(exercise.name) && exercise.sets.length > 0) {
          map.set(exercise.name, exercise.sets);
        }
      }
    }
    return map;
  }, [state.workoutHistory]);

  const getAnteriorData = React.useCallback((exerciseName: string, setIndex: number) => {
    const previousSets = lastPerformanceByExercise.get(exerciseName);
    if (!previousSets || previousSets.length === 0) return "---";
    const lastSet = previousSets[setIndex] || previousSets[previousSets.length - 1];
    if (!lastSet) return "---";
    return `${lastSet.weight}kg x ${lastSet.reps}`;
  }, [lastPerformanceByExercise]);

  const workout = useMemo(() => {
    const baseWorkouts = workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS;
    const customOnes = state.customWorkouts?.[workoutType] || [];

    if (activeWorkout in baseWorkouts) {
      const plan = baseWorkouts[activeWorkout as keyof typeof baseWorkouts];
      const dayData = plan.schedule?.[selectedScheduleDay];
      return {
        ...plan,
        exercises: dayData?.exercises ?? [],
        title: dayData ? `${plan.title} — ${dayData.focus}` : plan.title,
        dayFocus: dayData?.focus ?? 'Descanso',
        isRestDay: !dayData,
      };
    }

    const custom = customOnes.find(w => w.id === activeWorkout);
    if (custom) {
      return {
        title: custom.title,
        exercises: custom.exercises,
        icon: Dumbbell as any,
        color: 'text-indigo-600 dark:text-indigo-400',
        bg: 'bg-indigo-100 dark:bg-indigo-900/30',
        border: 'border-indigo-200 dark:border-indigo-800',
        desc: 'Série personalizada criada por você.',
        rounds: 'Série Única',
        dayFocus: 'Personalizado',
        isRestDay: false,
      };
    }

    const fallback = workoutType === 'casa' ? WORKOUTS.intermediate : GYM_WORKOUTS.intermediate;
    return { ...fallback, exercises: [], isRestDay: true, dayFocus: 'Descanso' };
  }, [workoutType, activeWorkout, selectedScheduleDay, state.customWorkouts]);

  const trackerCompletedExercises = useMemo(() => (
    activeSession?.exercises.filter((exercise) => exercise.sets.every((set) => set.completed)).length ?? 0
  ), [activeSession]);

  const handleExerciseNameChange = (idx: number, value: string) => {
    setCustomExercises(prev => {
      const next = [...prev];
      const current = next[idx];
      if (!current) return prev;
      next[idx] = {
        ...current,
        name: value,
        exerciseDbId: '',
      };
      return next;
    });
  };

  useEffect(() => {
    setActiveCustomExerciseIndex((currentIndex) => {
      if (customExercises.length === 0) return 0;
      return Math.min(currentIndex, customExercises.length - 1);
    });
  }, [customExercises.length]);

  useEffect(() => {
    if (!showCustomModal || exerciseCatalog.length > 0 || isExerciseCatalogLoading || hasAttemptedExerciseCatalogLoad) {
      return;
    }

    let isCancelled = false;

    const loadExerciseCatalog = async () => {
      setIsExerciseCatalogLoading(true);
      setExerciseCatalogError(null);
      setHasAttemptedExerciseCatalogLoad(true);

      try {
        if (getAllExercises().length === 0) {
          const loadedExercises = await loadExercises();
          initExerciseCatalog(loadedExercises);
        }

        const createdExercises = getAllExercises().slice(0, CUSTOM_WORKOUT_CATALOG_LIMIT);
        const createdExerciseStats = createdExercises.reduce<ExerciseCatalogStats>((stats, exercise) => {
          const environment = getExerciseCatalogPresentation(exercise).environment;
          stats.total += 1;
          stats[environment] += 1;
          return stats;
        }, { total: 0, casa: 0, academia: 0 });

        if (isCancelled) return;

        setExerciseCatalog(createdExercises);
        setExerciseCatalogLoadedCount(createdExercises.length);
        setExerciseCatalogStats(createdExerciseStats);

        if (!createdExercises.length && !isCancelled) {
          setExerciseCatalogError('Não foi possível carregar a biblioteca criada para este tipo de treino.');
        }
      } catch (error) {
        if (!isCancelled) {
          console.warn('[Exercícios] Falha ao carregar biblioteca criada.', error);
          setExerciseCatalogError('Falha ao carregar a biblioteca de exercícios.');
        }
      } finally {
        if (!isCancelled) {
          setIsExerciseCatalogLoading(false);
        }
      }
    };

    loadExerciseCatalog();

    return () => {
      isCancelled = true;
    };
  }, [exerciseCatalog.length, hasAttemptedExerciseCatalogLoad, isExerciseCatalogLoading, showCustomModal, workoutType]);

  useEffect(() => {
    if (!showCustomModal && exerciseCatalog.length === 0) {
      setHasAttemptedExerciseCatalogLoad(false);
    }
  }, [exerciseCatalog.length, showCustomModal]);

  useEffect(() => {
    if (!showCustomModal) return;
    setExerciseCatalogError(null);
    setExerciseCatalogSearch('');
    setExerciseCatalogBodyFilter('all');
    setExerciseCatalogEquipmentFilter('all');
    setExerciseCatalogEnvironmentFilter('all');
  }, [showCustomModal, workoutType]);

  // Pre-load exercise catalog as soon as the Treinos page mounts so the modal opens instantly
  useEffect(() => {
    if (getAllExercises().length > 0) return;
    loadExercises().then((exercises) => {
      initExerciseCatalog(exercises);
    }).catch(() => {});
  }, []);

  const exerciseCatalogEntries = useMemo<ExerciseCatalogEntry[]>(() => (
    exerciseCatalog.map((exercise) => ({
      exercise,
      presentation: getExerciseCatalogPresentation(exercise),
    }))
  ), [exerciseCatalog]);

  const filteredExerciseCatalog = useMemo(() => {
    const searchQuery = deferredExerciseCatalogSearch.trim();
    const selectedBodyFilter = CATALOG_BODY_FILTERS.find((filter) => filter.key === exerciseCatalogBodyFilter);
    const selectedEquipmentFilter = CATALOG_EQUIPMENT_FILTERS.find((filter) => filter.key === exerciseCatalogEquipmentFilter);
    const selectedEnvironmentFilter = CATALOG_ENVIRONMENT_FILTERS.find((filter) => filter.key === exerciseCatalogEnvironmentFilter);

    return exerciseCatalogEntries.filter(({ presentation }) => {
      const matchesSearch = !searchQuery || matchesExerciseCatalogSearch(presentation.searchIndex, searchQuery);
      const matchesBody = !selectedBodyFilter || selectedBodyFilter.key === 'all'
        || selectedBodyFilter.terms.some((term) => matchesExerciseCatalogSearch(presentation.searchIndex, term));
      const matchesEquipment = !selectedEquipmentFilter || selectedEquipmentFilter.key === 'all'
        || selectedEquipmentFilter.terms.some((term) => matchesExerciseCatalogSearch(presentation.searchIndex, term));
      const matchesEnvironment = !selectedEnvironmentFilter || selectedEnvironmentFilter.key === 'all'
        || presentation.environment === selectedEnvironmentFilter.key;

      return matchesSearch && matchesBody && matchesEquipment && matchesEnvironment;
    });
  }, [deferredExerciseCatalogSearch, exerciseCatalogBodyFilter, exerciseCatalogEntries, exerciseCatalogEquipmentFilter, exerciseCatalogEnvironmentFilter]);

  useEffect(() => {
    setExerciseCatalogVisibleCount(CUSTOM_WORKOUT_CATALOG_BATCH_SIZE);
    if (catalogListRef.current) {
      catalogListRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [
    deferredExerciseCatalogSearch,
    exerciseCatalogBodyFilter,
    exerciseCatalogEntries.length,
    exerciseCatalogEquipmentFilter,
    exerciseCatalogEnvironmentFilter,
  ]);

  const visibleExerciseCatalog = useMemo(
    () => filteredExerciseCatalog.slice(0, exerciseCatalogVisibleCount),
    [exerciseCatalogVisibleCount, filteredExerciseCatalog],
  );
  const isExerciseCatalogBootstrapping = showCustomModal
    && exerciseCatalog.length === 0
    && !exerciseCatalogError
    && (isExerciseCatalogLoading || !hasAttemptedExerciseCatalogLoad);
  const exerciseCatalogStatusLabel = isExerciseCatalogBootstrapping
    ? 'Carregando'
    : exerciseCatalogSearch.trim() || hasExerciseCatalogFilters
      ? `${filteredExerciseCatalog.length} resultado${filteredExerciseCatalog.length === 1 ? '' : 's'}`
      : `${exerciseCatalogLoadedCount} exercício${exerciseCatalogLoadedCount === 1 ? '' : 's'}`;

  const handleExerciseCatalogVerticalScroll = React.useCallback(() => {
    const element = catalogListRef.current;
    if (!element) return;

    const distanceToEnd = element.scrollHeight - element.scrollTop - element.clientHeight;
    if (distanceToEnd > 180) return;

    setExerciseCatalogVisibleCount((current) => Math.min(current + CUSTOM_WORKOUT_CATALOG_BATCH_SIZE, filteredExerciseCatalog.length));
  }, [filteredExerciseCatalog.length]);

  const selectedCatalogEntry = useMemo(() => {
    const selectedExerciseDbId = customExercises[activeCustomExerciseIndex]?.exerciseDbId;
    if (!selectedExerciseDbId) return null;

    return exerciseCatalogEntries.find(({ exercise }) => exercise.id === selectedExerciseDbId) || null;
  }, [activeCustomExerciseIndex, customExercises, exerciseCatalogEntries]);

  const selectedExerciseIds = useMemo(() => new Set(
    customExercises
      .map((exercise) => exercise.exerciseDbId)
      .filter(Boolean) as string[],
  ), [customExercises]);

  const catalogVirtualizer = useVirtualizer({
    count: filteredExerciseCatalog.length,
    getScrollElement: () => catalogListRef.current,
    estimateSize: () => 132,
    overscan: 4,
  });

  const buildCustomExerciseFromCatalog = React.useCallback((catalogEntry: ExerciseCatalogEntry): CustomExerciseDraft => {
    const { exercise, presentation } = catalogEntry;

    return {
      name: presentation.displayName,
      reps: '3x12',
      desc: presentation.description,
      icon: <Dumbbell size={16} />,
      image: presentation.image,
      exerciseDbId: exercise.id,
      restTime: 60,
      instructions: presentation.instructions,
      bodyPartLabel: presentation.bodyPartLabel,
      targetLabel: presentation.targetLabel,
      equipmentLabel: presentation.equipmentLabel,
      environment: presentation.environment,
    };
  }, []);

  const handleSelectExerciseFromCatalog = React.useCallback((catalogEntry: ExerciseCatalogEntry) => {
    const { exercise } = catalogEntry;

    triggerHaptic('light');
    playSound('UI');

    setCustomExercises((prev) => {
      const existingIndex = prev.findIndex((item) => item.exerciseDbId === exercise.id);
      if (existingIndex >= 0) {
        setActiveCustomExerciseIndex(Math.max(0, existingIndex - 1));
        return prev.filter((_, index) => index !== existingIndex);
      }

      setActiveCustomExerciseIndex(prev.length);
      return [...prev, buildCustomExerciseFromCatalog(catalogEntry)];
    });
  }, [buildCustomExerciseFromCatalog, playSound]);

  const updateCustomExerciseDraft = React.useCallback((index: number, updates: Partial<CustomExerciseDraft>) => {
    setCustomExercises((prev) => prev.map((exercise, currentIndex) => (
      currentIndex === index ? { ...exercise, ...updates } : exercise
    )));
  }, []);

  const removeCustomExerciseDraft = React.useCallback((index: number) => {
    playSound('UI');
    setCustomExercises((prev) => prev.filter((_, currentIndex) => currentIndex !== index));
    setActiveCustomExerciseIndex((currentIndex) => Math.max(0, Math.min(currentIndex, customExercises.length - 2)));
  }, [customExercises.length, playSound]);

  const moveCustomExerciseDraft = React.useCallback((index: number, direction: -1 | 1) => {
    setCustomExercises((prev) => {
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;

      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    setActiveCustomExerciseIndex(index + direction);
    playSound('UI');
  }, [playSound]);

  const handleAddCustomWorkout = React.useCallback(() => {
    setCustomWorkoutError(null);
    if (customWorkoutTotal >= entitlements.maxCustomWorkouts) {
      openUpgrade('custom_workouts', 'treinos');
      return;
    }
    if (!customTitle.trim()) {
      setCustomWorkoutError('Dê um título à sua série antes de salvar.');
      return;
    }
    const validExercises = customExercises.filter(ex => ex.name.trim());
    if (validExercises.length === 0) {
      setCustomWorkoutError('Adicione pelo menos um exercício com nome.');
      return;
    }

    triggerHaptic('success');
    const newWorkout: CustomWorkout = {
      id: `custom-${Date.now()}`,
      title: customTitle,
      days: customDays.length > 0 ? customDays : undefined,
      exercises: validExercises.map((ex, i) => ({
        id: `ex-${Date.now()}-${i}`,
        name: ex.name,
        reps: ex.reps || '3×12',
        desc: ex.desc,
        icon: ex.icon,
        image: ex.image,
        exerciseDbId: ex.exerciseDbId,
        restTime: ex.restTime ?? 60,
        instructions: ex.instructions,
        bodyPartLabel: ex.bodyPartLabel,
        targetLabel: ex.targetLabel,
        equipmentLabel: ex.equipmentLabel,
        environment: ex.environment,
      }))
    };

    addCustomWorkout(workoutType, newWorkout);
    playSound('SUCCESS');
    setShowCustomModal(false);
    setCustomWorkoutError(null);
    setCustomTitle('');
    setCustomDays([]);
    setCustomExercises([]);
    setExerciseCatalogSearch('');
    setExerciseCatalogBodyFilter('all');
    setExerciseCatalogEquipmentFilter('all');
    setExerciseCatalogEnvironmentFilter('all');
    setActiveCustomExerciseIndex(0);
    setActiveWorkout(newWorkout.id);
  }, [customTitle, customExercises, customDays, addCustomWorkout, workoutType, playSound, customWorkoutTotal, entitlements.maxCustomWorkouts, openUpgrade]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className={cn(
        "phys-page app-page-spacing app-page-stack min-h-screen",
        activeSession ? "!pt-[64px] md:!pt-[80px]" : "!pt-20 md:!pt-28"
      )}
    >
      {/* ── Tab Navigation ─────────────────────────────────────────── */}
      <div className="relative flex items-center gap-1 rounded-2xl border border-black/5 bg-white/60 p-1 shadow-sm backdrop-blur-xl dark:border-white/8 dark:bg-white/[0.04]">
        {(['biblioteca', 'ativo'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => { playSound('UI'); setTreinosTab(tab); }}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all',
              treinosTab === tab
                ? 'bg-gd text-white shadow-lg shadow-gd/20'
                : 'text-gr dark:text-white/40 hover:text-dk dark:hover:text-white'
            )}
          >
            {tab === 'biblioteca' ? (
              <><Dumbbell size={13} /> Treinos</>
            ) : (
              <>
                <Activity size={13} />
                Ativo
                {activeSession && (
                  <span className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-gm shadow-[0_0_6px_rgba(46,196,182,0.8)] animate-pulse" />
                )}
              </>
            )}
          </button>
        ))}
      </div>

      {treinosTab === 'biblioteca' ? (
        <PageHero
          eyebrow="Treinos"
          title="Escolha seu movimento"
          description="Explore os exercícios, escolha uma sessão ou monte seu treino. Você decide quando começar."
          icon={Dumbbell}
          metrics={[
            {
              icon: Dumbbell,
              label: 'Ambiente',
              value: workoutType === 'academia' ? 'Academia' : 'Casa',
              helper: workout.dayFocus,
            },
            {
              icon: Target,
              label: 'Hoje',
              value: workout.isRestDay ? 'Descanso' : `${workout.exercises.length} ex.`,
              helper: `Dia ${currentDay}`,
            },
            {
              icon: CheckCircle2,
              label: 'Agenda',
              value: totalWorkoutsCompleted,
              helper: 'treinos registrados',
            },
            {
              icon: Clock,
              label: 'Descanso',
              value: `${restTime}s`,
              helper: 'entre séries',
            },
          ]}
        />
      ) : (
        <PageHero
          eyebrow="Sessão ativa"
          title={activeSession ? activeSession.workoutTitle : 'Nenhum treino ativo'}
          description={activeSession ? 'Marque os exercícios, faça pausas e revise a sessão antes de salvar. Cargas e séries detalhadas são opcionais.' : 'Escolha um treino na biblioteca para iniciar uma sessão.'}
          icon={Activity}
          metrics={[
            {
              icon: Timer,
              label: 'Tempo',
              value: formatTime(workoutTimer.time),
              helper: workoutTimer.running ? 'em andamento' : 'pausado',
            },
            {
              icon: CheckCircle2,
              label: 'Exercicios',
              value: activeSession ? `${trackerCompletedExercises}/${activeSession.exercises.length}` : '0/0',
              helper: 'concluídos',
            },
            ...(advancedTracking ? [{
              icon: Weight,
              label: 'Volume',
              value: activeSession ? `${activeSession.totalVolume}kg` : '0kg',
              helper: 'carga total',
            },
            {
              icon: ListChecks,
              label: 'Series',
              value: activeSession?.totalSets ?? 0,
              helper: 'registradas',
            }] : []),
          ]}
        />
      )}

      <Surface><label className="ui-setting-row"><span>Acompanhamento avançado<small className="product-muted">Exibir carga, volume e detalhes por série. Os dados existentes são preservados.</small></span><input type="checkbox" checked={advancedTracking} onChange={event => setAdvancedTracking(event.target.checked)} /></label></Surface>
      {reviewingWorkout && activeSession && <Dialog title="Revisar e salvar treino" onClose={() => setReviewingWorkout(false)}><div className="product-form"><h3>{activeSession.workoutTitle}</h3><p>Duração: {formatTime(workoutTimer.time)} · {trackerCompletedExercises} de {activeSession.exercises.length} exercícios concluídos.</p><p className="product-muted">A sessão está pausada. Você pode voltar para ajustar os registros ou salvar o que realizou.</p><ul className="product-record-list">{activeSession.exercises.map(exercise => <li key={exercise.exerciseId}><span>{exercise.name}</span><span>{exercise.sets.filter(set => set.completed).length}/{exercise.sets.length} séries concluídas</span></li>)}</ul><div className="ui-actions"><Button onClick={finishWorkout}>Salvar sessão</Button><Button variant="secondary" onClick={() => setReviewingWorkout(false)}>Voltar à sessão</Button></div></div></Dialog>}

      {/* Progression Suggestion Banner */}
      {advancedTracking && treinosTab === 'biblioteca' && showProgressionSuggestion && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          transition={panelTransition}
          className="bg-linear-to-r from-gd to-gm rounded-2xl p-4 text-white shadow-lg border border-white/20 overflow-hidden"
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
              className="bg-white text-gd px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider hover:bg-opacity-90 transition-all shrink-0"
            >
              Subir de Nível
            </button>
          </div>
        </motion.div>
      )}

      {/* Workout Type Selector */}
      {treinosTab === 'biblioteca' && (
        <div className="bg-gp dark:bg-gd/10 border border-gd/20 rounded-2xl p-4 mb-6 flex items-start gap-3">
          <Info className="text-gd shrink-0 mt-0.5" size={20} />
          <p className="text-xs text-gd/80 leading-relaxed">
            <strong>Aviso:</strong> Os exercícios e séries presentes neste aplicativo são apenas sugestões. Consulte sempre um profissional especializado antes de iniciar qualquer atividade. O uso deste aplicativo não garante resultados, como ganho de massa muscular ou perda de peso.
          </p>
        </div>
      )}
      {treinosTab === 'biblioteca' && (
        <div className="relative grid grid-cols-2 bg-cd/40 dark:bg-black/20 p-1.5 rounded-2xl border border-white/20 dark:border-white/5 shadow-inner gap-1 overflow-hidden">
          {/* Sliding animated pill */}
          {workoutType === 'casa' && (
            <motion.div
              layoutId="workout-type-pill"
              className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-6px)] bg-gd rounded-[14px] shadow-lg"
              transition={softSpring}
            />
          )}
          {workoutType === 'academia' && (
            <motion.div
              layoutId="workout-type-pill"
              className="absolute top-1.5 bottom-1.5 right-1.5 w-[calc(50%-6px)] bg-gd rounded-[14px] shadow-lg"
              transition={softSpring}
            />
          )}

          {/* Casa button */}
          <button
            onClick={() => {
              playSound('UI');
              setWorkoutType('casa');
              setActiveWorkout('intermediate');
              updateWorkoutTimer({ time: 0, running: false, isCountdown: false });
            }}
            className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3 py-3.5 sm:py-4 px-3 rounded-[14px] transition-colors duration-300"
          >
            <div className={cn(
              "flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all duration-300",
              workoutType === 'casa'
                ? "bg-white/20 text-white"
                : "bg-black/5 dark:bg-white/8 text-gr"
            )}>
              <Activity size={20} />
            </div>
            <div className="flex flex-col items-start min-w-0">
              <span className={cn(
                "text-[13px] sm:text-sm font-black leading-tight transition-colors duration-300",
                workoutType === 'casa' ? "text-white" : "text-dk dark:text-white/60"
              )}>
                Em Casa
              </span>
              <span className={cn(
                "text-[10px] font-medium leading-tight hidden sm:block transition-colors duration-300",
                workoutType === 'casa' ? "text-white/70" : "text-gr"
              )}>
                Sem equipamentos
              </span>
            </div>
          </button>

          {/* Academia button */}
          <button
            onClick={() => {
              playSound('UI');
              setWorkoutType('academia');
              setActiveWorkout('beginner');
              updateWorkoutTimer({ time: 0, running: false, isCountdown: false });
            }}
            className="relative z-10 flex items-center justify-center gap-2.5 sm:gap-3 py-3.5 sm:py-4 px-3 rounded-[14px] transition-colors duration-300"
          >
            <div className={cn(
              "flex items-center justify-center w-9 h-9 rounded-xl shrink-0 transition-all duration-300",
              workoutType === 'academia'
                ? "bg-white/20 text-white"
                : "bg-black/5 dark:bg-white/8 text-gr"
            )}>
              <Dumbbell size={20} />
            </div>
            <div className="flex flex-col items-start min-w-0">
              <span className={cn(
                "text-[13px] sm:text-sm font-black leading-tight transition-colors duration-300",
                workoutType === 'academia' ? "text-white" : "text-dk dark:text-white/60"
              )}>
                Academia
              </span>
              <span className={cn(
                "text-[10px] font-medium leading-tight hidden sm:block transition-colors duration-300",
                workoutType === 'academia' ? "text-white/70" : "text-gr"
              )}>
                Com equipamentos
              </span>
            </div>
          </button>
        </div>
      )}

      {/* Top Section: Evolution & Level/Timer */}
      {treinosTab === 'biblioteca' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Related routine and workout history */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button onClick={() => { playSound('UI'); setActiveTab('checklist'); }} className="group relative rounded-2xl p-5 sm:p-6 shadow-lg border border-gm/30 flex items-center justify-between overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-[transform,box-shadow,border-color,background-color] duration-300 bg-dk dark:bg-white/5 text-left w-full">
              {/* Glows */}
              <div className="absolute inset-0 bg-linear-to-br from-gm/20 via-transparent to-gd/10 pointer-events-none" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gm/45 to-transparent" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-gm/20 p-1.5 rounded-lg border border-gm/30">
                    <Target size={12} className="text-gm" />
                  </div>
                  <span className="text-[10px] font-black text-gm uppercase tracking-[3px]">Seu dia</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white leading-tight">Minha rotina</h3>
                <p className="text-xs text-white/50 mt-1 flex items-center gap-1.5">
                  <Zap size={10} className="text-gm" />
                  Organize movimento e autocuidado
                </p>
              </div>
              <div className="relative z-10">
                <div className="bg-gm/20 border border-gm/30 p-3 rounded-2xl group-hover:bg-gm/30 group-hover:border-gm/50 transition-[transform,background-color,border-color] group-hover:scale-[1.04] duration-300">
                  <ChevronRight size={22} className="text-gm" />
                </div>
              </div>
            </button>

            <button
              onClick={() => { playSound('UI'); setActiveSubTab('treinos-historico'); setActiveTab('calendario'); }}
              className="group relative rounded-2xl p-5 sm:p-6 shadow-lg border flex items-center justify-between overflow-hidden hover:shadow-xl hover:-translate-y-0.5 transition-[transform,box-shadow,border-color,background-color] duration-300 text-left bg-dk dark:bg-white/5 border-white/10 dark:border-white/10"
            >
              {/* Accent wash */}
              <div className="absolute inset-0 bg-linear-to-br from-gd/20 via-transparent to-gm/10 pointer-events-none" />
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gd/45 to-transparent" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <div className="bg-gd/20 p-1.5 rounded-lg border border-gd/30">
                    <ClipboardList size={12} className="text-gd" />
                  </div>
                  <span className="text-[10px] font-black text-gd uppercase tracking-[3px]">Rastreio</span>
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white leading-tight">Meus Treinos</h3>
                <p className="text-xs text-white/50 mt-1 flex items-center gap-1.5">
                  <Activity size={10} className="text-gd" />
                  Histórico centralizado na Agenda
                </p>
              </div>
              <div className="relative z-10 flex flex-col items-center gap-1.5">
                <div className="bg-gd/20 border border-gd/30 p-3 rounded-2xl group-hover:bg-gd/30 group-hover:border-gd/50 transition-[transform,background-color,border-color] group-hover:scale-[1.04] duration-300">
                  <ArrowRight size={22} className="text-gd" />
                </div>
              </div>
            </button>
          </div>



          {/* Training Days Selector */}
          <div className={cn(glassCardClass, 'relative overflow-hidden p-5')}>
            <CardGlow />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gd/15 text-gd">
                    <Bell size={13} />
                  </div>
                  <span className="text-[10px] font-black text-gd uppercase tracking-[2.5px]">Dias de Treino</span>
                </div>
                {(() => {
                  const td = state.trainingDays ?? [1, 3, 5];
                  const todayIdx = new Date().getDay();
                  const isToday = td.includes(todayIdx);
                  return (
                    <span className={cn(
                      'text-[10px] font-black px-2.5 py-1 rounded-full',
                      isToday
                        ? 'bg-gm/15 text-gm border border-gm/30'
                        : 'bg-black/5 dark:bg-white/5 text-gr border border-black/5 dark:border-white/8'
                    )}>
                      {isToday ? '✦ Hoje é dia!' : `${td.length}×/semana`}
                    </span>
                  );
                })()}
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {[['D','Dom',0],['S','Seg',1],['T','Ter',2],['Q','Qua',3],['Q','Qui',4],['S','Sex',5],['S','Sáb',6]].map(([short, label, idx]) => {
                  const dayIdx = idx as number;
                  const td = state.trainingDays ?? [1, 3, 5];
                  const isSelected = td.includes(dayIdx);
                  const isToday = new Date().getDay() === dayIdx;
                  return (
                    <button
                      key={dayIdx}
                      onClick={() => {
                        playSound('UI');
                        const current = state.trainingDays ?? [1, 3, 5];
                        const next = isSelected
                          ? current.filter(d => d !== dayIdx)
                          : [...current, dayIdx].sort((a, b) => a - b);
                        updateState({ trainingDays: next });
                      }}
                      aria-label={String(label)}
                      className={cn(
                        'flex flex-col items-center gap-1 py-2 rounded-xl border text-[10px] font-black transition-all',
                        isSelected
                          ? 'bg-gd text-white border-gd shadow-md shadow-gd/25'
                          : 'bg-black/4 dark:bg-white/4 text-gr border-black/6 dark:border-white/8 hover:border-gd/30 hover:text-gd'
                      )}
                    >
                      <span>{String(short)}</span>
                      {isToday && (
                        <span className={cn('w-1.5 h-1.5 rounded-full', isSelected ? 'bg-white' : 'bg-gd')} />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-3 text-[10px] text-gr text-center">
                {(state.trainingDays ?? [1, 3, 5]).length} dia{(state.trainingDays ?? [1, 3, 5]).length !== 1 ? 's' : ''} selecionado{(state.trainingDays ?? [1, 3, 5]).length !== 1 ? 's' : ''} por semana
              </p>
            </div>
          </div>

          {/* Right: Level Experience & Timer */}
          <div className="space-y-4 sm:space-y-6">
            <div className={cn(glassCardClass, "p-5 sm:p-6")}>
              <CardGlow />
              <div className="relative z-10">
                <div className="text-[10px] font-bold tracking-[2.5px] uppercase mb-4 flex items-center gap-2 text-gd">
                  <Dumbbell size={14} /> ✦ Série de Treinos
                </div>

                {/* Level selector */}
                <div className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 mb-5">
                  {Object.keys(workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS).map((key) => {
                    const w = (workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS)[key];
                    const WIcon = w.icon;
                    const isActive = activeWorkout === key;
                    return (
                      <button
                        key={key}
                        onClick={() => { playSound('UI'); setExperienceLevel(key as any); setActiveWorkout(key); setSelectedScheduleDay(new Date().getDay()); }}
                        className={cn(
                          'flex flex-col items-center gap-1.5 p-3 rounded-2xl border font-bold text-center transition-all',
                          isActive ? `${w.bg} ${w.border} shadow-md` : 'bg-black/3 dark:bg-white/3 border-white/10 hover:border-white/20'
                        )}
                      >
                        <WIcon size={18} className={isActive ? w.color : 'text-gr'} />
                        <span className={cn('text-[11px] leading-tight', isActive ? w.color : 'text-gr dark:text-white/50')}>{w.title}</span>
                        {isActive && <CheckCircle2 size={11} className={w.color} />}
                      </button>
                    );
                  })}
                  {/* Add custom series button — sits next to Avançado */}
                  <button
                    aria-label="Criar série personalizada"
                    onClick={openCustomWorkoutModal}
                    className="flex flex-col items-center justify-center gap-1.5 p-3 rounded-2xl border border-dashed border-gd/40 bg-gd/5 hover:bg-gd/10 hover:border-gd/60 transition-all group"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="text-gd transition-transform duration-300 group-hover:scale-[1.04]">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className="text-[9px] font-black text-gd uppercase tracking-[1.5px] leading-tight">Nova</span>
                  </button>
                </div>

                {/* Weekly schedule */}
                {(() => {
                  const baseWorkouts = workoutType === 'casa' ? WORKOUTS : GYM_WORKOUTS;
                  const plan = activeWorkout in baseWorkouts ? baseWorkouts[activeWorkout as keyof typeof baseWorkouts] : null;
                  const dayLabels = ['D','S','T','Q','Q','S','S'];
                  const dayNames = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
                  const todayIdx = new Date().getDay();
                  return (
                    <div className="mb-5">
                      <p className="text-[9px] font-black uppercase tracking-[2px] text-gr/60 mb-2">Esta Semana</p>
                      <div className="grid grid-cols-7 gap-1 mb-3">
                        {[0,1,2,3,4,5,6].map(dayIdx => {
                          const dayWorkout = plan?.schedule?.[dayIdx];
                          const isSel = selectedScheduleDay === dayIdx;
                          const isToday = todayIdx === dayIdx;
                          return (
                            <button
                              key={dayIdx}
                              onClick={() => { playSound('UI'); setSelectedScheduleDay(dayIdx); }}
                              className={cn(
                                'flex flex-col items-center gap-0.5 py-2 rounded-xl border text-[10px] font-black transition-all relative',
                                isSel
                                  ? 'bg-gd text-white border-gd shadow-md shadow-gd/25'
                                  : dayWorkout
                                    ? 'bg-black/4 dark:bg-white/4 text-dk dark:text-white/80 border-gd/20 hover:border-gd/40'
                                    : 'bg-black/2 dark:bg-white/2 text-gr/40 border-black/5 dark:border-white/5'
                              )}
                            >
                              <span>{dayLabels[dayIdx]}</span>
                              {dayWorkout
                                ? <span className={cn('w-1 h-1 rounded-full', isSel ? 'bg-white' : 'bg-gd')} />
                                : <span className="text-[7px] text-gr/30">—</span>
                              }
                              {isToday && !isSel && (
                                <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-gm" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {plan ? (() => {
                        const dw = plan.schedule?.[selectedScheduleDay];
                        if (dw) return (
                          <div className="flex items-center justify-between gap-3 p-3.5 rounded-2xl border border-gd/15 bg-gd/5">
                            <div className="min-w-0">
                              <p className="text-[10px] font-black text-gd uppercase tracking-wide">{dayNames[selectedScheduleDay]}</p>
                              <p className="text-sm font-black text-dk dark:text-white leading-tight">{dw.focus}</p>
                              <p className="text-[10px] text-gr mt-0.5">{dw.exercises.length} exercícios</p>
                            </div>
                            <button
                              onClick={() => handleStartWorkout({ title: `${plan.title} — ${dw.focus}`, exercises: dw.exercises })}
                              className="shrink-0 flex items-center gap-2 bg-gd text-white px-4 py-2.5 rounded-2xl font-black text-[11px] uppercase tracking-wider shadow-lg shadow-gd/25 hover:opacity-90 active:scale-95 transition-all"
                            >
                              <Play size={13} fill="currentColor" />
                              Iniciar
                            </button>
                          </div>
                        );
                        return (
                          <div className="flex items-center gap-2 p-3.5 rounded-2xl border border-black/5 dark:border-white/8 bg-black/2 dark:bg-white/2">
                            <Circle size={13} className="text-gr/40 shrink-0" />
                            <p className="text-[11px] font-bold text-gr/60">{dayNames[selectedScheduleDay]} — Descanso</p>
                          </div>
                        );
                      })() : null}
                    </div>
                  );
                })()}

                <div className="flex flex-col gap-3">

                  {/* Custom Workouts */}
                  {(state.customWorkouts?.[workoutType] || []).map((w) => {
                    const isActive = activeWorkout === w.id;
                    return (
                      <div key={w.id} className="relative group/custom">
                        <button
                          onClick={() => {
                            playSound('UI');
                            setActiveWorkout(w.id);
                          }}
                          className={cn(
                            "w-full relative flex items-center gap-4 px-4 py-4 rounded-2xl font-bold transition-all duration-300 text-left border overflow-hidden",
                            isActive
                              ? "bg-gd/10 border-gd/30 shadow-lg scale-[1.01]"
                              : "bg-black/3 dark:bg-white/3 border-white/10 hover:border-white/20"
                          )}
                        >
                          {isActive && <div className="absolute inset-0 bg-linear-to-r from-gd/10 to-transparent pointer-events-none" />}
                          <div className={cn(
                            "flex items-center justify-center w-11 h-11 rounded-2xl shrink-0 transition-all duration-300 shadow-sm",
                            isActive ? "bg-gd/20 shadow-md" : "bg-black/5 dark:bg-white/5"
                          )}>
                            <Dumbbell size={22} className={isActive ? "text-gd" : "text-gr"} />
                          </div>
                          <div className="relative z-10 flex-1 min-w-0">
                            <div className={cn("text-sm font-black leading-tight transition-colors", isActive ? "text-gd" : "text-dk dark:text-white/80")}>{w.title}</div>
                            <div className="text-[10px] text-gr font-semibold mt-0.5">Série Personalizada</div>
                          </div>
                          {isActive
                            ? <CheckCircle2 size={20} className="relative z-10 text-gd shrink-0 drop-shadow-sm" />
                            : <ChevronRight size={16} className="text-gr/40" />}
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            playSound('UI');
                            deleteCustomWorkout(workoutType, w.id);
                            if (activeWorkout === w.id) setActiveWorkout('intermediate');
                          }}
                          aria-label={`Remover série ${w.title}`}
                          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-red-500 opacity-0 group-hover/custom:opacity-100 transition-opacity z-20"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    );
                  })}

                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Workout Tracker View */}
      {treinosTab === 'ativo' && activeSession && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="workout-tracker-shell space-y-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:space-y-7"
        >
          {/* ── Sticky Status Bar ─────────────────────────────────────────── */}
          <div className="sticky top-[76px] md:top-[100px] z-40">
            <div className={cn(glassCardClass, 'workout-tracker-status theme-chrome-surface relative overflow-hidden p-0')}>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gd/65 to-transparent" />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-gd/6 via-transparent to-transparent" />
              <div className="relative p-4 lg:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="inline-flex items-center gap-2 rounded-full border border-gd/18 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-gd">
                      <Activity size={12} />
                      Sessão ativa
                    </div>
                    <h2 className="mt-3 text-lg font-black leading-none tracking-tight text-dk dark:text-white lg:text-xl">
                      {activeSession.workoutTitle}
                    </h2>
                    <p className="mt-1 text-[11px] font-semibold text-gr dark:text-white/55 lg:text-xs">
                      {workoutType === 'academia' ? 'Treino de academia' : 'Treino em casa'}
                    </p>
                  </div>

                  <button
                    onClick={() => { updateWorkoutTimer({ running: false }); setReviewingWorkout(true); }}
                    className="inline-flex shrink-0 items-center gap-2 rounded-[20px] bg-gd px-4 py-3 text-xs font-black text-white shadow-[0_16px_32px_rgba(37,99,235,0.24)] transition-all hover:opacity-90 active:scale-[0.98] lg:px-5 lg:text-sm"
                  >
                    <Flag size={14} />
                    <span>Revisar</span>
                  </button>
                </div>

                {advancedTracking && <div className="mt-5 grid grid-cols-3 gap-3">
                  <div className="rounded-[20px] border border-gd/18 bg-gd/[0.07] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-gd/16 dark:bg-gd/[0.10]">
                    <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/40">
                      <Timer size={11} className="text-gd" />
                      <span>Tempo</span>
                    </div>
                    <div className="text-base font-black tabular-nums text-gd lg:text-[1.05rem]">{formatTime(workoutTimer.time)}</div>
                  </div>

                  <div className="rounded-[20px] border border-[color:var(--color-phys)]/16 bg-[color:var(--color-phys)]/[0.06] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-[color:var(--color-phys)]/14 dark:bg-[color:var(--color-phys)]/[0.08]">
                    <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/40">
                      <Weight size={11} className="text-[color:var(--color-phys)]" />
                      <span>Volume</span>
                    </div>
                    <div className="text-base font-black tabular-nums text-dk dark:text-white lg:text-[1.05rem]">
                      {activeSession.totalVolume}
                      <span className="ml-1 text-[10px] font-bold text-gr dark:text-white/45">kg</span>
                    </div>
                  </div>

                  <div className="rounded-[20px] border border-gm/16 bg-gm/[0.06] px-3 py-3.5 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.35)] dark:border-gm/14 dark:bg-gm/[0.08]">
                    <div className="mb-1 inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/40">
                      <ListChecks size={11} className="text-gm" />
                      <span>Séries</span>
                    </div>
                    <div className="text-base font-black tabular-nums text-dk dark:text-white lg:text-[1.05rem]">{activeSession.totalSets}</div>
                  </div>
                </div>

                }
                <div className="mt-4 rounded-[26px] border border-black/6 bg-white/55 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] dark:border-white/8 dark:bg-white/[0.04]">
                  <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                      <div className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-[18px] shrink-0 transition-colors',
                        isResting ? 'bg-rose-500/15 text-rose-500' : 'bg-gd/10 text-gd'
                      )}>
                        <Timer size={18} className={isResting ? 'animate-pulse' : ''} />
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">Descanso</p>
                        <p className="mt-1 text-[11px] font-semibold text-dk dark:text-white/85">
                          {isResting ? 'Cronômetro rodando' : 'Pronto para iniciar'}
                        </p>
                      </div>

                      <div className="ml-auto flex items-center gap-1.5 rounded-[18px] border border-black/6 bg-black/[0.03] px-2 py-2 dark:border-white/8 dark:bg-white/[0.04] lg:ml-0">
                        <button
                          onClick={() => { playSound('UI'); setRestTimer(Math.max(0, restTimer - 15)); }}
                          aria-label="-15 segundos"
                          className="tracker-rest-control flex h-8 w-8 items-center justify-center rounded-[14px] bg-black/[0.05] text-dk transition-colors hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-white"
                        >
                          <Minus size={13} />
                        </button>
                        <span className="w-[66px] text-center font-mono text-xl font-black tabular-nums text-gd">{formatTime(restTimer)}</span>
                        <button
                          onClick={() => { playSound('UI'); setRestTimer(restTimer + 15); }}
                          aria-label="+15 segundos"
                          className="tracker-rest-control flex h-8 w-8 items-center justify-center rounded-[14px] bg-black/[0.05] text-dk transition-colors hover:bg-black/[0.08] dark:bg-white/[0.06] dark:text-white"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        playSound('UI');
                        if (isResting) { setIsResting(false); }
                        else { if (restTimer === 0) setRestTimer(restTime); setIsResting(true); }
                      }}
                      className={cn(
                        'tracker-rest-action inline-flex shrink-0 items-center justify-center gap-2 rounded-[20px] px-5 py-3 text-sm font-black text-white transition-all max-[375px]:w-full',
                        isResting
                          ? 'bg-rose-500 shadow-[0_14px_28px_rgba(244,63,94,0.22)] hover:bg-rose-600'
                          : 'bg-gd shadow-[0_14px_28px_rgba(37,99,235,0.22)] hover:opacity-90'
                      )}
                    >
                      {isResting ? <Square size={13} className="fill-current" /> : <Play size={13} className="fill-current" />}
                      {isResting ? 'Parar' : 'Iniciar'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ── Exercise Cards ──────────────────────────────────────────────── */}
          <section className="space-y-4 pt-1 lg:pt-2">
            <div className="flex flex-wrap items-end justify-between gap-3 px-1">
              <div className="min-w-0">
                <div className="inline-flex items-center gap-2 rounded-full border border-black/6 bg-white/70 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:border-white/8 dark:bg-white/[0.04] dark:text-white/45">
                  <ClipboardList size={12} className="text-gd" />
                  Exercícios da sessão
                </div>
                <p className="mt-2 text-[12px] font-medium leading-relaxed text-gr dark:text-white/55">
                  Registre cargas, repetições e notas sem misturar a lista com a barra fixa da sessão.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-gd/18 bg-gd/[0.07] px-3 py-1.5 text-[11px] font-black text-dk dark:border-gd/16 dark:bg-gd/[0.10] dark:text-white/85">
                <CheckCircle2 size={13} className="text-gd" />
                <span>{trackerCompletedExercises}/{activeSession.exercises.length} concluídos</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:gap-6 xl:grid-cols-2">
              {activeSession.exercises.map((ex, exIdx) => {
                const allDone = ex.sets.every(s => s.completed);
                const completedSets = ex.sets.filter((set) => set.completed).length;
                const catalogExerciseId = ex.catalogExerciseId || ex.exerciseId;
                return (
                  <motion.div
                    key={ex.exerciseId ? `${ex.exerciseId}-${exIdx}` : `${ex.name}-${exIdx}`}
                    animate={{ opacity: allDone ? 0.75 : 1, scale: allDone ? 0.99 : 1 }}
                    className={cn(
                      glassCardClass,
                      'workout-exercise-card relative overflow-hidden p-0',
                      allDone
                        ? 'shadow-[0_22px_40px_rgba(13,148,136,0.12)]'
                        : 'shadow-[0_18px_34px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_38px_rgba(0,0,0,0.28)]'
                    )}
                  >
                    <div className={cn(
                      'absolute inset-x-4 top-0 h-[2px] rounded-full bg-linear-to-r',
                      allDone ? 'from-gm via-gd to-transparent' : 'from-gd/80 via-gm/60 to-transparent'
                    )} />
                    <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-gd/5 via-transparent to-transparent" />
                    {/* Exercise Header */}
                    <div className="relative flex items-start gap-4 border-b border-black/5 p-4 lg:p-5 dark:border-white/8">
                      {/* Thumbnail */}
                      <div
                        className={cn(
                          'relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-[22px] border bg-black/5 shadow-[0_18px_30px_rgba(15,23,42,0.14)] dark:bg-white/[0.05] lg:h-[72px] lg:w-[72px]',
                          allDone ? 'border-gd/24 ring-2 ring-gd/10' : 'border-black/5 dark:border-white/10'
                        )}
                        onClick={() => {
                          playSound('UI');
                          const originalEx = getOriginalExercise(catalogExerciseId) || getOriginalExercise(ex.exerciseId);
                          setSelectedExercise({
                            id: ex.exerciseId,
                            exerciseId: catalogExerciseId,
                            name: ex.name,
                            reps: originalEx?.reps || '',
                            desc: originalEx?.desc || '',
                            icon: originalEx?.icon || <Dumbbell size={16} />,
                            image: ex.image || originalEx?.image,
                          });
                        }}
                      >
                        <ResolvedExerciseImage
                          exerciseId={catalogExerciseId}
                          exerciseName={ex.name}
                          overrideSrc={ex.image}
                          alt={ex.name}
                          className="h-full w-full object-cover"
                        />
                        {allDone && (
                          <div className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gd text-white shadow-md shadow-gd/25">
                            <CheckCircle2 size={12} className="fill-current" />
                          </div>
                        )}
                      </div>
                      {/* Name + actions */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="line-clamp-2 text-base font-black leading-tight tracking-tight text-dk dark:text-white lg:text-[1.05rem]">
                            <TranslatedName id={catalogExerciseId} originalName={ex.name} />
                          </h3>
                          <p className="mt-1 text-[11px] font-medium text-gr dark:text-white/45">{ex.sets.length} série{ex.sets.length > 1 ? 's' : ''} registrada{ex.sets.length > 1 ? 's' : ''}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => toggleFavorite(catalogExerciseId)} aria-label={favoriteExerciseIds.has(catalogExerciseId) ? 'Remover dos favoritos' : 'Adicionar aos favoritos'} className={cn('flex h-9 w-9 items-center justify-center rounded-[16px] border border-black/6 bg-white/70 transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-white/8 dark:bg-white/[0.04]', favoriteExerciseIds.has(catalogExerciseId) ? 'text-rose-500' : 'text-gr hover:text-rose-500')}>
                            <Heart size={16} className={favoriteExerciseIds.has(catalogExerciseId) ? "fill-current" : ""} />
                          </button>
                          <button onClick={() => shareExercise(ex)} aria-label="Compartilhar exercício" className="flex h-9 w-9 items-center justify-center rounded-[16px] border border-black/6 bg-white/70 text-gr transition-colors shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] hover:text-sky-500 dark:border-white/8 dark:bg-white/[0.04]">
                            <Share2 size={16} />
                          </button>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-black/6 bg-white/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-gr shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:border-white/8 dark:bg-white/[0.04] dark:text-white/55">
                          <ClipboardList size={11} className="text-gd" />
                          {completedSets}/{ex.sets.length} concluídas
                        </span>
                        <span className={cn(
                          'inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em]',
                          allDone
                            ? 'border-gm/20 bg-gm/12 text-gm'
                            : 'border-amber-500/15 bg-amber-500/10 text-amber-500'
                        )}>
                          {allDone ? 'Concluído' : 'Em andamento'}
                        </span>
                      </div>
                      {/* Notes input */}
                      <div className="tracker-note-shell mt-3 flex items-center gap-2.5 border-t border-dashed border-black/6 pt-3 text-gr transition-colors focus-within:text-gd dark:border-white/8">
                        <MessageSquare size={14} className="shrink-0" />
                        <input
                          type="text"
                          placeholder="Notas..."
                          value={ex.notes}
                          onChange={(e) => updateNotes(ex.exerciseId, e.target.value)}
                          className="tracker-note-input w-full border-none bg-transparent p-0 text-[14px] font-semibold text-dk outline-none placeholder:font-semibold placeholder:text-gr/45 focus:ring-0 dark:text-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sets Table */}
                  {!advancedTracking && <div className="px-4 pb-4"><Button variant="secondary" aria-pressed={allDone} onClick={() => toggleExerciseCompletion(ex.exerciseId)}>{allDone ? 'Desfazer exercício concluído' : 'Marcar exercício concluído'}</Button></div>}
                  <div hidden={!advancedTracking} className="px-4 sm:px-5 pt-3 pb-4 sm:pb-5">
                    <div className="rounded-[24px] border border-black/6 bg-black/[0.03] p-3 lg:p-4 dark:border-white/8 dark:bg-white/[0.03]">
                      {/* Column headers */}
                      <div className="grid grid-cols-[26px_1fr_1fr_1.5fr_38px] lg:grid-cols-[32px_1fr_1fr_1fr_40px_40px] gap-1.5 px-1.5 mb-3 text-[9px] lg:text-[10px] font-bold uppercase tracking-widest text-gr">
                        <div className="text-center">#</div>
                        <div className="text-center">KG</div>
                        <div className="text-center">Reps</div>
                        <div className="hidden lg:block text-center">PSE</div>
                        <div className="text-center">Anterior</div>
                        <div className="text-center"><CheckCircle2 size={13} className="mx-auto" /></div>
                      </div>

                      {/* Set rows */}
                      <div className="space-y-2">
                        {ex.sets.map((set, idx) => (
                          <motion.div
                            key={set.id}
                            initial={{ opacity: 0, x: -4 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={panelTransition}
                            className={cn(
                              'grid grid-cols-[26px_1fr_1fr_1.5fr_38px] items-center gap-1.5 rounded-[22px] border px-2 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.28)] transition-all duration-300 lg:grid-cols-[32px_1fr_1fr_1fr_40px_40px] lg:px-2.5',
                              set.completed
                                ? 'border-gd/18 bg-linear-to-r from-gd/[0.14] to-gm/[0.05] dark:border-gd/20 dark:from-gd/[0.16] dark:to-gm/[0.06]'
                                : 'border-black/6 bg-white/65 dark:border-white/8 dark:bg-white/[0.04]'
                            )}
                          >
                            {/* # */}
                            <div className="text-center font-black text-xs text-dk dark:text-white/80">
                              {set.type === 'W' ? 'W' : idx + 1}
                            </div>
                            {/* KG */}
                            <input
                              type="number"
                              inputMode="decimal"
                              placeholder="0"
                              value={set.weight || ''}
                              onChange={(e) => updateSet(ex.exerciseId, set.id, { weight: parseFloat(e.target.value) || 0 })}
                              className="tracker-set-input w-full px-1.5 py-2 text-center text-sm font-black text-dk transition-all outline-none placeholder:text-black/20 focus:ring-2 focus:ring-gd/60 dark:text-white dark:placeholder:text-white/20"
                            />
                            {/* Reps */}
                            <input
                              type="number"
                              inputMode="numeric"
                              placeholder="0"
                              value={set.reps || ''}
                              onChange={(e) => updateSet(ex.exerciseId, set.id, { reps: parseInt(e.target.value) || 0 })}
                              className="tracker-set-input w-full px-1.5 py-2 text-center text-sm font-black text-dk transition-all outline-none placeholder:text-black/20 focus:ring-2 focus:ring-gd/60 dark:text-white dark:placeholder:text-white/20"
                            />
                            {/* PSE — hidden on mobile */}
                            <button
                              onClick={() => { const nextRpe = ((set.rpe || 0) % 10) + 1; updateSet(ex.exerciseId, set.id, { rpe: nextRpe }); }}
                              className="tracker-rpe-button hidden w-full rounded-[16px] py-2.5 text-[10px] font-black text-gr transition-colors hover:text-gd lg:block"
                            >
                              {set.rpe || '—'}
                            </button>
                            {/* Anterior */}
                            <div className="px-1 text-center">
                              <span className="block truncate text-[9px] font-medium text-gr lg:text-[10px]">
                                {getAnteriorData(ex.name, idx)}
                              </span>
                            </div>
                            {/* Check */}
                            <button
                              onClick={() => toggleSetCompletion(ex.exerciseId, set.id)}
                              aria-label={set.completed ? 'Desmarcar série' : 'Marcar série como concluída'}
                              aria-pressed={set.completed}
                              className={cn(
                                'mx-auto flex h-9 w-9 items-center justify-center rounded-[16px] border transition-all lg:h-10 lg:w-10',
                                set.completed
                                  ? 'bg-gd border-gd text-white shadow-md shadow-gd/25 scale-105'
                                  : 'bg-white/80 dark:bg-black/30 border-black/8 dark:border-white/10 text-grl hover:border-gd/50 hover:text-gd'
                              )}
                            >
                              <motion.div animate={{ scale: set.completed ? [1, 1.08, 1] : 1 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                                <CheckCircle2 size={15} className={set.completed ? 'fill-current' : ''} />
                              </motion.div>
                            </button>
                          </motion.div>
                        ))}
                      </div>

                      {/* Add Set Button */}
                      <button
                        onClick={() => addSet(ex.exerciseId)}
                        className="tracker-add-set-button mt-3 flex w-full items-center justify-center gap-2 rounded-[22px] border border-dashed border-black/10 bg-black/[0.02] py-3.5 text-xs font-bold text-gr transition-all hover:border-gd/40 hover:bg-black/5 hover:text-gd dark:border-white/8 dark:bg-white/[0.02] dark:hover:bg-white/5"
                      >
                        <PlusCircle size={15} />
                        Adicionar Série
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
          </section>

          {/* Cancel Workout Button */}
          <button
            onClick={() => {
              playSound('UI');
              setShowCancelModal(true);
            }}
            className="w-full rounded-[24px] border border-red-500/16 bg-red-500/[0.04] py-4 text-sm font-bold text-red-500 transition-all hover:bg-red-500/[0.08] dark:border-red-500/20 dark:hover:bg-red-500/10"
          >
            Cancelar Treino
          </button>
        </motion.div>
      )}

      {/* Ativo — estado vazio */}
      {treinosTab === 'ativo' && !activeSession && (
        <div className="flex flex-col items-center justify-center py-20 gap-5">
          <div className="w-16 h-16 rounded-2xl bg-gd/10 flex items-center justify-center border border-gd/20">
            <Dumbbell size={28} className="text-gd" />
          </div>
          <div className="text-center">
            <p className="text-base font-black text-dk dark:text-white">Nenhum treino ativo</p>
            <p className="text-sm text-gr mt-1">Escolha um treino para iniciar a sessão.</p>
          </div>
          <button
            onClick={() => { playSound('UI'); setTreinosTab('biblioteca'); }}
            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gd text-white font-black text-sm shadow-lg shadow-gd/20 hover:opacity-90 active:scale-95 transition-all"
          >
            <Dumbbell size={16} />
            Escolher Treino
          </button>
        </div>
      )}

      {/* Workout List Section */}
      {treinosTab === 'biblioteca' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          <div className="space-y-4 sm:space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeWorkout}-${selectedScheduleDay}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={panelTransition}
                className={cn(glassCardClass, "relative overflow-hidden shadow-xl")}
              >
                <div className={cn("absolute top-0 left-0 right-0 h-1", workout.bg || "bg-gd/30")} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={cn("w-7 h-7 rounded-xl flex items-center justify-center shrink-0", workout.bg || "bg-gd/10")}>
                          <Dumbbell size={14} className={workout.color || "text-gd"} />
                        </div>
                        <span className={cn("text-[9px] font-black uppercase tracking-[2px]", workout.color || "text-gd")}>
                          {(workout as any).isRestDay ? 'Descanso' : 'Treino do Dia'}
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-dk dark:text-white leading-tight">{workout.title}</h3>
                      <p className="text-[11px] mt-1 text-gr dark:text-white/50 leading-relaxed">{workout.desc}</p>
                    </div>
                    {!(workout as any).isRestDay && (
                      <button
                        onClick={() => handleStartWorkout(workout)}
                        className="shrink-0 flex flex-col items-center gap-1.5 bg-gd hover:opacity-90 text-white px-4 py-3 rounded-2xl font-black text-[11px] uppercase tracking-wider shadow-lg shadow-gd/25 transition-[opacity,transform] duration-300 hover:scale-[1.02] active:scale-[0.98]"
                      >
                        <Play size={16} fill="currentColor" />
                        Iniciar
                      </button>
                    )}
                  </div>
                  {(workout as any).isRestDay ? (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-black/3 dark:bg-white/3 text-gr/60">
                      <Circle size={14} className="shrink-0" />
                      <p className="text-xs font-bold">Dia de descanso — recuperação ativa</p>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {(workout.exercises || []).map((ex: any, i: number) => (
                        <div key={ex.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-black/3 dark:bg-white/3">
                          <span className="w-5 h-5 rounded-full bg-gd/15 flex items-center justify-center text-[9px] font-black text-gd shrink-0">{i + 1}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-[11px] font-bold text-dk dark:text-white truncate">{ex.name}</p>
                          </div>
                          <span className="text-[10px] font-black text-gd shrink-0">{ex.reps}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Resume Session Card */}
            {pendingSession && !activeSession && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(glassCardClass, "p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5 relative overflow-hidden")}
              >
                <div className="absolute inset-0 bg-linear-to-r from-gd/5 to-transparent pointer-events-none" />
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
                      try { sessionStorage.removeItem(workoutStorageKey); } catch { /* Storage unavailable. */ }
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
                      setTreinosTab('ativo');
                      updateWorkoutTimer({ time: pendingSession.duration || 0, running: false });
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


      {/* Exercise Detail Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {selectedExercise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/70 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className={cn(
                glassCardClass,
                "flex max-h-[92vh] w-[min(96vw,980px)] flex-col overflow-hidden shadow-2xl"
              )}
            >
              <div className="relative h-[46vh] min-h-[280px] w-full shrink-0 bg-black/5 dark:bg-white/5 sm:h-[54vh] sm:min-h-[340px]">
                <ResolvedExerciseImage
                  exerciseId={selectedExercise.exerciseId || selectedExercise.id}
                  exerciseName={selectedExercise.name}
                  overrideSrc={selectedExercise.image}
                  alt={selectedExercise.name}
                  className="h-full w-full object-contain"
                  fallbackClassName="bg-cd text-sm p-4 text-center"
                  iconSize={48}
                  emptyLabel="Sem imagem"
                  loadingLabel="Carregando imagem"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                <button
                  onClick={() => { playSound('UI'); setSelectedExercise(null); }}
                  aria-label="Fechar detalhe do exercício"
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
                    <TranslatedName id={selectedExercise.exerciseId || selectedExercise.id} originalName={selectedExercise.name} />
                  </h3>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-[2px] text-gd">Instruções de Execução</h4>
                  <TranslatedInstructions id={selectedExercise.exerciseId || selectedExercise.id} fallback={selectedExercise.desc} />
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
                           ? "bg-gp dark:bg-white/10 text-grl dark:text-white/50"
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
        </AnimatePresence>,
        document.body
      )}

      {/* Custom Workout Builder Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showCustomModal && (
            <motion.div
              key="custom-builder-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[3100] min-h-[100dvh] bg-black/75 backdrop-blur-md md:flex md:items-center md:justify-center"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowCustomModal(false);
              }}
            >
              <motion.div
                key="custom-builder-content"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 18 }}
                className="relative mx-auto flex h-[100dvh] w-full max-w-[430px] flex-col overflow-hidden bg-sb text-dk shadow-2xl shadow-black/30 dark:bg-[#080b12] dark:text-white md:h-[90dvh] md:max-w-[900px] md:rounded-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/6 bg-white/85 px-4 py-2.5 backdrop-blur-xl dark:border-white/8 dark:bg-white/[0.04] pt-[max(0.75rem,env(safe-area-inset-top))]">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gd/10 text-gd">
                      <Plus size={18} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gd">Nova série</p>
                      <h3 className="truncate text-base font-black text-dk dark:text-white">Montar série</h3>
                    </div>
                  </div>
                  <button
                    onClick={() => { playSound('UI'); setShowCustomModal(false); }}
                    aria-label="Fechar"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-black/5 text-gr transition-colors hover:bg-black/8 dark:bg-white/8 dark:hover:bg-white/12"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)_auto] overflow-hidden md:grid-cols-[minmax(0,1fr)_360px] md:grid-rows-1">
                  <section className="min-h-0 overflow-y-auto px-3 py-3 md:border-r md:border-black/6 md:dark:border-white/8">
                    <div className="mx-auto flex max-w-md flex-col gap-3">
                      <div className="grid gap-3 rounded-[20px] border border-black/6 bg-white/72 p-3 shadow-sm dark:border-white/8 dark:bg-white/[0.04] md:hidden">
                        <div className="grid gap-2.5">
                          <div>
                            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Nome da série</label>
                            <input
                              type="text"
                              value={customTitle}
                              onChange={(e) => setCustomTitle(e.target.value)}
                              placeholder="Ex: Treino de feriado"
                              className="w-full rounded-xl border border-cd bg-white px-3 py-2.5 text-sm font-bold text-dk outline-none transition-colors focus:border-gd dark:border-white/10 dark:bg-black/20 dark:text-white"
                            />
                          </div>

                          <div>
                            <label className="mb-1.5 block text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Dias</label>
                            <div className="grid grid-cols-7 gap-1">
                              {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((label, idx) => {
                                const isSelected = customDays.includes(idx);
                                return (
                                  <button
                                    key={idx}
                                    type="button"
                                    onClick={() => {
                                      playSound('UI');
                                      setCustomDays(prev => isSelected ? prev.filter(d => d !== idx) : [...prev, idx].sort());
                                    }}
                                    className={cn(
                                      'h-9 rounded-lg border text-[9px] font-black transition-colors',
                                      isSelected
                                        ? 'border-gd bg-gd text-white'
                                        : 'border-black/8 bg-black/3 text-gr hover:border-gd/25 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/45',
                                    )}
                                  >
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={handleAddCustomWorkout}
                          className="hidden h-12 items-center justify-center gap-2 rounded-xl bg-gd px-5 text-sm font-black text-white shadow-lg shadow-gd/20 transition-all hover:bg-gm disabled:cursor-not-allowed disabled:opacity-55"
                          disabled={!customTitle.trim() || customExercises.length === 0}
                        >
                          <CheckCircle2 size={18} />
                          Criar série
                        </button>
                      </div>

                      {customWorkoutError && (
                        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-500">
                          <X size={14} className="shrink-0" />
                          {customWorkoutError}
                        </div>
                      )}

                      <div className="rounded-[20px] border border-black/6 bg-white/72 p-3 shadow-sm dark:border-white/8 dark:bg-white/[0.04]">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-black uppercase tracking-[0.16em] text-dk dark:text-white">Escolha exercícios</p>
                            <p className="mt-1 text-xs font-medium text-gr dark:text-white/55">
                              Biblioteca local com passo a passo.
                            </p>
                          </div>
                          <div className="shrink-0 rounded-full border border-gd/18 bg-gd/[0.08] px-3 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-gd">
                            {exerciseCatalogStatusLabel}
                          </div>
                        </div>

                        {exerciseCatalogStats && (
                          <div className="mt-4 hidden grid-cols-3 gap-2">
                            {[
                              { label: 'Total', value: exerciseCatalogStats?.total ?? 0 },
                              { label: 'Casa', value: exerciseCatalogStats?.casa ?? 0 },
                              { label: 'Academia', value: exerciseCatalogStats?.academia ?? 0 },
                            ].map((stat) => (
                              <div key={stat.label} className="rounded-[16px] border border-black/6 bg-black/[0.025] px-3 py-2 dark:border-white/8 dark:bg-white/[0.03]">
                                <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gr dark:text-white/45">{stat.label}</p>
                                <p className="mt-0.5 text-lg font-black text-dk dark:text-white">{stat.value}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="mt-3 space-y-2.5">
                          <div className="relative">
                            {isExerciseCatalogBootstrapping && hasExerciseCatalogSearch ? (
                              <motion.div
                                className="pointer-events-none absolute left-3 top-1/2 h-[17px] w-[17px] -translate-y-1/2 rounded-full border-2 border-gd/30 border-t-gd"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
                              />
                            ) : (
                              <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gr" />
                            )}
                            <input
                              type="text"
                              value={exerciseCatalogSearch}
                              onChange={(e) => setExerciseCatalogSearch(e.target.value)}
                              placeholder="Buscar nome, músculo ou equipamento"
                              className="w-full rounded-xl border border-cd bg-white py-2.5 pl-10 pr-3 text-sm font-semibold text-dk outline-none transition-colors focus:border-gd dark:border-white/10 dark:bg-black/20 dark:text-white"
                            />
                          </div>

                          <div className="space-y-2">
                            {[CATALOG_ENVIRONMENT_FILTERS, CATALOG_BODY_FILTERS, CATALOG_EQUIPMENT_FILTERS].map((filters, groupIndex) => (
                              <div key={`filter-row-${groupIndex}`} className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                                {filters.map((filter) => {
                                  const selected = groupIndex === 0
                                    ? exerciseCatalogEnvironmentFilter === filter.key
                                    : groupIndex === 1
                                      ? exerciseCatalogBodyFilter === filter.key
                                      : exerciseCatalogEquipmentFilter === filter.key;
                                  return (
                                    <button
                                      key={filter.key}
                                      type="button"
                                      onClick={() => {
                                        if (groupIndex === 0) setExerciseCatalogEnvironmentFilter(filter.key as typeof exerciseCatalogEnvironmentFilter);
                                        if (groupIndex === 1) setExerciseCatalogBodyFilter(filter.key as typeof exerciseCatalogBodyFilter);
                                        if (groupIndex === 2) setExerciseCatalogEquipmentFilter(filter.key as typeof exerciseCatalogEquipmentFilter);
                                      }}
                                      className={cn(
                                        'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-black transition-colors',
                                        selected
                                          ? 'border-gd/30 bg-gd/10 text-gd'
                                          : 'border-black/8 bg-white/70 text-gr hover:border-gd/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55',
                                      )}
                                    >
                                      {filter.label}
                                    </button>
                                  );
                                })}
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="mt-3">
                          <div className="mb-3 flex items-center justify-between gap-3">
                            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">
                              {isExerciseCatalogBootstrapping
                                ? (hasExerciseCatalogSearch ? `Buscando…` : 'Preparando biblioteca')
                                : `Exibindo ${visibleExerciseCatalog.length} de ${filteredExerciseCatalog.length}`}
                            </p>
                          </div>

                          {isExerciseCatalogBootstrapping ? (
                            hasExerciseCatalogSearch ? (
                              <div className="flex flex-col items-center gap-3 rounded-[20px] border border-gd/12 bg-gd/[0.04] px-4 py-10 text-center">
                                <motion.div
                                  className="h-8 w-8 rounded-full border-2 border-gd/20 border-t-gd"
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 0.85, repeat: Infinity, ease: 'linear' }}
                                />
                                <p className="text-sm font-black text-dk dark:text-white">Carregando biblioteca…</p>
                                <p className="max-w-[220px] text-[11px] font-medium leading-relaxed text-gr dark:text-white/45">
                                  Os resultados de “<strong className="text-gd">{exerciseCatalogSearch}</strong>” aparecerão assim que a biblioteca terminar de carregar.
                                </p>
                              </div>
                            ) : (
                              <CatalogLocalLoadingState />
                            )
                          ) : filteredExerciseCatalog.length > 0 ? (
                            <div
                              ref={catalogListRef}
                              onScroll={handleExerciseCatalogVerticalScroll}
                              className="max-h-[58dvh] space-y-3 overflow-y-auto pr-1 pb-3"
                            >
                              {visibleExerciseCatalog.map(({ exercise, presentation }) => (
                                <div
                                  key={exercise.id}
                                  className="w-full"
                                >
                                  <ExerciseCatalogItem
                                    exercise={exercise}
                                    presentation={presentation}
                                    isSelected={selectedExerciseIds.has(exercise.id)}
                                    onSelect={() => handleSelectExerciseFromCatalog({ exercise, presentation })}
                                  />
                                </div>
                              ))}
                              {visibleExerciseCatalog.length < filteredExerciseCatalog.length && (
                                <div className="flex h-9 items-center justify-center">
                                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gd/55" />
                                </div>
                              )}
                            </div>
                          ) : !exerciseCatalogError ? (
                            <div className="rounded-[20px] border border-dashed border-black/10 px-4 py-8 text-center text-sm font-semibold text-gr dark:border-white/10 dark:text-white/55">
                              Nenhum exercício encontrado para essa busca.
                            </div>
                          ) : null}
                        </div>

                        {exerciseCatalogError && (
                          <div className="mt-4 rounded-[20px] border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm font-semibold text-red-500">
                            {exerciseCatalogError}
                          </div>
                        )}
                      </div>
                    </div>
                  </section>

                  <aside className={cn(
                    'min-h-0 flex-col border-t border-black/6 bg-white/90 backdrop-blur-xl dark:border-white/8 dark:bg-[#080b12]/95 max-h-[34dvh] md:max-h-none md:border-t-0',
                    customExercises.length === 0 ? 'hidden md:flex' : 'flex',
                  )}>
                    <div className="hidden md:block shrink-0 border-b border-black/6 px-4 py-4 dark:border-white/8">
                      <p className="mb-3 text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Detalhes da série</p>
                      <div className="grid gap-2.5">
                        <input
                          type="text"
                          value={customTitle}
                          onChange={(e) => setCustomTitle(e.target.value)}
                          placeholder="Ex: Treino de feriado"
                          className="w-full rounded-xl border border-cd bg-white px-3 py-2.5 text-sm font-bold text-dk outline-none transition-colors focus:border-gd dark:border-white/10 dark:bg-black/20 dark:text-white"
                        />
                        <div className="grid grid-cols-7 gap-1">
                          {(['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'] as const).map((label, idx) => {
                            const isSelected = customDays.includes(idx);
                            return (
                              <button
                                key={`desktop-day-${idx}`}
                                type="button"
                                onClick={() => { playSound('UI'); setCustomDays(prev => isSelected ? prev.filter(d => d !== idx) : [...prev, idx].sort()); }}
                                className={cn(
                                  'h-9 rounded-lg border text-[9px] font-black transition-colors',
                                  isSelected ? 'border-gd bg-gd text-white' : 'border-black/8 bg-black/3 text-gr hover:border-gd/25 dark:border-white/10 dark:bg-white/[0.03] dark:text-white/45',
                                )}
                              >
                                {label}
                              </button>
                            );
                          })}
                        </div>
                        {customWorkoutError && (
                          <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-500">
                            <X size={13} className="shrink-0" />
                            {customWorkoutError}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="shrink-0 border-b border-black/6 px-4 py-3 dark:border-white/8">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gd">Série montada</p>
                          <h4 className="text-base font-black text-dk dark:text-white">{customExercises.length} exercício{customExercises.length === 1 ? '' : 's'}</h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCustomExercises([]);
                            setActiveCustomExerciseIndex(0);
                            playSound('UI');
                          }}
                          className="rounded-full px-3 py-1.5 text-[11px] font-black text-red-500 transition-colors hover:bg-red-500/10 disabled:pointer-events-none disabled:opacity-40"
                          disabled={customExercises.length === 0}
                        >
                          Limpar
                        </button>
                      </div>
                    </div>

                    <div className={cn('min-h-0 flex-1 overflow-y-auto px-4', customExercises.length === 0 ? 'hidden md:flex md:flex-col md:items-center md:justify-center md:py-10' : 'py-4')}>
                      {customExercises.length === 0 ? (
                        <div className="hidden md:flex flex-col items-center gap-3 text-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-dashed border-gd/25 bg-gd/5 text-gd">
                            <PlusCircle size={22} />
                          </div>
                          <p className="text-sm font-black text-dk dark:text-white">Nenhum exercício</p>
                          <p className="max-w-[200px] text-xs font-medium leading-relaxed text-gr dark:text-white/45">Selecione exercícios no painel ao lado para montar sua série.</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {customExercises.map((ex, idx) => (
                            <div
                              key={`${ex.exerciseDbId || ex.name}-${idx}`}
                              onClick={() => setActiveCustomExerciseIndex(idx)}
                              className={cn(
                                'rounded-[20px] border p-3 transition-all',
                                idx === activeCustomExerciseIndex
                                  ? 'border-gd/35 bg-gd/[0.08] shadow-[0_14px_28px_rgba(37,99,235,0.10)]'
                                  : 'border-black/6 bg-white/70 dark:border-white/10 dark:bg-white/[0.035]',
                              )}
                            >
                              <div className="flex items-start gap-3">
                                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[16px] border border-black/6 bg-white/70 dark:border-white/10 dark:bg-black/20">
                                  <ResolvedExerciseImage
                                    exerciseName={ex.name}
                                    exerciseId={ex.exerciseDbId}
                                    overrideSrc={ex.image}
                                    alt={ex.name || `Exercício ${idx + 1}`}
                                    className="h-full w-full object-cover"
                                    fallbackClassName="text-gr/30"
                                    iconSize={16}
                                  />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">#{idx + 1}</p>
                                      <p className="mt-0.5 line-clamp-2 text-sm font-black text-dk dark:text-white">{ex.name}</p>
                                      <p className="mt-1 text-[11px] font-semibold text-gr dark:text-white/50">
                                        {ex.targetLabel || 'Foco'} - {ex.equipmentLabel || 'Equipamento'}
                                      </p>
                                    </div>
                                    <button
                                      type="button"
                                        aria-label={`Remover exercício ${idx + 1}`}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        removeCustomExerciseDraft(idx);
                                      }}
                                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-500/10 text-red-500 transition-colors hover:bg-red-500 hover:text-white"
                                    >
                                      <X size={13} />
                                    </button>
                                  </div>

                                  <div className="mt-3 grid grid-cols-[minmax(0,1fr)_92px] gap-2">
                                    <input
                                      type="text"
                                      aria-label={`Repetições do exercício ${idx + 1}`}
                                      placeholder="3x12"
                                      value={ex.reps}
                                      onChange={(e) => updateCustomExerciseDraft(idx, { reps: e.target.value })}
                                      className="rounded-lg border border-cd bg-sb px-3 py-2 text-xs font-bold outline-none focus:border-gd dark:border-white/10 dark:bg-black/20"
                                    />
                                    <div className="relative">
                                      <input
                                        type="number"
                                        aria-label={`Descanso do exercício ${idx + 1}`}
                                        min="0"
                                        max="600"
                                        value={ex.restTime ?? 60}
                                        onChange={(e) => updateCustomExerciseDraft(idx, { restTime: Number(e.target.value) })}
                                        className="w-full rounded-lg border border-cd bg-sb px-3 py-2 pr-6 text-xs font-bold outline-none focus:border-gd dark:border-white/10 dark:bg-black/20"
                                      />
                                      <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-gr">s</span>
                                    </div>
                                  </div>

                                  <textarea
                                    aria-label={`Descrição do exercício ${idx + 1}`}
                                    value={ex.desc}
                                    onChange={(e) => updateCustomExerciseDraft(idx, { desc: e.target.value })}
                                    rows={2}
                                    className="mt-2 w-full resize-none rounded-lg border border-cd bg-white px-3 py-2 text-xs font-medium text-dk outline-none focus:border-gd dark:border-white/10 dark:bg-black/20 dark:text-white"
                                  />

                                  <div className="mt-2 flex items-center justify-between gap-2">
                                    <div className="flex gap-1">
                                      <button
                                        type="button"
                                        aria-label={`Mover exercício ${idx + 1} para cima`}
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          moveCustomExerciseDraft(idx, -1);
                                        }}
                                        disabled={idx === 0}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/8 bg-white text-gr transition-colors hover:text-gd disabled:pointer-events-none disabled:opacity-35 dark:border-white/10 dark:bg-white/[0.04]"
                                      >
                                        <ArrowUp size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        aria-label={`Mover exercício ${idx + 1} para baixo`}
                                        onClick={(event) => {
                                          event.stopPropagation();
                                          moveCustomExerciseDraft(idx, 1);
                                        }}
                                        disabled={idx === customExercises.length - 1}
                                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-black/8 bg-white text-gr transition-colors hover:text-gd disabled:pointer-events-none disabled:opacity-35 dark:border-white/10 dark:bg-white/[0.04]"
                                      >
                                        <ArrowDown size={14} />
                                      </button>
                                    </div>
                                    <span className="rounded-full border border-gd/18 bg-gd/[0.08] px-2 py-1 text-[10px] font-black text-gd">
                                      {(ex.instructions?.length || 0)} passos
                                    </span>
                                  </div>

                                  {idx === activeCustomExerciseIndex && ex.instructions?.length ? (
                                    <ol className="mt-3 space-y-2 border-t border-black/6 pt-3 dark:border-white/8">
                                      {ex.instructions.slice(0, 4).map((step, stepIndex) => (
                                        <li key={`${ex.exerciseDbId || ex.name}-selected-step-${stepIndex}`} className="flex gap-2 text-[11px] font-medium leading-relaxed text-gr dark:text-white/55">
                                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gd/10 text-[10px] font-black text-gd">{stepIndex + 1}</span>
                                          <span>{step}</span>
                                        </li>
                                      ))}
                                    </ol>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="shrink-0 border-t border-black/6 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] dark:border-white/8">
                      <button
                        onClick={handleAddCustomWorkout}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gd py-3.5 text-sm font-black text-white shadow-lg shadow-gd/20 transition-all hover:bg-gm disabled:cursor-not-allowed disabled:opacity-55"
                        disabled={!customTitle.trim() || customExercises.length === 0}
                      >
                        <CheckCircle2 size={18} />
                        Criar série
                      </button>
                    </div>
                  </aside>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}

      {/* Legacy Custom Workout Modal */}
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {false && showCustomModal && (
            <motion.div
              key="custom-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[2999] bg-black/80 backdrop-blur-sm"
              onClick={(e) => {
                if (e.target === e.currentTarget) setShowCustomModal(false);
              }}
            >
              <motion.div
                key="custom-modal-content"
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className={cn(
                  glassCardClass,
                  "relative z-[3000] h-full w-full max-h-none max-w-none overflow-y-auto rounded-none border-0 p-5 shadow-none sm:p-6 md:p-7 pt-[max(1.1rem,env(safe-area-inset-top))] pb-[max(1.1rem,env(safe-area-inset-bottom))]"
                )}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-black text-dk dark:text-white flex items-center gap-2">
                    <Plus className="text-gd" size={24} />
                    Nova Série Personalizada
                  </h3>
                  <button
                    onClick={() => { playSound('UI'); setShowCustomModal(false); }}
                    aria-label="Fechar"
                    className="p-2 text-gr hover:bg-cr dark:hover:bg-white/10 rounded-full transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-bold uppercase tracking-wider text-dk dark:text-white">Título da Série</label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Ex: Treino de Feriado"
                      className="w-full rounded-xl border border-cd bg-cr p-3 text-sm font-bold text-dk transition-colors focus:border-gd focus:outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                    />
                  </div>

                  {/* Days of week selector */}
                  <div>
                    <label className="mb-2 block text-sm font-bold uppercase tracking-wider text-dk dark:text-white">Dias da Semana <span className="text-[10px] text-gr font-medium normal-case tracking-normal">(opcional)</span></label>
                    <div className="grid grid-cols-7 gap-1.5">
                      {['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map((label, idx) => {
                        const isSelected = customDays.includes(idx);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              playSound('UI');
                              setCustomDays(prev =>
                                isSelected ? prev.filter(d => d !== idx) : [...prev, idx].sort()
                              );
                            }}
                            className={cn(
                              'flex flex-col items-center gap-0.5 py-2.5 rounded-xl border text-[10px] font-black transition-all',
                              isSelected
                                ? 'bg-gd border-gd text-white shadow-md shadow-gd/20'
                                : 'bg-black/3 dark:bg-white/3 border-black/8 dark:border-white/10 text-gr dark:text-white/40 hover:border-gd/30'
                            )}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                    {customDays.length > 0 && (
                      <p className="mt-1.5 text-[10px] text-gd font-bold">
                        {customDays.length} dia{customDays.length > 1 ? 's' : ''} selecionado{customDays.length > 1 ? 's' : ''}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-[24px] border border-black/6 bg-black/[0.03] p-4 dark:border-white/8 dark:bg-white/[0.03]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-black uppercase tracking-[0.18em] text-dk dark:text-white">Biblioteca de Exercícios</p>
                          <p className="mt-1 text-xs font-medium text-gr dark:text-white/55">
                            Use exercícios de casa e academia e toque em um item para preencher o exercício {activeCustomExerciseIndex + 1}.
                          </p>
                        </div>
                        <div className="rounded-full border border-gd/18 bg-gd/[0.08] px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gd">
                          {exerciseCatalogSearch.trim() || hasExerciseCatalogFilters
                            ? `${filteredExerciseCatalog.length} resultado${filteredExerciseCatalog.length === 1 ? '' : 's'}`
                            : `${exerciseCatalogLoadedCount} exercício${exerciseCatalogLoadedCount === 1 ? '' : 's'}`}
                        </div>
                      </div>

                      {exerciseCatalogStats && (
                        <div className="mt-4 grid grid-cols-3 gap-2">
                          {[
                            { label: 'Total', value: exerciseCatalogStats?.total ?? 0 },
                            { label: 'Casa', value: exerciseCatalogStats?.casa ?? 0 },
                            { label: 'Academia', value: exerciseCatalogStats?.academia ?? 0 },
                          ].map((stat) => (
                            <div
                              key={stat.label}
                              className="rounded-[16px] border border-black/6 bg-white/65 px-3 py-2 dark:border-white/8 dark:bg-white/[0.04]"
                            >
                              <p className="text-[10px] font-black uppercase tracking-[0.14em] text-gr dark:text-white/45">{stat.label}</p>
                              <p className="mt-0.5 text-lg font-black text-dk dark:text-white">{stat.value}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="mt-4">
                        <input
                          type="text"
                          value={exerciseCatalogSearch}
                          onChange={(e) => setExerciseCatalogSearch(e.target.value)}
                          placeholder="Buscar por nome, região do corpo, músculo ou equipamento"
                          className="w-full rounded-xl border border-cd bg-white p-3 text-sm font-semibold text-dk focus:border-gd focus:outline-none dark:border-white/10 dark:bg-black/20 dark:text-white"
                        />
                      </div>

                      <div className="mt-3 space-y-3">
                        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                          {CATALOG_BODY_FILTERS.map((filter) => {
                            const selected = exerciseCatalogBodyFilter === filter.key;
                            return (
                              <button
                                key={filter.key}
                                type="button"
                                onClick={() => setExerciseCatalogBodyFilter(filter.key)}
                                className={cn(
                                  'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-black transition-colors',
                                  selected
                                    ? 'border-gd/30 bg-gd/10 text-gd'
                                    : 'border-black/8 bg-white/70 text-gr hover:border-gd/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55',
                                )}
                              >
                                {filter.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                          {CATALOG_EQUIPMENT_FILTERS.map((filter) => {
                            const selected = exerciseCatalogEquipmentFilter === filter.key;
                            return (
                              <button
                                key={filter.key}
                                type="button"
                                onClick={() => setExerciseCatalogEquipmentFilter(filter.key)}
                                className={cn(
                                  'shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors',
                                  selected
                                    ? 'border-gd/30 bg-gd/10 text-gd'
                                    : 'border-black/8 bg-white/70 text-gr hover:border-gd/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55',
                                )}
                              >
                                {filter.label}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {selectedCatalogEntry && (
                        <div className="mt-4 rounded-[20px] border border-gd/18 bg-gd/[0.06] px-4 py-3">
                          <div className="flex items-start gap-3">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gd/10 text-gd">
                              <ListChecks size={17} />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-black uppercase tracking-[0.16em] text-gd">Passo a passo selecionado</p>
                              <p className="mt-1 text-sm font-black text-dk dark:text-white">{selectedCatalogEntry?.presentation.displayName}</p>
                              <p className="mt-1 text-[11px] font-medium text-gr dark:text-white/50">
                                Fonte: {selectedCatalogEntry?.presentation.sourceName} • {selectedCatalogEntry?.presentation.sourceInstructionCount} instruções originais • imagem FreeDB
                              </p>
                              <ol className="mt-3 space-y-2">
                                {selectedCatalogEntry?.presentation.instructions.map((step, index) => (
                                  <li key={`${selectedCatalogEntry?.exercise.id}-step-${index}`} className="flex gap-2 text-xs font-medium text-gr dark:text-white/60">
                                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-black text-gd dark:bg-white/10">
                                      {index + 1}
                                    </span>
                                    <span>{step}</span>
                                  </li>
                                ))}
                              </ol>
                            </div>
                          </div>
                        </div>
                      )}

                      <div
                        ref={catalogListRef}
                        className="mt-4 max-h-[56vh] overflow-y-auto pr-1"
                      >
                        {hasExerciseCatalogSearch && isExerciseCatalogLoading && !filteredExerciseCatalog.length && (
                          <ExerciseCatalogLoadingState loadedCount={exerciseCatalogLoadedCount} />
                        )}

                        {filteredExerciseCatalog.length > 0 && (
                          <div style={{ height: `${catalogVirtualizer.getTotalSize()}px`, position: 'relative' }}>
                            {catalogVirtualizer.getVirtualItems().map((virtualItem) => {
                              const { exercise, presentation } = filteredExerciseCatalog[virtualItem.index];
                              return (
                                <div
                                  key={virtualItem.key}
                                  style={{
                                    position: 'absolute',
                                    top: 0,
                                    left: 0,
                                    width: '100%',
                                    transform: `translateY(${virtualItem.start}px)`,
                                    paddingBottom: '8px',
                                  }}
                                >
                                  <ExerciseCatalogItem
                                    exercise={exercise}
                                    presentation={presentation}
                                    isSelected={customExercises[activeCustomExerciseIndex]?.exerciseDbId === exercise.id}
                                    onSelect={() => handleSelectExerciseFromCatalog({ exercise, presentation })}
                                  />
                                </div>
                              );
                            })}
                          </div>
                        )}

                        {!isExerciseCatalogLoading && !exerciseCatalogError && !filteredExerciseCatalog.length && (
                          <div className="rounded-[20px] border border-dashed border-black/10 px-4 py-8 text-center text-sm font-semibold text-gr dark:border-white/10 dark:text-white/55">
                            Nenhum exercício encontrado para essa busca.
                          </div>
                        )}
                      </div>

                      {hasExerciseCatalogSearch && isExerciseCatalogLoading && filteredExerciseCatalog.length > 0 && (
                        <ExerciseCatalogLoadingState loadedCount={exerciseCatalogLoadedCount} compact />
                      )}

                      {exerciseCatalogError && (
                        <div className="mt-4 rounded-[20px] border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm font-semibold text-red-500">
                          {exerciseCatalogError}
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <label className="block text-sm font-bold uppercase tracking-wider text-dk dark:text-white">Exercícios da Série</label>
                        <span className="rounded-full border border-gd/20 bg-gd/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-gd">
                          {customExercises.length} selecionado{customExercises.length > 1 ? 's' : ''}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {customExercises.map((ex, idx) => (
                          <div
                            key={`catalog-builder-${idx}`}
                            onClick={() => setActiveCustomExerciseIndex(idx)}
                            className={cn(
                              'rounded-[20px] border p-3 transition-all',
                              idx === activeCustomExerciseIndex
                                ? 'border-gd/35 bg-gd/[0.09] shadow-[0_14px_28px_rgba(37,99,235,0.10)]'
                                : 'border-black/6 bg-white/60 dark:border-white/10 dark:bg-white/[0.03]',
                            )}
                          >
                            <div className="flex items-start gap-3">
                              <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border border-black/6 bg-white/70 dark:border-white/10 dark:bg-black/20">
                                <ResolvedExerciseImage
                                  exerciseName={ex.name}
                                  exerciseId={ex.exerciseDbId}
                                  overrideSrc={ex.image}
                                  alt={ex.name || `Exercício ${idx + 1}`}
                                  className="h-full w-full object-cover"
                                  fallbackClassName="text-gr/30"
                                  iconSize={16}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0 flex-1">
                                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/45">Exercício {idx + 1}</p>
                                    <p className="mt-1 truncate text-sm font-black text-dk dark:text-white">
                                      {ex.name || 'Toque em um item da biblioteca'}
                                    </p>
                                  </div>
                                  {customExercises.length > 1 && (
                                    <button
                                      type="button"
                                      aria-label={`Remover exercício ${idx + 1}`}
                                      onClick={(event) => {
                                        event.stopPropagation();
                                        playSound('UI');
                                        setCustomExercises(customExercises.filter((_, i) => i !== idx));
                                      }}
                                      className="shrink-0 rounded-full bg-red-500 p-2 text-white shadow-md"
                                    >
                                      <X size={12} />
                                    </button>
                                  )}
                                </div>

                                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[140px_100px_minmax(0,1fr)]">
                                  <input
                                    type="text"
                                    placeholder="Repetições (ex: 3×12)"
                                    value={ex.reps}
                                    onChange={(e) => {
                                      const newExs = [...customExercises];
                                      newExs[idx] = { ...newExs[idx], reps: e.target.value };
                                      setCustomExercises(newExs);
                                    }}
                                    className="rounded-lg border border-cd bg-sb px-3 py-2 text-xs font-bold dark:border-white/10 dark:bg-black/20"
                                  />
                                  <div className="relative">
                                    <input
                                      type="number"
                                      placeholder="60"
                                      min="0"
                                      max="600"
                                      value={ex.restTime ?? 60}
                                      onChange={(e) => {
                                        const newExs = [...customExercises];
                                        newExs[idx] = { ...newExs[idx], restTime: Number(e.target.value) };
                                        setCustomExercises(newExs);
                                      }}
                                      className="w-full rounded-lg border border-cd bg-sb px-3 py-2 text-xs font-bold dark:border-white/10 dark:bg-black/20"
                                    />
                                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] text-gr font-bold pointer-events-none">s</span>
                                  </div>
                                  <input
                                    type="text"
                                    placeholder="Descrição curta ou dica"
                                    value={ex.desc}
                                    onChange={(e) => {
                                      const newExs = [...customExercises];
                                      newExs[idx] = { ...newExs[idx], desc: e.target.value };
                                      setCustomExercises(newExs);
                                    }}
                                    className="rounded-lg border border-cd bg-white px-3 py-2 text-xs dark:border-white/10 dark:bg-black/20"
                                  />
                                </div>
                                <p className="mt-1 text-[9px] text-gr dark:text-white/35">Repetições &middot; Descanso (s) &middot; Descrição</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => {
                          playSound('UI');
                          setCustomExercises([...customExercises, createEmptyCustomExercise()]);
                          setActiveCustomExerciseIndex(customExercises.length);
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gd/30 py-3 text-xs font-bold text-gd transition-all hover:bg-gd/5"
                      >
                        <Plus size={14} /> Adicionar Exercício
                      </button>
                    </div>
                  </div>

                  {customWorkoutError && (
                    <div className="flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm font-bold text-red-500">
                      <X size={14} className="shrink-0" />
                      {customWorkoutError}
                    </div>
                  )}

                  <button
                    onClick={handleAddCustomWorkout}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gd py-4 font-black text-white shadow-lg transition-all hover:bg-gm"
                  >
                    <CheckCircle2 size={20} />
                    Criar Série
                  </button>
                </div>

                <div className="hidden space-y-6">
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
                              className="bg-sb dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs font-bold w-full"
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
                            className="bg-sb dark:bg-black/20 border border-cd dark:border-white/10 rounded-lg p-2 text-xs font-bold"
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
                            <ResolvedExerciseImage
                              exerciseName={ex.name}
                              overrideSrc={ex.image}
                              alt="Preview"
                              className="h-full w-full object-cover"
                              fallbackClassName="text-gr/30"
                              iconSize={16}
                            />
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
        </AnimatePresence>,
        document.body
      )}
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
              className={cn(glassCardClass, "p-8 w-full max-w-sm shadow-2xl text-center relative overflow-hidden")}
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
                  setActiveSubTab('treinos-historico');
                  setActiveTab('calendario');
                }}
                className="w-full py-3.5 bg-sky-500 hover:bg-sky-600 text-white rounded-xl font-black text-sm shadow-lg shadow-sky-500/20 transition-all"
              >
                Ver na Agenda
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {showCancelModal && (
              <motion.div
                key="cancel-modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[2999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setShowCancelModal(false);
                }}
              >
                <motion.div
                  key="cancel-modal-content"
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  exit={{ scale: 0.9, opacity: 0, y: 20 }}
                  className={cn(glassCardClass, "p-8 w-full max-sm:max-w-xs max-w-sm shadow-2xl text-center relative z-[3000] overflow-hidden")}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="w-20 h-20 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                    <X className="text-red-500" size={40} />
                  </div>
                  <h3 className="text-2xl font-black text-dk dark:text-white mb-2">Cancelar Treino?</h3>
                  <p className="text-gr dark:text-gray-400 text-sm mb-8 leading-relaxed">
                    Tem certeza que deseja cancelar o treino atual? Todos os dados registrados nesta sessão serão perdidos.
                  </p>
                  <div className="space-y-3">
                    <button
                      onClick={() => {
                        playSound('UI');
                        setActiveSession(null);
                        setTreinosTab('biblioteca');
                        try { sessionStorage.removeItem(workoutStorageKey); } catch { /* Storage unavailable. */ }
                        setPendingSession(null);
                        updateWorkoutTimer({ running: false });
                        setShowCancelModal(false);
                      }}
                      className="w-full py-4 bg-red-500 hover:bg-red-600 text-white rounded-2xl font-black text-sm shadow-lg shadow-red-500/20 transition-all active:scale-95"
                    >
                      Sim, Cancelar Treino
                    </button>
                    <button
                      onClick={() => {
                        playSound('UI');
                        setShowCancelModal(false);
                      }}
                      className="w-full py-4 bg-cr dark:bg-white/5 text-dk dark:text-white rounded-2xl font-bold text-sm transition-all active:scale-95 hover:bg-gp dark:hover:bg-white/10"
                    >
                      Continuar Treinando
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {pendingWorkoutData && (
            <motion.div
              key="pending-workout-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[2999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              onClick={(e) => { if (e.target === e.currentTarget) setPendingWorkoutData(null); }}
            >
              <motion.div
                key="pending-workout-content"
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className={cn(glassCardClass, "p-8 w-full max-sm:max-w-xs max-w-sm shadow-2xl text-center relative z-[3000] overflow-hidden")}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-20 h-20 bg-amber-100 dark:bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Activity className="text-amber-500" size={40} />
                </div>
                <h3 className="text-2xl font-black text-dk dark:text-white mb-2">Treino em Andamento</h3>
                <p className="text-gr dark:text-gray-400 text-sm mb-2 leading-relaxed">
                  Você já tem um treino ativo: <strong className="text-dk dark:text-white">{activeSession?.workoutTitle}</strong>.
                </p>
                <p className="text-gr dark:text-gray-400 text-sm mb-8 leading-relaxed">
                  Deseja cancelar o treino atual e iniciar <strong className="text-dk dark:text-white">{pendingWorkoutData?.title}</strong>?
                </p>
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      playSound('UI');
                      setActiveSession(null);
                      setPendingSession(null);
                      updateWorkoutTimer({ running: false });
                      setPendingWorkoutData(null);
                      startWorkout(pendingWorkoutData);
                    }}
                    className="w-full py-4 bg-gd hover:opacity-90 text-white rounded-2xl font-black text-sm shadow-lg shadow-gd/20 transition-all active:scale-95"
                  >
                    Sim, Iniciar Novo Treino
                  </button>
                  <button
                    onClick={() => { playSound('UI'); setPendingWorkoutData(null); }}
                    className="w-full py-4 bg-cr dark:bg-white/5 text-dk dark:text-white rounded-2xl font-bold text-sm transition-all active:scale-95 hover:bg-gp dark:hover:bg-white/10"
                  >
                    Continuar Treino Atual
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </motion.div>
  );
});

