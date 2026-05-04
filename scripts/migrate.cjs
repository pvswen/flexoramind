const fs = require('fs');

const dbCode = fs.readFileSync('src/services/exerciseDb.ts', 'utf8');

let newCode = dbCode
  .replace(/import \{ EXERCISE_MAPPING \} from '\.\.\/constants';/, "import { EXERCISE_MAPPING } from '../constants';\nimport { EXERCISES, Exercise } from '../data/exercises';")
  .replace(/type ExerciseDbExercise = \{[\s\S]*?\};/, '')
  .replace(/export type ExerciseDbCatalogExercise = {[\s\S]*?};/, 'export type CatalogExercise = Exercise;')
  .replace(/ExerciseDbCatalogExercise/g, 'CatalogExercise')
  .replace(/const EXERCISEDB_API_KEY[\s\S]*?const EXERCISEDB_IMAGE_RESOLUTION = 180;/, '')
  .replace(/const exerciseImageCache = new Map[\s\S]*?const exerciseCatalogSearchCache = new Map[^;]+;/, '')
  .replace(/const pendingExerciseImageRequests[\s\S]*?const pendingCatalogSearchRequests = new Map[^;]+;/, '')
  .replace(/let hasWarnedAboutMissingApiKey = false;/, '')

const fetchStartIdx = newCode.indexOf('const buildExerciseDbHeaders = (): HeadersInit =>');
const fallbackIdx = newCode.indexOf('// ── Local PT → EN exercise search term mapping ─────────────────────────────');

if (fetchStartIdx === -1 || fallbackIdx === -1) {
  throw new Error("Could not find delimiters");
}

const beforeFetch = newCode.substring(0, fetchStartIdx);
const afterFetch = newCode.substring(fallbackIdx);

const newFunctions = `
export const getAllExercises = (): CatalogExercise[] => EXERCISES;

export const getExercisePage = (offset: number, limit: number = 10): CatalogExercise[] => {
  return EXERCISES.slice(offset, offset + limit);
};

export const searchExercisesByName = (query: string): CatalogExercise[] => {
  const normalizedQuery = normalizeExerciseKey(query);
  if (!normalizedQuery) return [];

  const searchTerms = buildSearchTerms(query);
  
  const results = EXERCISES.map(exercise => {
    let maxScore = -1;
    for (const term of searchTerms) {
      const scoreCurrent = scoreExerciseName(exercise.name, term);
      if (scoreCurrent > maxScore) maxScore = scoreCurrent;
    }
    return { exercise, score: maxScore };
  }).filter(r => r.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map(r => r.exercise)
    .slice(0, 20);

  return results;
};

export const getExerciseById = (id: string): CatalogExercise | undefined => {
  return EXERCISES.find(e => e.id === id);
};

export const getExerciseImageUrl = (id: string): string | null => {
  const exercise = getExerciseById(id);
  return exercise?.gifUrl || null;
};
`;

let finalText = beforeFetch + newFunctions + '\n' + afterFetch;

// Extra cleanup for unneeded types if any
const lastSearchFuncIdx = finalText.indexOf('/**\n * Searches the ExerciseDB catalog by name via the API');
if (lastSearchFuncIdx !== -1) {
  finalText = finalText.substring(0, lastSearchFuncIdx);
}

fs.writeFileSync('src/services/exerciseCatalog.ts', finalText);
console.log('done');
