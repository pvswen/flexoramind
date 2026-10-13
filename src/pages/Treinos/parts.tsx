/**
 * Tipos, constantes e componentes pequenos da tela de Treinos, separados do componente principal
 * para deixar o arquivo da tela menor e mais fácil de manter.
 */
import { WORKOUTS, GYM_WORKOUTS } from './workoutData';
import { Play, Pause, RotateCcw, Dumbbell, Activity, Heart, CheckCircle2, Circle, Target, Bell, X, Plus, Trash2, Info, ChevronRight, ChevronLeft, Clock, Weight, ListChecks, Flag, Timer, PlusCircle, MinusCircle, MessageSquare, ImageOff, ImageIcon, Minus, Square, Share2, ClipboardList, ArrowRight, Zap, ArrowUp, ArrowDown, Search } from 'lucide-react';
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition, panelTransition, softSpring } from '../../lib/motion';
import { PageHero } from '../../components/PageHero';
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
import { useWorkoutTimer } from '../../context/TimerContext';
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
import { cancelTimerAlert, scheduleTimerAlert } from '../../services/notificationService';
import { useJourneyDay } from '../../hooks/useJourneyDay';
import { useFocusMode } from '../../hooks/useFocusMode';
import { useModalDismiss } from '../../hooks/useModalDismiss';






export type ExerciseRecommendationOverride = {
  name: string;
  desc: string;
};

// ── TRANSLATION COMPONENTS ──────────────────────────────────────────────────
export const TranslatedName = ({ id, originalName }: { id: string, originalName: string }) => {
  const exercise = getExerciseById(id);
  const translated = useExerciseTranslation(id, originalName, exercise?.instructions || []);
  return <>{translated.name}</>;
};

export const TranslatedInstructions = ({ id, fallback }: { id: string, fallback: string }) => {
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
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gd/10 text-[12.5px] font-black text-gd">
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

export const EXERCISE_RECOMMENDATION_OVERRIDES: Record<string, ExerciseRecommendationOverride> = {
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

export const STATIC_EXERCISE_MAP = new Map<string, any>();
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

export const PHASES_INFO: Record<number, { name: string; focus: string; tip: string; color: string }> = {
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

export const LEVEL_WARMUPS: Record<string, string[]> = {
  beginner: ['Respiração profunda (2 min)', 'Soltar as articulações (1 min)', 'Caminhada calma (2 min)'],
  intermediate: ['Polichinelos lentos (2 min)', 'Rotação de punhos e tornozelos (1 min)', 'Agachamento leve (2 min)'],
  advanced: ['Caminhada com joelhos altos (2 min)', 'Alongamento global (1 min)', 'Movimentos livres (2 min)'],
  superior: ['Rotação de ombros (2 min)', 'Alongamento de peitoral (1 min)', 'Ativação de manguito (2 min)'],
  inferior: ['Agachamento sem peso (2 min)', 'Alongamento de quadril (1 min)', 'Elevação de joelhos (2 min)'],
  fullbody: ['Polichinelos (2 min)', 'Alongamento dinâmico (2 min)', 'Rotação de tronco (1 min)'],
  default: ['Respiração suave (1 min)', 'Alongamento leve (2 min)', 'Soltura articular (2 min)']
};

export const COACH_TIPS = {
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

export type SelectedExercise = {
  id: string;
  exerciseId?: string;
  name: string;
  reps: string;
  desc: string;
  icon: React.ReactNode;
  image?: string;
};

export type CustomExerciseDraft = {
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

export type ResolvedExerciseImageProps = {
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

export type ExerciseCatalogItemProps = {
  exercise: ExerciseDbCatalogExercise;
  presentation: ExerciseCatalogPresentation;
  isSelected: boolean;
  onSelect: () => void;
};

export type ExerciseCatalogEntry = {
  exercise: ExerciseDbCatalogExercise;
  presentation: ExerciseCatalogPresentation;
};

export const CUSTOM_WORKOUT_CATALOG_LIMIT = 800;
export const CUSTOM_WORKOUT_CATALOG_BATCH_SIZE = 5;

export const createEmptyCustomExercise = (): CustomExerciseDraft => ({
  name: '',
  reps: '',
  desc: '',
  icon: <Dumbbell size={16} />,
  image: '',
  exerciseDbId: '',
  restTime: 60,
});

export const ExerciseImageLoadingIndicator = React.memo(({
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
    {label ? <span className="relative z-10 text-xs font-black ">{label}</span> : null}
  </div>
));

ExerciseImageLoadingIndicator.displayName = 'ExerciseImageLoadingIndicator';

export const ResolvedExerciseImage = React.memo(({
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

export const CATALOG_BODY_FILTERS = [
  { key: 'all', label: 'Tudo', terms: [] },
  { key: 'peito', label: 'Peito', terms: ['peito', 'peitoral'] },
  { key: 'costas', label: 'Costas', terms: ['costas', 'dorsais', 'trapézio'] },
  { key: 'pernas', label: 'Pernas', terms: ['pernas', 'quadríceps', 'posterior de coxa', 'glúteos', 'panturrilhas'] },
  { key: 'ombros', label: 'Ombros', terms: ['ombros', 'deltoides'] },
  { key: 'bracos', label: 'Braços', terms: ['braços', 'bíceps', 'tríceps', 'antebraços'] },
  { key: 'abdomen', label: 'Abdômen', terms: ['abdômen', 'abdominal', 'lombar'] },
  { key: 'cardio', label: 'Cardio', terms: ['cardio', 'condicionamento', 'cardiorrespiratório'] },
] as const;

export const CATALOG_EQUIPMENT_FILTERS = [
  { key: 'all', label: 'Todos', terms: [] },
  { key: 'peso-corporal', label: 'Peso corporal', terms: ['peso corporal'] },
  { key: 'halter', label: 'Halter', terms: ['halter'] },
  { key: 'barra', label: 'Barra', terms: ['barra', 'barra w', 'barra olímpica'] },
  { key: 'polia', label: 'Polia', terms: ['polia'] },
  { key: 'maquina', label: 'Máquina', terms: ['máquina', 'smith'] },
  { key: 'elastico', label: 'Elástico', terms: ['elástico', 'faixa elástica'] },
] as const;

export const CATALOG_ENVIRONMENT_FILTERS = [
  { key: 'all', label: 'Todos' },
  { key: 'casa', label: 'Casa' },
  { key: 'academia', label: 'Academia' },
] as const;

export const ExerciseCatalogLoadingState = React.memo(({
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
          <p className="text-[12.5px] font-black text-gd">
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

export const CatalogLocalLoadingState = React.memo(() => (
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

export const ExerciseCatalogItem = React.memo(({ exercise, presentation, isSelected, onSelect }: ExerciseCatalogItemProps) => {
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
        <p className="mt-1 text-[12.5px] font-semibold text-gr dark:text-white/45">
          {presentation.targetLabel} • {presentation.equipmentLabel}
        </p>
        <p className="mt-1 line-clamp-2 text-[12.5px] font-medium text-gr dark:text-white/55">
          {presentation.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="rounded-full border border-gd/18 bg-gd/[0.08] px-2 py-0.5 text-xs font-black text-gd">
            {presentation.instructions.length} passos
          </span>
          <span className="rounded-full border border-black/8 bg-white/70 px-2 py-0.5 text-xs font-bold text-gr dark:border-white/10 dark:bg-white/[0.05] dark:text-white/50">
            {presentation.environment === 'academia' ? 'Academia' : 'Casa'}
          </span>
        </div>
        {visibleInstructions.length > 0 && (
          <ol className="mt-3 space-y-1.5 border-t border-black/6 pt-3 dark:border-white/8">
            {visibleInstructions.map((step, index) => (
              <li key={`${exercise.id}-catalog-step-${index}`} className="flex gap-2 text-[12.5px] font-medium leading-relaxed text-gr dark:text-white/55">
                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-gd/10 text-[11px] font-black text-gd">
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
