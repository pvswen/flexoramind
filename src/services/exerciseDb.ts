import { EXERCISE_MAPPING } from '../constants';
import { translateToEnglish } from '../utils/translations';

type ExerciseDbExercise = {
  id: string;
  name: string;
};

export type ExerciseDbCatalogExercise = {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  description?: string;
  difficulty?: string;
  category?: string;
};

export type ExerciseCatalogPresentation = {
  displayName: string;
  bodyPartLabel: string;
  targetLabel: string;
  equipmentLabel: string;
  categoryLabel: string;
  description: string;
  searchIndex: string;
};

const EXERCISEDB_API_KEY = import.meta.env.VITE_EXERCISEDB_RAPIDAPI_KEY?.trim() || '';
const EXERCISEDB_API_HOST = import.meta.env.VITE_EXERCISEDB_RAPIDAPI_HOST?.trim() || 'exercisedb.p.rapidapi.com';
const EXERCISEDB_BASE_URL = `https://${EXERCISEDB_API_HOST}`;
const EXERCISEDB_IMAGE_RESOLUTION = 180;

const exerciseImageCache = new Map<string, string | null>();
const exerciseImageByIdCache = new Map<string, string | null>();
const pendingExerciseImageRequests = new Map<string, Promise<string | null>>();
const pendingExerciseImageByIdRequests = new Map<string, Promise<string | null>>();
const exerciseCatalogPageCache = new Map<string, ExerciseDbCatalogExercise[]>();
const pendingExerciseCatalogPageRequests = new Map<string, Promise<ExerciseDbCatalogExercise[]>>();
const exerciseCatalogSearchCache = new Map<string, ExerciseDbCatalogExercise[]>();
const pendingCatalogSearchRequests = new Map<string, Promise<ExerciseDbCatalogExercise[]>>();

let hasWarnedAboutMissingApiKey = false;

const exerciseCatalogPresentationCache = new Map<string, ExerciseCatalogPresentation>();

const TITLE_CASE_CONNECTORS = new Set([
  'a',
  'as',
  'com',
  'da',
  'das',
  'de',
  'do',
  'dos',
  'e',
  'em',
  'na',
  'nas',
  'no',
  'nos',
  'para',
  'por',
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
  'a',
  'ao',
  'aos',
  'as',
  'com',
  'da',
  'das',
  'de',
  'do',
  'dos',
  'e',
  'em',
  'na',
  'nas',
  'no',
  'nos',
  'o',
  'of',
  'os',
  'para',
  'por',
  'the',
  'um',
  'uma',
  'with',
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
  [/\bstanding\b/g, 'em pé'],
  [/\bseated\b/g, 'sentado'],
  [/\bhanging\b/g, 'suspenso'],
  [/\bkneeling\b/g, 'ajoelhado'],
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

export const matchesExerciseCatalogSearch = (searchIndex: string, query: string): boolean => {
  const normalizedQuery = normalizeExerciseKey(query);
  if (!normalizedQuery) {
    return true;
  }

  const meaningfulTokens = normalizedQuery
    .split(' ')
    .filter(Boolean)
    .filter((token) => !CATALOG_SEARCH_STOP_WORDS.has(token));

  if (!meaningfulTokens.length) {
    return true;
  }

  return meaningfulTokens.every((token) => searchIndex.includes(token));
};

export const getExerciseCatalogPresentation = (
  exercise: ExerciseDbCatalogExercise,
): ExerciseCatalogPresentation => {
  const cachedPresentation = exerciseCatalogPresentationCache.get(exercise.id);
  if (cachedPresentation) {
    return cachedPresentation;
  }

  const bodyPartLabel = getDictionaryLabel(exercise.bodyPart, BODY_PART_LABELS) || humanizeExerciseCatalogName(exercise.bodyPart);
  const targetLabel = getDictionaryLabel(exercise.target, TARGET_LABELS) || humanizeExerciseCatalogName(exercise.target);
  const equipmentLabel = getDictionaryLabel(exercise.equipment, EQUIPMENT_LABELS) || humanizeExerciseCatalogName(exercise.equipment);
  const categoryLabel = getDictionaryLabel(exercise.category, CATEGORY_LABELS) || humanizeExerciseCatalogName(exercise.category || '');
  const displayName = humanizeExerciseCatalogName(exercise.name);
  const description = exercise.description?.trim()
    || buildExerciseCatalogDescription(bodyPartLabel, targetLabel, equipmentLabel);

  const presentation: ExerciseCatalogPresentation = {
    displayName,
    bodyPartLabel,
    targetLabel,
    equipmentLabel,
    categoryLabel,
    description,
    searchIndex: normalizeExerciseKey([
      exercise.name,
      displayName,
      exercise.bodyPart,
      bodyPartLabel,
      exercise.target,
      targetLabel,
      exercise.equipment,
      equipmentLabel,
      exercise.category || '',
      categoryLabel,
      exercise.description || '',
      description,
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

const buildExerciseDbHeaders = (): HeadersInit => ({
  'x-rapidapi-key': EXERCISEDB_API_KEY,
  'x-rapidapi-host': EXERCISEDB_API_HOST,
  'Content-Type': 'application/json',
});

const fetchExerciseMatches = async (searchTerm: string): Promise<ExerciseDbExercise[]> => {
  const response = await fetch(
    `${EXERCISEDB_BASE_URL}/exercises/name/${encodeURIComponent(searchTerm)}?limit=10`,
    {
      method: 'GET',
      headers: buildExerciseDbHeaders(),
    },
  );

  if (!response.ok) {
    return [];
  }

  const payload = await response.json();
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload.filter((exercise): exercise is ExerciseDbExercise => (
    typeof exercise?.id === 'string' &&
    typeof exercise?.name === 'string'
  ));
};

const fetchExerciseImageBlobUrl = async (exerciseId: string): Promise<string | null> => {
  const response = await fetch(
    `${EXERCISEDB_BASE_URL}/image?exerciseId=${encodeURIComponent(exerciseId)}&resolution=${EXERCISEDB_IMAGE_RESOLUTION}`,
    {
      method: 'GET',
      headers: buildExerciseDbHeaders(),
    },
  );

  if (!response.ok) {
    return null;
  }

  const blob = await response.blob();
  if (!blob.type.startsWith('image/')) {
    return null;
  }

  return URL.createObjectURL(blob);
};

export const fetchExerciseCatalogPage = async (
  offset: number,
  limit = 10,
): Promise<ExerciseDbCatalogExercise[]> => {
  const cacheKey = `${offset}:${limit}`;
  const cachedPage = exerciseCatalogPageCache.get(cacheKey);
  if (cachedPage) {
    return cachedPage;
  }

  const pendingPageRequest = pendingExerciseCatalogPageRequests.get(cacheKey);
  if (pendingPageRequest) {
    return pendingPageRequest;
  }

  const pageRequest = (async () => {
    if (!EXERCISEDB_API_KEY) {
      return [];
    }

    const response = await fetch(
      `${EXERCISEDB_BASE_URL}/exercises?offset=${offset}&limit=${limit}`,
      {
        method: 'GET',
        headers: buildExerciseDbHeaders(),
      },
    );

    if (!response.ok) {
      return [];
    }

    const payload = await response.json();
    if (!Array.isArray(payload)) {
      return [];
    }

    const exercises = payload.filter((exercise): exercise is ExerciseDbCatalogExercise => (
      typeof exercise?.id === 'string' &&
      typeof exercise?.name === 'string' &&
      typeof exercise?.bodyPart === 'string' &&
      typeof exercise?.equipment === 'string' &&
      typeof exercise?.target === 'string'
    ));

    exerciseCatalogPageCache.set(cacheKey, exercises);
    return exercises;
  })().finally(() => {
    pendingExerciseCatalogPageRequests.delete(cacheKey);
  });

  pendingExerciseCatalogPageRequests.set(cacheKey, pageRequest);
  return pageRequest;
};

export const getCachedExerciseImage = (exerciseName: string): string | null | undefined => {
  const normalizedName = normalizeExerciseKey(exerciseName);
  if (!normalizedName) return undefined;

  return exerciseImageCache.get(normalizedName);
};

export const getCachedExerciseImageById = (exerciseId: string): string | null | undefined => {
  const normalizedId = exerciseId.trim();
  if (!normalizedId) return undefined;

  return exerciseImageByIdCache.get(normalizedId);
};

export const resolveExerciseImageById = async (exerciseId: string): Promise<string | null> => {
  const normalizedId = exerciseId.trim();
  if (!normalizedId) return null;

  const cachedImage = exerciseImageByIdCache.get(normalizedId);
  if (cachedImage !== undefined) {
    return cachedImage;
  }

  const pendingRequest = pendingExerciseImageByIdRequests.get(normalizedId);
  if (pendingRequest) {
    return pendingRequest;
  }

  const imageRequest = (async () => {
    if (!EXERCISEDB_API_KEY) {
      if (!hasWarnedAboutMissingApiKey) {
        hasWarnedAboutMissingApiKey = true;
        console.warn('[ExerciseDB] VITE_EXERCISEDB_RAPIDAPI_KEY ausente. As imagens do workout tracker nao serao carregadas.');
      }

      exerciseImageByIdCache.set(normalizedId, null);
      return null;
    }

    try {
      const imageUrl = await fetchExerciseImageBlobUrl(normalizedId);
      exerciseImageByIdCache.set(normalizedId, imageUrl);
      return imageUrl;
    } catch (error) {
      console.warn('[ExerciseDB] Falha ao baixar imagem do exercicio pelo id.', { exerciseId: normalizedId, error });
      exerciseImageByIdCache.set(normalizedId, null);
      return null;
    }
  })().finally(() => {
    pendingExerciseImageByIdRequests.delete(normalizedId);
  });

  pendingExerciseImageByIdRequests.set(normalizedId, imageRequest);
  return imageRequest;
};

export const resolveExerciseImage = async (exerciseName: string): Promise<string | null> => {
  const normalizedName = normalizeExerciseKey(exerciseName);
  if (!normalizedName) return null;

  const cachedImage = exerciseImageCache.get(normalizedName);
  if (cachedImage !== undefined) {
    return cachedImage;
  }

  const pendingRequest = pendingExerciseImageRequests.get(normalizedName);
  if (pendingRequest) {
    return pendingRequest;
  }

  const imageRequest = (async () => {
    if (!EXERCISEDB_API_KEY) {
      if (!hasWarnedAboutMissingApiKey) {
        hasWarnedAboutMissingApiKey = true;
        console.warn('[ExerciseDB] VITE_EXERCISEDB_RAPIDAPI_KEY ausente. As imagens do workout tracker nao serao carregadas.');
      }

      exerciseImageCache.set(normalizedName, null);
      return null;
    }

    const searchTerms = buildSearchTerms(exerciseName);
    let bestMatch: { exercise: ExerciseDbExercise; score: number } | null = null;

    for (const searchTerm of searchTerms) {
      try {
        const matches = await fetchExerciseMatches(searchTerm);

        matches.forEach((exercise) => {
          const score = Math.max(
            scoreExerciseName(exercise.name, exerciseName),
            scoreExerciseName(exercise.name, searchTerm),
          );

          if (score < 0) {
            return;
          }

          if (!bestMatch || score > bestMatch.score) {
            bestMatch = { exercise, score };
          }
        });

        if (bestMatch?.score === 100) {
          break;
        }
      } catch (error) {
        console.warn('[ExerciseDB] Falha ao buscar exercicio na RapidAPI.', { exerciseName, searchTerm, error });
      }
    }

    if (!bestMatch) {
      exerciseImageCache.set(normalizedName, null);
      return null;
    }

    try {
      const imageUrl = await fetchExerciseImageBlobUrl(bestMatch.exercise.id);
      exerciseImageCache.set(normalizedName, imageUrl);
      exerciseImageByIdCache.set(bestMatch.exercise.id, imageUrl);
      return imageUrl;
    } catch (error) {
      console.warn('[ExerciseDB] Falha ao baixar imagem do exercicio.', {
        exerciseId: bestMatch.exercise.id,
        exerciseName,
        error,
      });
      exerciseImageCache.set(normalizedName, null);
      return null;
    }
  })().finally(() => {
    pendingExerciseImageRequests.delete(normalizedName);
  });

  pendingExerciseImageRequests.set(normalizedName, imageRequest);
  return imageRequest;
};

// ── Local PT → EN exercise search term mapping ─────────────────────────────
// Used as a synchronous fallback when Google Translate is unavailable or slow.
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
  barrafixia: 'pull up',
  crucifixo: 'fly',
  mergulho: 'dip',
  escalador: 'mountain climber',
  bicicleta: 'bicycle crunch',
  salto: 'jump',
  corrida: 'run',
  agachamentolivre: 'bodyweight squat',
};

/**
 * Synchronously translates a Portuguese exercise search query to English
 * using a local term mapping. Returns null if no mapping is found.
 */
export const localTranslatePtQueryToEn = (query: string): string | null => {
  const normalized = normalizeExerciseKey(query);
  if (!normalized) return null;

  // Exact word match first
  if (PT_EN_SEARCH_TERMS[normalized]) {
    return PT_EN_SEARCH_TERMS[normalized];
  }

  // Try matching any PT key that appears as a whole token in the query
  const queryTokens = normalized.split(' ').filter(Boolean);
  const translated = queryTokens.map((token) => PT_EN_SEARCH_TERMS[token] || token);

  // If any token was translated, return the assembled English string
  const hasTranslation = translated.some((t, i) => t !== queryTokens[i]);
  if (hasTranslation) {
    return translated.join(' ');
  }

  return null;
};

/**
 * Searches the ExerciseDB catalog by name via the API, returning full exercise
 * objects. Results are cached to avoid redundant API calls.
 */
export const searchExerciseCatalogByName = async (
  query: string,
  limit = 20,
): Promise<ExerciseDbCatalogExercise[]> => {
  const normalizedQuery = normalizeExerciseKey(query);
  if (!normalizedQuery) return [];

  if (!EXERCISEDB_API_KEY) {
    if (!hasWarnedAboutMissingApiKey) {
      hasWarnedAboutMissingApiKey = true;
      console.warn('[ExerciseDB] VITE_EXERCISEDB_RAPIDAPI_KEY ausente. A busca por nome não funcionará.');
    }
    return [];
  }

  const cacheKey = `name:${normalizedQuery}:${limit}`;
  const cached = exerciseCatalogSearchCache.get(cacheKey);
  if (cached) return cached;

  const pending = pendingCatalogSearchRequests.get(cacheKey);
  if (pending) return pending;

  const request = (async () => {
    try {
      const response = await fetch(
        `${EXERCISEDB_BASE_URL}/exercises/name/${encodeURIComponent(query.trim())}?limit=${limit}`,
        { method: 'GET', headers: buildExerciseDbHeaders() },
      );

      if (!response.ok) {
        console.warn('[ExerciseDB] Falha na busca por nome.', { query, status: response.status });
        return [];
      }

      const payload = await response.json();
      if (!Array.isArray(payload)) return [];

      const exercises = payload.filter((exercise): exercise is ExerciseDbCatalogExercise => (
        typeof exercise?.id === 'string' &&
        typeof exercise?.name === 'string' &&
        typeof exercise?.bodyPart === 'string' &&
        typeof exercise?.equipment === 'string' &&
        typeof exercise?.target === 'string'
      ));

      exerciseCatalogSearchCache.set(cacheKey, exercises);
      return exercises;
    } catch (error) {
      console.warn('[ExerciseDB] Erro ao buscar exercícios por nome.', { query, error });
      return [];
    }
  })().finally(() => {
    pendingCatalogSearchRequests.delete(cacheKey);
  });

  pendingCatalogSearchRequests.set(cacheKey, request);
  return request;
};
