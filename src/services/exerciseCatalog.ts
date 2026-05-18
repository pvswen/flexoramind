import { EXERCISE_MAPPING } from '../constants';
import type { Exercise } from '../data/exercisesLoader';
import { getExerciseContentPtBr } from '../data/exerciseContentPtBr';
import { translateToEnglish } from '../utils/translations';

// Exercises are lazy-loaded via exercisesLoader.ts to keep them out of the initial bundle.
// Call initExerciseCatalog(exercises) once after loadExercises() resolves.
let _exercises: Exercise[] = [];
let createdExerciseLibraryCache: Record<CreatedExerciseEnvironment, CatalogExercise[]> | null = null;

export type CatalogExercise = Exercise;
export type CreatedExerciseEnvironment = 'casa' | 'academia';

/**
 * Initialize the catalog with the exercises loaded from exercisesLoader.
 * Must be called before using getAllExercises(), searchExercisesByName(), etc.
 */
export function initExerciseCatalog(exercises: Exercise[]): void {
  _exercises = exercises;
  exerciseCatalogPresentationCache.clear();
  createdExerciseLibraryCache = null;
}

export type ExerciseCatalogPresentation = {
  displayName: string;
  sourceName: string;
  bodyPartLabel: string;
  targetLabel: string;
  equipmentLabel: string;
  categoryLabel: string;
  description: string;
  instructions: string[];
  sourceInstructionCount: number;
  aliases: string[];
  image: string;
  environment: CreatedExerciseEnvironment;
  searchIndex: string;
};

export type ExerciseCatalogStats = {
  total: number;
  academia: number;
  casa: number;
};

const exerciseCatalogPresentationCache = new Map<string, ExerciseCatalogPresentation>();

const TITLE_CASE_CONNECTORS = new Set([
  'a', 'as', 'com', 'da', 'das', 'de', 'do', 'dos', 'e', 'em', 'na', 'nas', 'no', 'nos', 'para', 'por',
]);

const BODY_PART_LABELS: Record<string, string> = {
  back: 'Costas',
  cardio: 'Cardio',
  chest: 'Peito',
  'lower arms': 'Antebraços',
  'lower legs': 'Panturrilhas',
  neck: 'Pescoço',
  shoulders: 'Ombros',
  'upper arms': 'Braços',
  'upper legs': 'Pernas',
  waist: 'Abdômen',
};

const TARGET_LABELS: Record<string, string> = {
  abs: 'Abdômen',
  abductors: 'Abdutores',
  adductors: 'Adutores',
  biceps: 'Bíceps',
  brachialis: 'Braquial',
  brachioradialis: 'Braquiorradial',
  calves: 'Panturrilhas',
  cardiovascular_system: 'Cardiorrespiratório',
  delts: 'Ombros',
  forearms: 'Antebraços',
  glutes: 'Glúteos',
  hamstrings: 'Posterior de coxa',
  lats: 'Dorsais',
  levator_scapulae: 'Pescoço',
  pectorals: 'Peitoral',
  quads: 'Quadríceps',
  serratus_anterior: 'Serrátil',
  spine: 'Lombar',
  traps: 'Trapézio',
  triceps: 'Tríceps',
  upper_back: 'Costas superiores',
};

const EQUIPMENT_LABELS: Record<string, string> = {
  assisted: 'Assistido',
  band: 'Elástico',
  barbell: 'Barra',
  bench: 'Banco',
  'body weight': 'Peso corporal',
  bosu_ball: 'Bosu',
  cable: 'Polia',
  dumbbell: 'Halter',
  'ez barbell': 'Barra W',
  kettlebell: 'Kettlebell',
  'leverage machine': 'Máquina guiada',
  'medicine ball': 'Bola medicinal',
  'olympic barbell': 'Barra olímpica',
  resistance_band: 'Faixa elástica',
  roller: 'Rolo',
  rope: 'Corda',
  'skierg machine': 'Ski erg',
  sled_machine: 'Trenó',
  smith_machine: 'Smith',
  'stability ball': 'Bola suíça',
  stationary_bike: 'Bicicleta ergométrica',
  stepmill_machine: 'Escada ergométrica',
  tire: 'Pneu',
  trap_bar: 'Barra hexagonal',
  upper_body_ergometer: 'Ergômetro de braço',
  weighted: 'Com carga',
  wheel_roller: 'Roda abdominal',
};

const CATEGORY_LABELS: Record<string, string> = {
  powerlifting: 'Powerlifting',
  strength: 'Força',
  stretching: 'Alongamento',
  strongman: 'Strongman',
  plyometrics: 'Pliometria',
  cardio: 'Cardio',
  olympic_weightlifting: 'Levantamento olímpico',
  crossfit: 'Cross Training',
};

const CATALOG_SEARCH_STOP_WORDS = new Set([
  'a', 'ao', 'aos', 'as', 'com', 'da', 'das', 'de', 'do', 'dos', 'e', 'em', 'na', 'nas', 'no', 'nos', 'o', 'of', 'os', 'para', 'por', 'the', 'um', 'uma', 'with',
]);

const FRIENDLY_NAME_REPLACEMENTS: Array<readonly [RegExp, string]> = [
  [/\bassisted hanging knee raise with throw down\b/g, 'elevação de joelhos suspensa assistida com descida forte'],
  [/\bassisted hanging knee raise\b/g, 'elevação de joelhos suspensa assistida'],
  [/\balternate lateral pulldown\b/g, 'puxada lateral alternada'],
  [/\balternate heel touchers?\b/g, 'toque alternado nos calcanhares'],
  [/\b45° side bend\b/g, 'flexão lateral do tronco 45°'],
  [/\b3\/4 sit[- ]?up\b/g, 'abdominal 3/4'],
  [/\bknee push[- ]?up\b/g, 'flexão com joelhos apoiados'],
  [/\bclap push[- ]?up\b/g, 'flexão com palmas'],
  [/\bdiamond push[- ]?up\b/g, 'flexão diamante'],
  [/\bdecline push[- ]?up\b/g, 'flexão declinada'],
  [/\bincline push[- ]?up\b/g, 'flexão inclinada'],
  [/\bpush[- ]?up\b/g, 'flexão de braço'],
  [/\bbench dip\b/g, 'mergulho no banco'],
  [/\bchest dip\b/g, 'mergulho para peito'],
  [/\bpull[- ]?up\b/g, 'barra fixa'],
  [/\bchin[- ]?up\b/g, 'barra supinada'],
  [/\blat pulldown\b/g, 'puxada frontal'],
  [/\blateral pulldown\b/g, 'puxada lateral'],
  [/\bpulldown\b/g, 'puxada'],
  [/\bbent over row\b/g, 'remada curvada'],
  [/\bone arm row\b/g, 'remada unilateral'],
  [/\bsingle arm row\b/g, 'remada unilateral'],
  [/\bseated row\b/g, 'remada sentada'],
  [/\brow\b/g, 'remada'],
  [/\bbodyweight squat\b/g, 'agachamento livre'],
  [/\bjump squat\b/g, 'agachamento com salto'],
  [/\bpistol squat\b/g, 'agachamento pistol'],
  [/\bsquat\b/g, 'agachamento'],
  [/\bjumping lunge\b/g, 'afundo com salto'],
  [/\bdumbbell lunge\b/g, 'afundo com halteres'],
  [/\blunge\b/g, 'afundo'],
  [/\bromanian deadlift\b/g, 'levantamento romeno'],
  [/\bstiff leg deadlift\b/g, 'levantamento stiff'],
  [/\bdeadlift\b/g, 'levantamento terra'],
  [/\bleg press\b/g, 'leg press'],
  [/\bleg extension\b/g, 'cadeira extensora'],
  [/\bleg curl\b/g, 'mesa flexora'],
  [/\bglute bridge\b/g, 'ponte de glúteos'],
  [/\bmountain climber\b/g, 'escalador'],
  [/\bbicycle crunch\b/g, 'abdominal bicicleta'],
  [/\bcrunch\b/g, 'abdominal'],
  [/\bsit[- ]?up\b/g, 'abdominal'],
  [/\balternating\b/g, 'alternado'],
  [/\bhamstrings?\b/g, 'posterior de coxa'],
  [/\bquads?\b/g, 'quadríceps'],
  [/\bquadriceps\b/g, 'quadríceps'],
  [/\bcalves\b/g, 'panturrilhas'],
  [/\bglutes?\b/g, 'glúteos'],
  [/\bdeltoids?\b/g, 'ombros'],
  [/\bdelts\b/g, 'ombros'],
  [/\bpectorals?\b/g, 'peitoral'],
  [/\bforearms?\b/g, 'antebraços'],
  [/\btraps\b/g, 'trapézio'],
  [/\blats\b/g, 'dorsais'],
  [/\bupper back\b/g, 'costas superiores'],
  [/\blower back\b/g, 'lombar'],
  [/\bneck\b/g, 'pescoço'],
  [/\bhip\b/g, 'quadril'],
  [/\bleg\b/g, 'perna'],
  [/\blegs\b/g, 'pernas'],
  [/\barm\b/g, 'braço'],
  [/\barms\b/g, 'braços'],
  [/\bthigh\b/g, 'coxa'],
  [/\bknee raise\b/g, 'elevação de joelhos'],
  [/\bleg raise\b/g, 'elevação de pernas'],
  [/\bheel touchers?\b/g, 'toque nos calcanhares'],
  [/\bside bend\b/g, 'flexão lateral do tronco'],
  [/\bair bike\b/g, 'abdominal bicicleta'],
  [/\bplank shoulder tap\b/g, 'prancha com toque nos ombros'],
  [/\bplank\b/g, 'prancha'],
  [/\bburpee\b/g, 'burpee'],
  [/\bcalf raise\b/g, 'elevação de panturrilha'],
  [/\bshoulder press\b/g, 'desenvolvimento de ombros'],
  [/\boverhead press\b/g, 'desenvolvimento acima da cabeça'],
  [/\blateral raise\b/g, 'elevação lateral'],
  [/\bfront raise\b/g, 'elevação frontal'],
  [/\btriceps pushdown\b/g, 'tríceps na polia'],
  [/\bskull crusher\b/g, 'tríceps testa'],
  [/\bpreacher curl\b/g, 'rosca scott'],
  [/\bhammer curl\b/g, 'rosca martelo'],
  [/\bbiceps curl\b/g, 'rosca de bíceps'],
  [/\bbarbell curl\b/g, 'rosca direta'],
  [/\bdumbbell fly\b/g, 'crucifixo com halteres'],
  [/\bbench press\b/g, 'supino'],
  [/\bmachine chest press\b/g, 'supino na máquina'],
  [/\bmilitary press\b/g, 'desenvolvimento militar'],
  [/\bt[- ]?bar row\b/g, 'remada cavalinho'],
  [/\bbench front squat\b/g, 'agachamento frontal no banco'],
  [/\bbench squat\b/g, 'agachamento no banco'],
  [/\bfront chest squat\b/g, 'agachamento frontal no peito'],
  [/\bfront squat\b/g, 'agachamento frontal'],
  [/\bclean grip\b/g, 'pegada clean'],
  [/\bclose grip\b/g, 'pegada fechada'],
  [/\bwide grip\b/g, 'pegada aberta'],
  [/\balternate\b/g, 'alternado'],
  [/\bassisted\b/g, 'assistido'],
  [/\breverse\b/g, 'reverso'],
  [/\bincline\b/g, 'inclinado'],
  [/\bdecline\b/g, 'declinado'],
  [/\blying\b/g, 'deitado'],
  [/\bfloor\b/g, 'no solo'],
  [/\bsingle\b/g, 'unilateral'],
  [/\bone arm\b/g, 'unilateral'],
  [/\btwo arm\b/g, 'bilateral'],
  [/\bwide\b/g, 'aberto'],
  [/\bclose\b/g, 'fechado'],
  [/\bstanding\b/g, 'em pé'],
  [/\bseated\b/g, 'sentado'],
  [/\bhanging\b/g, 'suspenso'],
  [/\bkneeling\b/g, 'ajoelhado'],
  [/\bsupine\b/g, 'supinado'],
  [/\bpronated\b/g, 'pronado'],
  [/\bleft\b/g, 'esquerdo'],
  [/\bright\b/g, 'direito'],
  [/\bfront\b/g, 'frontal'],
  [/\bchest\b/g, 'peito'],
  [/\bbench\b/g, 'banco'],
  [/\bbarbell\b/g, 'barra'],
  [/\bdumbbell\b/g, 'halter'],
  [/\bcable\b/g, 'polia'],
  [/\bmachine\b/g, 'máquina'],
  [/\bleverage\b/g, 'guiada'],
  [/\bbody weight\b/g, 'peso corporal'],
  [/\bweighted\b/g, 'com carga'],
  [/\bdumbbell alternate biceps curl\b/g, 'rosca alternada com halteres'],
  [/\bdumbbell concentration curl\b/g, 'rosca concentração'],
  [/\bseated dumbbell press\b/g, 'desenvolvimento com halteres sentado'],
  [/\barbell bench press\b/g, 'supino reto com barra'],
  [/\barbell deadlift\b/g, 'levantamento terra com barra'],
  [/\bleg extension\b/g, 'cadeira extensora'],
  [/\blying leg curl\b/g, 'mesa flexora'],
  [/\bstanding calf raise\b/g, 'panturrilha em pé'],
  [/\bcable crossover\b/g, 'cross over'],
  [/\bface pull\b/g, 'face pull'],
  [/\badductor\b/g, 'cadeira adutora'],
  [/\babductor\b/g, 'cadeira abdutora'],

];

const capitalizePortugueseWord = (word: string): string => word.replace(/[a-zà-ÿ]/i, (char) => char.toUpperCase());

const toPortugueseTitleCase = (value: string): string => value
  .split(/\s+/)
  .filter(Boolean)
  .map((word, index) => {
    const normalizedWord = word.toLowerCase();
    if (index > 0 && TITLE_CASE_CONNECTORS.has(normalizedWord)) {
      return normalizedWord;
    }

    return capitalizePortugueseWord(normalizedWord);
  })
  .join(' ')
  .replace(/\(\s+/g, '(')
  .replace(/\s+\)/g, ')');

const getDictionaryLabel = (value: string | undefined, dictionary: Record<string, string>): string => {
  const normalizedValue = normalizeExerciseKey(value || '');
  const normalizedWithUnderscores = normalizedValue.replace(/\s+/g, '_');
  return dictionary[normalizedWithUnderscores] || dictionary[normalizedValue] || '';
};

const humanizeExerciseCatalogName = (value: string): string => {
  const directLabel = getDictionaryLabel(value, CATEGORY_LABELS)
    || getDictionaryLabel(value, EQUIPMENT_LABELS)
    || getDictionaryLabel(value, TARGET_LABELS)
    || getDictionaryLabel(value, BODY_PART_LABELS);

  if (directLabel) {
    return directLabel;
  }

  let humanized = value
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();

  FRIENDLY_NAME_REPLACEMENTS.forEach(([pattern, replacement]) => {
    humanized = humanized.replace(pattern, replacement);
  });

  humanized = humanized
    .replace(/\s+/g, ' ')
    .replace(/\(\s+/g, '(')
    .replace(/\s+\)/g, ')')
    .trim();

  return toPortugueseTitleCase(humanized);
};

const buildExerciseCatalogDescription = (
  bodyPartLabel: string,
  targetLabel: string,
  equipmentLabel: string,
): string => {
  const focusTarget = targetLabel.toLowerCase();
  const bodyArea = bodyPartLabel.toLowerCase();
  const equipmentText = equipmentLabel.toLowerCase();

  const areaLabel = bodyArea && bodyArea !== focusTarget
    ? ` com foco em ${bodyArea}`
    : '';

  const equipmentLabelText = equipmentText
    ? equipmentText === 'peso corporal'
      ? ' usando o peso do corpo'
      : ` usando ${equipmentText}`
    : '';

  return `Trabalha ${focusTarget}${areaLabel}${equipmentLabelText}.`;
};

const withEquipmentHint = (baseName: string, equipmentLabel: string): string => {
  const equipment = equipmentLabel.toLowerCase();
  if (!equipment || equipment === 'peso corporal') return baseName;

  const normalizedBase = normalizeExerciseKey(baseName);
  const normalizedEquipment = normalizeExerciseKey(equipmentLabel);
  if (normalizedBase.includes(normalizedEquipment)) return baseName;

  return `${baseName} com ${equipment}`;
};

const buildFallbackExerciseDisplayName = ({
  exercise,
  bodyPartLabel,
  targetLabel,
  equipmentLabel,
}: {
  exercise: CatalogExercise;
  bodyPartLabel: string;
  targetLabel: string;
  equipmentLabel: string;
}): string => {
  const normalizedName = normalizeExerciseKey(exercise.name);
  const normalizedTarget = normalizeExerciseKey(exercise.target);
  const target = targetLabel.toLowerCase();
  const bodyPart = bodyPartLabel.toLowerCase();

  if (normalizedName.includes('ab roller') || normalizedName.includes('rollout')) return 'Abdominal com roda';
  if (normalizedName.includes('air bike') || normalizedName.includes('bicycle')) return 'Bicicleta abdominal';
  if (normalizedName.includes('sit up')) return 'Abdominal completo';
  if (normalizedName.includes('crunch')) return withEquipmentHint('Abdominal curto', equipmentLabel);
  if (normalizedName.includes('heel toucher')) return 'Abdominal toca-calcanhar';
  if (normalizedName.includes('windmill')) return withEquipmentHint('Moinho abdominal', equipmentLabel);
  if (normalizedName.includes('mountain climber')) return 'Escalador';
  if (normalizedName.includes('plank')) return 'Prancha';
  if (normalizedName.includes('stretch') || normalizedName.includes('90 90')) {
    return `Alongamento de ${target}`;
  }
  if (normalizedName.includes('squat')) return withEquipmentHint('Agachamento', equipmentLabel);
  if (normalizedName.includes('lunge')) return withEquipmentHint('Afundo', equipmentLabel);
  if (normalizedName.includes('deadlift')) return withEquipmentHint('Levantamento terra', equipmentLabel);
  if (normalizedName.includes('leg press')) return 'Leg press';
  if (normalizedName.includes('leg extension')) return 'Cadeira extensora';
  if (normalizedName.includes('leg curl')) return 'Mesa flexora';
  if (normalizedName.includes('calf')) return withEquipmentHint('Panturrilha', equipmentLabel);
  if (normalizedName.includes('bench press')) return withEquipmentHint('Supino', equipmentLabel);
  if (normalizedName.includes('chest press')) return withEquipmentHint('Press de peito', equipmentLabel);
  if (normalizedName.includes('press')) {
    if (normalizedTarget.includes('delts')) return withEquipmentHint('Desenvolvimento de ombros', equipmentLabel);
    if (normalizedTarget.includes('pectorals')) return withEquipmentHint('Supino', equipmentLabel);
    if (normalizedTarget.includes('triceps')) return withEquipmentHint('Tríceps press', equipmentLabel);
    return withEquipmentHint(`Press para ${target}`, equipmentLabel);
  }
  if (normalizedName.includes('pulldown')) return withEquipmentHint('Puxada', equipmentLabel);
  if (normalizedName.includes('pull up') || normalizedName.includes('pullup')) return 'Barra fixa';
  if (normalizedName.includes('chin up')) return 'Barra supinada';
  if (normalizedName.includes('row')) return withEquipmentHint('Remada', equipmentLabel);
  if (normalizedName.includes('curl')) {
    if (normalizedTarget.includes('biceps')) return withEquipmentHint('Rosca de bíceps', equipmentLabel);
    if (normalizedTarget.includes('forearms')) return withEquipmentHint('Rosca de antebraço', equipmentLabel);
    return withEquipmentHint(`Rosca para ${target}`, equipmentLabel);
  }
  if (normalizedName.includes('tricep') || normalizedName.includes('triceps')) return withEquipmentHint('Tríceps', equipmentLabel);
  if (normalizedName.includes('raise')) return withEquipmentHint(`Elevação de ${target}`, equipmentLabel);
  if (normalizedName.includes('fly')) return withEquipmentHint('Crucifixo', equipmentLabel);
  if (normalizedName.includes('bridge')) return 'Ponte de glúteo';
  if (normalizedName.includes('adductor')) return bodyPart === 'abdômen' ? 'Adutor de quadril' : `Adutor para ${bodyPart}`;
  if (normalizedName.includes('abductor')) return bodyPart === 'abdômen' ? 'Abdutor de quadril' : `Abdutor para ${bodyPart}`;

  const action = getExerciseActionLabel(exercise);
  if (action !== 'movimento principal') {
    return withEquipmentHint(`${toPortugueseTitleCase(action)} para ${target}`, equipmentLabel);
  }

  return withEquipmentHint(`Exercício de ${target}`, equipmentLabel);
};

const HOME_EQUIPMENT = new Set([
  'band',
  'body weight',
  'medicine ball',
  'roller',
  'stability ball',
]);

const getCreatedExerciseEnvironment = (exercise: CatalogExercise): CreatedExerciseEnvironment => (
  HOME_EQUIPMENT.has(normalizeExerciseKey(exercise.equipment)) ? 'casa' : 'academia'
);

const hasValidExerciseCatalogSource = (exercise: CatalogExercise): boolean => (
  Boolean(
    exercise.id?.trim()
      && exercise.name?.trim()
      && exercise.bodyPart?.trim()
      && exercise.equipment?.trim()
      && exercise.target?.trim()
      && exercise.gifUrl?.trim()
      && Array.isArray(exercise.instructions)
      && exercise.instructions.filter((instruction) => instruction?.trim()).length >= 2,
  )
);

const getExerciseActionLabel = (exercise: CatalogExercise): string => {
  const normalizedName = normalizeExerciseKey(exercise.name);
  const normalizedTarget = normalizeExerciseKey(exercise.target);

  if (normalizedName.includes('squat')) return 'agachamento';
  if (normalizedName.includes('lunge')) return 'afundo';
  if (normalizedName.includes('deadlift')) return 'levantamento';
  if (normalizedName.includes('press') || normalizedName.includes('push')) return 'empurrar';
  if (normalizedName.includes('row') || normalizedName.includes('pull')) return 'puxar';
  if (normalizedName.includes('curl')) return 'flexão de braços';
  if (normalizedName.includes('raise')) return 'elevação';
  if (normalizedName.includes('extension')) return 'extensão';
  if (normalizedName.includes('crunch') || normalizedName.includes('sit up')) return 'contração abdominal';
  if (normalizedName.includes('stretch')) return 'alongamento';
  if (normalizedTarget.includes('cardio')) return 'condicionamento';
  return 'movimento principal';
};

const buildCreatedExerciseDescription = ({
  displayName,
  bodyPartLabel,
  targetLabel,
  equipmentLabel,
  environment,
}: {
  displayName: string;
  bodyPartLabel: string;
  targetLabel: string;
  equipmentLabel: string;
  environment: CreatedExerciseEnvironment;
}): string => {
  const target = targetLabel.toLowerCase();
  const bodyPart = bodyPartLabel.toLowerCase();
  const equipment = equipmentLabel.toLowerCase();
  const place = environment === 'academia' ? 'na academia' : 'em casa';
  const bodyComplement = bodyPart && bodyPart !== target ? ` e apoio em ${bodyPart}` : '';
  const equipmentComplement = equipment === 'peso corporal'
    ? ' usando o peso do corpo'
    : ` usando ${equipment}`;

  return `${displayName} foi criado para treinar ${target}${bodyComplement} ${place}${equipmentComplement}, com execução controlada e foco em boa postura.`;
};

const buildCreatedExerciseInstructions = ({
  exercise,
  bodyPartLabel,
  targetLabel,
  equipmentLabel,
  environment,
}: {
  exercise: CatalogExercise;
  bodyPartLabel: string;
  targetLabel: string;
  equipmentLabel: string;
  environment: CreatedExerciseEnvironment;
}): string[] => {
  const target = targetLabel.toLowerCase();
  const bodyPart = bodyPartLabel.toLowerCase();
  const equipment = equipmentLabel.toLowerCase();
  const action = getExerciseActionLabel(exercise);
  const setup = equipment === 'peso corporal'
    ? environment === 'academia'
      ? 'Escolha uma área firme e livre ao redor do corpo.'
      : 'Separe um espaço seguro em casa, com piso firme e sem objetos por perto.'
    : environment === 'academia'
      ? `Ajuste ${equipment} antes de começar e teste a amplitude sem pressa.`
      : `Separe ${equipment} e confirme que ele está estável para o movimento.`;

  return [
    setup,
    `Posicione o corpo com coluna neutra, abdômen firme e ${bodyPart} alinhado.`,
    `Inicie o ${action} direcionando o esforço para ${target}, sem usar impulso desnecessário.`,
    'Volte à posição inicial devagar, mantendo controle até o fim da repetição.',
    'Respire de forma contínua e interrompa se sentir dor articular ou perda de postura.',
  ];
};

const buildCreatedExerciseAliases = ({
  exercise,
  displayName,
  bodyPartLabel,
  targetLabel,
  equipmentLabel,
}: {
  exercise: CatalogExercise;
  displayName: string;
  bodyPartLabel: string;
  targetLabel: string;
  equipmentLabel: string;
}): string[] => dedupeSearchTerms([
  displayName,
  exercise.name,
  bodyPartLabel,
  targetLabel,
  equipmentLabel,
  humanizeExerciseCatalogName(exercise.name),
]);

export const matchesExerciseCatalogSearch = (searchIndex: string, query: string): boolean => {
  const queryVariants = dedupeSearchTerms([
    query,
    localTranslatePtQueryToEn(query) || undefined,
  ]);

  if (!queryVariants.length) {
    return true;
  }

  return queryVariants.some((queryVariant) => {
    const meaningfulTokens = normalizeExerciseKey(queryVariant)
      .split(' ')
      .filter(Boolean)
      .filter((token) => !CATALOG_SEARCH_STOP_WORDS.has(token));

    if (!meaningfulTokens.length) {
      return true;
    }

    return meaningfulTokens.every((token) => searchIndex.includes(token));
  });
};

export const getExerciseCatalogPresentation = (
  exercise: CatalogExercise,
): ExerciseCatalogPresentation => {
  const cachedPresentation = exerciseCatalogPresentationCache.get(exercise.id);
  if (cachedPresentation) {
    return cachedPresentation;
  }

  const bodyPartLabel = getDictionaryLabel(exercise.bodyPart, BODY_PART_LABELS) || humanizeExerciseCatalogName(exercise.bodyPart);
  const targetLabel = getDictionaryLabel(exercise.target, TARGET_LABELS) || humanizeExerciseCatalogName(exercise.target);
  const equipmentLabel = getDictionaryLabel(exercise.equipment, EQUIPMENT_LABELS) || humanizeExerciseCatalogName(exercise.equipment);
  const categoryLabel = 'Geral'; // Kaggle dataset doesn't have categories
  const localizedContent = getExerciseContentPtBr(exercise.id);
  const environment = getCreatedExerciseEnvironment(exercise);
  const displayName = localizedContent?.title || buildFallbackExerciseDisplayName({
    exercise,
    bodyPartLabel,
    targetLabel,
    equipmentLabel,
  });
  const generatedDescription = buildCreatedExerciseDescription({
    displayName,
    bodyPartLabel,
    targetLabel,
    equipmentLabel,
    environment,
  });
  const generatedInstructions = buildCreatedExerciseInstructions({
    exercise,
    bodyPartLabel,
    targetLabel,
    equipmentLabel,
    environment,
  });
  const aliases = dedupeSearchTerms([
    ...(localizedContent?.aliases || []),
    ...buildCreatedExerciseAliases({
      exercise,
      displayName,
      bodyPartLabel,
      targetLabel,
      equipmentLabel,
    }),
  ]);
  const description = localizedContent?.description || generatedDescription || buildExerciseCatalogDescription(bodyPartLabel, targetLabel, equipmentLabel);
  const instructions = localizedContent?.instructions?.length ? localizedContent.instructions : generatedInstructions;

  const presentation: ExerciseCatalogPresentation = {
    displayName,
    sourceName: exercise.name,
    bodyPartLabel,
    targetLabel,
    equipmentLabel,
    categoryLabel,
    description,
    instructions,
    sourceInstructionCount: exercise.instructions.filter((instruction) => instruction?.trim()).length,
    aliases,
    image: localizedContent?.image || exercise.gifUrl,
    environment,
    searchIndex: normalizeExerciseKey([
      exercise.name,
      displayName,
      exercise.bodyPart,
      bodyPartLabel,
      exercise.target,
      targetLabel,
      exercise.equipment,
      equipmentLabel,
      categoryLabel,
      description,
      instructions.join(' '),
      aliases.join(' '),
    ].join(' ')),
  };

  exerciseCatalogPresentationCache.set(exercise.id, presentation);
  return presentation;
};

const SEARCH_TERM_EXPANSIONS: Record<string, string[]> = {
  'plank': ['front plank', 'plank'],
  'bent over row': ['barbell bent over row', 'dumbbell bent over row', 'one arm row'],
  'one arm row': ['one arm row', 'single arm row', 'dumbbell row'],
  'row': ['cable seated row', 'barbell bent over row'],
  'squat': ['bodyweight squat', 'squat'],
  'bodyweight squat': ['bodyweight squat', 'squat'],
  'barbell squat': ['barbell squat', 'front squat'],
  'lunge': ['dumbbell lunge', 'lunge'],
  'push up': ['push-up', 'push up'],
  'decline push up': ['decline push-up', 'push-up'],
  'knee push up': ['knee push-up', 'push-up'],
  'lat pulldown': ['lat pulldown', 'alternate lateral pulldown'],
  'triceps pushdown': ['cable triceps pushdown', 'triceps pushdown'],
  'shoulder press': ['barbell seated overhead press', 'dumbbell shoulder press', 'shoulder press'],
  'leg press': ['sled 45 leg press', 'leg press'],
  'standing calf raise': ['standing calf raise', 'calf raise'],
  'crunch': ['crunch', 'bicycle crunch'],
};

const normalizeExerciseKey = (value: string): string => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const dedupeSearchTerms = (terms: Array<string | undefined>): string[] => {
  const seen = new Set<string>();
  const uniqueTerms: string[] = [];

  terms.forEach((term) => {
    const trimmed = term?.trim();
    if (!trimmed) return;

    const normalized = normalizeExerciseKey(trimmed);
    if (!normalized || seen.has(normalized)) return;

    seen.add(normalized);
    uniqueTerms.push(trimmed);
  });

  return uniqueTerms;
};

const expandSearchTerm = (term?: string): string[] => {
  if (!term?.trim()) return [];

  const normalizedTerm = normalizeExerciseKey(term);
  return dedupeSearchTerms([
    ...(SEARCH_TERM_EXPANSIONS[normalizedTerm] || []),
    term,
  ]);
};

const buildSearchTerms = (exerciseName: string): string[] => {
  const translated = translateToEnglish(exerciseName);
  const mapped = EXERCISE_MAPPING[exerciseName];

  return dedupeSearchTerms([
    ...expandSearchTerm(translated),
    ...expandSearchTerm(mapped),
    ...expandSearchTerm(exerciseName),
    normalizeExerciseKey(exerciseName),
    normalizeExerciseKey(translated),
    normalizeExerciseKey(mapped || ''),
  ]);
};

const scoreExerciseName = (candidateName: string, query: string): number => {
  const normalizedCandidate = normalizeExerciseKey(candidateName);
  const normalizedQuery = normalizeExerciseKey(query);

  if (!normalizedCandidate || !normalizedQuery) return -1;
  if (normalizedCandidate === normalizedQuery) return 100;

  const candidateTokens = normalizedCandidate.split(' ').filter(Boolean);
  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  const matchedTokens = queryTokens.filter((token) => candidateTokens.includes(token)).length;

  if (matchedTokens === 0) return -1;

  const extraTokens = Math.max(0, candidateTokens.length - matchedTokens);

  if (matchedTokens === queryTokens.length) {
    return 82 - extraTokens * 6;
  }

  if (normalizedCandidate.startsWith(normalizedQuery)) {
    return 74 - extraTokens * 5;
  }

  if (normalizedCandidate.includes(normalizedQuery)) {
    return 68 - extraTokens * 4;
  }

  return 38 + matchedTokens * 8 - extraTokens * 3;
};

export const getAllExercises = (): CatalogExercise[] => _exercises;

const buildCreatedExerciseLibrary = (): Record<CreatedExerciseEnvironment, CatalogExercise[]> => {
  const library: Record<CreatedExerciseEnvironment, CatalogExercise[]> = {
    academia: [],
    casa: [],
  };

  for (const exercise of _exercises) {
    if (!hasValidExerciseCatalogSource(exercise)) {
      continue;
    }

    const environment = getCreatedExerciseEnvironment(exercise);
    library[environment].push(exercise);
  }

  return library;
};

export const getCreatedExerciseLibrary = (
  environment?: CreatedExerciseEnvironment,
): CatalogExercise[] => {
  if (!createdExerciseLibraryCache) {
    createdExerciseLibraryCache = buildCreatedExerciseLibrary();
  }

  if (environment) {
    return createdExerciseLibraryCache[environment];
  }

  return [
    ...createdExerciseLibraryCache.academia,
    ...createdExerciseLibraryCache.casa,
  ];
};

export const getExerciseCatalogStats = (): ExerciseCatalogStats => {
  if (!createdExerciseLibraryCache) {
    createdExerciseLibraryCache = buildCreatedExerciseLibrary();
  }

  const library = createdExerciseLibraryCache;
  return {
    academia: library.academia.length,
    casa: library.casa.length,
    total: library.academia.length + library.casa.length,
  };
};

export const getExercisePage = (offset: number, limit: number = 10): CatalogExercise[] => {
  return _exercises.slice(offset, offset + limit);
};

export const searchExercisesByName = (query: string, limit: number = 20): CatalogExercise[] => {
  const normalizedQuery = normalizeExerciseKey(query);
  if (!normalizedQuery) return [];

  const searchTerms = buildSearchTerms(query);
  
  const sourceExercises = getCreatedExerciseLibrary();
  const results = sourceExercises.map(exercise => {
    const presentation = getExerciseCatalogPresentation(exercise);
    const localizedContent = getExerciseContentPtBr(exercise.id);
    const candidates = [
      exercise.name,
      presentation.displayName,
      presentation.description,
      ...presentation.instructions,
      ...presentation.aliases,
      ...(localizedContent?.aliases || []),
    ];
    let maxScore = -1;
    for (const term of searchTerms) {
      for (const candidate of candidates) {
        const scoreCurrent = scoreExerciseName(candidate, term);
        if (scoreCurrent > maxScore) maxScore = scoreCurrent;
      }
    }
    return { exercise, score: maxScore };
  }).filter(r => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map(r => r.exercise)
    .slice(0, limit);

  return results;
};

export const getExerciseById = (id: string): CatalogExercise | undefined => {
  return _exercises.find(e => e.id === id);
};

export const getExerciseImageUrl = (id: string): string | null => {
  const localizedContent = getExerciseContentPtBr(id);
  if (localizedContent?.image) return localizedContent.image;

  const exercise = getExerciseById(id);
  return exercise?.gifUrl || null;
};

const PT_EN_SEARCH_TERMS: Record<string, string> = {
  agachamento: 'squat',
  flexao: 'push up',
  remada: 'row',
  prancha: 'plank',
  abdominal: 'crunch',
  elevacao: 'raise',
  levantamento: 'deadlift',
  supino: 'bench press',
  rosca: 'curl',
  triceps: 'triceps',
  biceps: 'biceps',
  afundo: 'lunge',
  puxada: 'pulldown',
  desenvolvimento: 'shoulder press',
  panturrilha: 'calf raise',
  gluteo: 'glute bridge',
  costas: 'back',
  peito: 'chest',
  ombro: 'shoulder',
  braco: 'arm',
  perna: 'leg',
  abdomen: 'abs',
  cardio: 'cardio',
  burpee: 'burpee',
  stiff: 'stiff leg deadlift',
  paralela: 'dips',
  barrafixa: 'pull up',
  crucifixo: 'fly',
  mergulho: 'dip',
  escalador: 'mountain climber',
  bicicleta: 'bicycle crunch',
  salto: 'jump',
  corrida: 'run',
  extensora: 'leg extension',
  flexora: 'leg curl',
  adutora: 'adductor',
  abdutora: 'abductor',
  martelo: 'hammer',
  direta: 'barbell curl',
  inclinado: 'incline',
  declinado: 'decline',
  unilateral: 'one arm',
  halteres: 'dumbbell',
  barra: 'barbell',
  polia: 'cable',
  maquina: 'machine',
};

export const localTranslatePtQueryToEn = (query: string): string | null => {
  const normalized = normalizeExerciseKey(query);
  if (!normalized) return null;

  if (PT_EN_SEARCH_TERMS[normalized]) {
    return PT_EN_SEARCH_TERMS[normalized];
  }

  const queryTokens = normalized.split(' ').filter(Boolean);
  const translated = queryTokens.map((token) => PT_EN_SEARCH_TERMS[token] || token);

  const hasTranslation = translated.some((t, i) => t !== queryTokens[i]);
  if (hasTranslation) {
    return translated.join(' ');
  }

  return null;
};
