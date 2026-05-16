const fs = require('fs');
const path = require('path');

const catalogPath = path.resolve(__dirname, '..', 'public', 'data', 'exercises.json');
const exercises = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

const HOME_EQUIPMENT = new Set([
  'band',
  'body weight',
  'medicine ball',
  'roller',
  'stability ball',
]);

const FREE_EXERCISE_DB_IMAGE_PREFIX = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const mojibakePattern = /Ã|Â|�|â/;

const failures = [];
const seenIds = new Set();
const duplicateIds = new Set();

const normalize = (value) => String(value || '').trim().toLowerCase();
const environmentOf = (exercise) => HOME_EQUIPMENT.has(normalize(exercise.equipment)) ? 'casa' : 'academia';

const isValidSourceExercise = (exercise) => (
  typeof exercise.id === 'string'
  && exercise.id.trim().length > 0
  && typeof exercise.name === 'string'
  && exercise.name.trim().length > 0
  && typeof exercise.bodyPart === 'string'
  && exercise.bodyPart.trim().length > 0
  && typeof exercise.equipment === 'string'
  && exercise.equipment.trim().length > 0
  && typeof exercise.target === 'string'
  && exercise.target.trim().length > 0
  && typeof exercise.gifUrl === 'string'
  && exercise.gifUrl.startsWith(FREE_EXERCISE_DB_IMAGE_PREFIX)
  && Array.isArray(exercise.instructions)
  && exercise.instructions.filter((instruction) => typeof instruction === 'string' && instruction.trim().length > 0).length >= 2
);

for (const exercise of exercises) {
  if (seenIds.has(exercise.id)) {
    duplicateIds.add(exercise.id);
  }
  seenIds.add(exercise.id);

  const serialized = JSON.stringify(exercise);
  if (mojibakePattern.test(serialized)) {
    failures.push(`Mojibake detectado em ${exercise.id || '(sem id)'}`);
  }
}

const validExercises = exercises.filter(isValidSourceExercise);
const invalidExercises = exercises.filter((exercise) => !isValidSourceExercise(exercise));
const homeExercises = validExercises.filter((exercise) => environmentOf(exercise) === 'casa');
const gymExercises = validExercises.filter((exercise) => environmentOf(exercise) === 'academia');

if (!Array.isArray(exercises)) {
  failures.push('O arquivo public/data/exercises.json precisa ser um array.');
}

if (validExercises.length <= 800) {
  failures.push(`A biblioteca precisa ter mais de 800 exercicios validos; encontrados ${validExercises.length}.`);
}

if (homeExercises.length < 300) {
  failures.push(`A biblioteca para casa precisa ter pelo menos 300 exercicios validos; encontrados ${homeExercises.length}.`);
}

if (gymExercises.length < 450) {
  failures.push(`A biblioteca de academia precisa ter pelo menos 450 exercicios validos; encontrados ${gymExercises.length}.`);
}

if (duplicateIds.size > 0) {
  failures.push(`IDs duplicados: ${Array.from(duplicateIds).slice(0, 10).join(', ')}`);
}

if (failures.length > 0) {
  console.error('[auditExerciseCatalog] Falhou:');
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }

  if (invalidExercises.length > 0) {
    console.error(`- Entradas incompletas ignoradas pela UI: ${invalidExercises.length}`);
    console.error(`  Exemplos: ${invalidExercises.slice(0, 8).map((exercise) => exercise.id || '(sem id)').join(', ')}`);
  }

  process.exit(1);
}

console.log('[auditExerciseCatalog] OK');
console.log(`- fonte total: ${exercises.length}`);
console.log(`- validos usados pela UI: ${validExercises.length}`);
console.log(`- casa: ${homeExercises.length}`);
console.log(`- academia: ${gymExercises.length}`);
console.log(`- entradas incompletas ignoradas pela UI: ${invalidExercises.length}`);
