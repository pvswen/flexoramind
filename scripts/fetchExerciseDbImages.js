import 'dotenv/config';
import fs from 'fs';
import https from 'https';
import path from 'path';

const API_KEY = process.env.EXERCISEDB_RAPIDAPI_KEY || process.env.VITE_EXERCISEDB_RAPIDAPI_KEY || process.env.X_RAPIDAPI_KEY || '';
const API_HOST = 'exercisedb.p.rapidapi.com';

const exerciseMap = {
  // Beginner - Casa
  'Sentar e Levantar': ['squat', 'bodyweight squat'],
  'Alongamento na Parede': ['calf stretch'],
  'Ponte Relaxante': ['glute bridge'],
  'Pausa em Prancha': ['plank'],
  'Movimento Lateral': ['side lunge', 'lateral lunge'],
  'Abdominal Suave': ['crunch'],
  'Elevação de Braços': ['front raise', 'arm raise'],
  'Postura Gato-Vaca': ['cat cow', 'cat'],
  'Agachamento livre': ['bodyweight squat', 'squat'],
  'Flexão de braço (joelho)': ['push-up', 'knee push-up', 'incline push-up'],
  'Remada com mochila': ['barbell bent over row', 'dumbbell row', 'one arm row'],
  'Elevação de joelhos (abdômen)': ['knee raise', 'leg raise', 'reverse crunch'],
  'Prancha': ['plank'],
  
  // Intermediate - Casa
  'Agachamento Consciente': ['bodyweight squat', 'squat'],
  'Flexão de Braço': ['push-up'],
  'Passada Alternada': ['lunge', 'walking lunge'],
  'Prancha de Foco': ['plank'],
  'Trote no Lugar': ['high knees'],
  'Tríceps na Cadeira': ['triceps dip', 'bench dip'],
  'Bicicleta Abdominal': ['bicycle crunch'],
  'Escalador Calmo': ['mountain climber'],
  'Flexão de braço': ['push-up'],
  'Flexão inclinada (pé elevado)': ['decline push-up', 'push-up'],
  'Agachamento': ['squat', 'bodyweight squat'],
  'Afundo': ['dumbbell lunge', 'lunge'],
  'Elevação de panturrilha': ['standing calf raise', 'calf raise'],
  'Abdominal': ['crunch'],
  
  // Advanced - Casa
  'Agachamento com Salto': ['jump squat'],
  'Flexão Desafiadora': ['decline push-up', 'push-up'],
  'Burpees de Energia': ['burpee'],
  'Prancha com Toque': ['shoulder tap', 'shoulder tap push-up'],
  'Escalador Veloz': ['mountain climber'],
  'Salto em Passada': ['jump lunge', 'jumping lunge'],
  'Elevação de Pernas': ['leg raise'],
  'Flexão Diamante': ['diamond push up', 'diamond push-up'],
  'Flexão declinada': ['decline push-up', 'push-up'],
  'Flexão explosiva': ['clap push up', 'plyo push-up', 'push-up'],
  'Mergulho em cadeira': ['bench dip', 'triceps dip'],
  'Remada com mochila pesada': ['barbell bent over row', 'dumbbell row'],
  'Remada unilateral': ['one arm row', 'single arm row', 'dumbbell row'],
  'Isometria de Remada': ['one arm row', 'barbell bent over row'],
  'Pistol squat': ['pistol squat'],
  'Panturrilha': ['standing calf raise', 'calf raise'],
  
  // Academia - Beginner
  'Leg Press 45°': ['leg press', 'sled 45° leg press'],
  'Puxada Aberta': ['lat pulldown'],
  'Supino Máquina': ['machine chest press', 'machine bench press'],
  'Cadeira Extensora': ['leg extension'],
  'Mesa Flexora': ['leg curl'],
  'Desenvolvimento Máquina': ['machine shoulder press', 'shoulder press'],
  'Rosca Direta Polia': ['cable bicep curl', 'bicep curl'],
  'Tríceps Corda': ['cable triceps pushdown', 'triceps pushdown'],
  'Supino Reto': ['barbell bench press', 'bench press'],
  'Puxada Frontal': ['lat pulldown'],
  'Leg Press': ['sled 45° leg press', 'leg press'],
  'Supino Inclinado Halter': ['dumbbell incline bench press', 'incline dumbbell bench press'],
  'Remada Baixa': ['cable seated row', 'seated row', 'cable row'],
  'Rosca Bíceps': ['barbell curl', 'bicep curl'],
  'Tríceps Pulley': ['cable triceps pushdown', 'triceps pushdown'],
  
  // Academia - Intermediate
  'Agachamento Livre': ['barbell squat'],
  'Supino com Halteres': ['dumbbell bench press'],
  'Remada Curvada': ['barbell bent over row'],
  'Stiff com Barra': ['stiff leg deadlift', 'romanian deadlift'],
  'Elevação Lateral': ['dumbbell lateral raise'],
  'Afundo com Halteres': ['dumbbell lunge'],
  'Paralelas': ['dip', 'bench dip'],
  'Barra Fixa': ['pull up'],
  'Supino Inclinado': ['barbell incline bench press', 'incline bench press'],
  'Crucifixo': ['dumbbell fly', 'chest fly'],
  'Tríceps Testa': ['skull crusher', 'lying triceps extension'],
  'Rosca Direta': ['barbell curl'],
  'Rosca Alternada': ['alternate biceps curl', 'alternating dumbbell curl', 'dumbbell curl'],
  'Desenvolvimento': ['barbell seated overhead press', 'dumbbell shoulder press', 'shoulder press'],
  
  // Academia - Advanced
  'Levantamento Terra': ['deadlift'],
  'Supino Inclinado Barra': ['incline bench press', 'barbell incline bench press'],
  'Agachamento Frontal': ['front squat'],
  'Desenvolvimento Militar': ['overhead press', 'barbell seated overhead press'],
  'Remada Cavalinho': ['t-bar row'],
  'Supino Fechado': ['close grip bench press'],
  'Rosca Scott': ['preacher curl'],
  'Elevação de Pernas Barra': ['hanging leg raise'],
  'Pulldown': ['alternate lateral pulldown', 'lat pulldown'],
  'Rosca Martelo': ['hammer curl']
};

const normalizeText = (value) => value
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const scoreExerciseName = (candidateName, query) => {
  const normalizedCandidate = normalizeText(candidateName);
  const normalizedQuery = normalizeText(query);

  if (!normalizedCandidate || !normalizedQuery) return -1;
  if (normalizedCandidate === normalizedQuery) return 100;
  if (normalizedCandidate.startsWith(normalizedQuery)) return 85;
  if (normalizedCandidate.includes(normalizedQuery)) return 72;

  const queryTokens = normalizedQuery.split(' ');
  const matchedTokens = queryTokens.filter((token) => normalizedCandidate.includes(token)).length;
  if (matchedTokens === 0) return -1;

  return 40 + matchedTokens * 8 - Math.max(0, normalizedCandidate.split(' ').length - queryTokens.length);
};

const searchExercise = (terms) => {
  return new Promise((resolve, reject) => {
    const searchTerms = Array.isArray(terms) ? terms : [terms];
    const runSearch = (index) => {
      if (index >= searchTerms.length) {
        resolve(null);
        return;
      }

      const currentTerm = searchTerms[index];
      const options = {
        method: 'GET',
        hostname: API_HOST,
        port: null,
        path: `/exercises/name/${encodeURIComponent(currentTerm)}?limit=10`,
        headers: {
          'x-rapidapi-key': API_KEY,
          'x-rapidapi-host': API_HOST,
          'Content-Type': 'application/json'
        }
      };

      const req = https.request(options, (res) => {
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => {
          try {
            const body = Buffer.concat(chunks).toString();
            const exercises = JSON.parse(body);
            if (exercises.message) {
              console.error(`API Error: ${exercises.message}`);
              resolve(null);
              return;
            }
            if (Array.isArray(exercises) && exercises.length > 0) {
              const bestMatch = exercises
                .map((exercise) => ({ exercise, score: scoreExerciseName(exercise.name, currentTerm) }))
                .filter((entry) => entry.score >= 0)
                .sort((left, right) => right.score - left.score)[0];

              if (bestMatch && bestMatch.exercise.gifUrl) {
                // Use the gifUrl directly from the API — reliable, no 404 risk
                resolve(bestMatch.exercise.gifUrl);
                return;
              }
            } else {
              console.log(`  Sem resultado para: "${currentTerm}"`);
            }

            runSearch(index + 1);
          } catch (e) {
            console.error(`Erro ao parsear resposta para "${currentTerm}":`, e);
            runSearch(index + 1);
          }
        });
      });
      req.on('error', reject);
      req.end();
    };

    runSearch(0);
  });
};

async function run() {
  if (!API_KEY) {
    console.error('Missing EXERCISEDB_RAPIDAPI_KEY. Add it to your local .env before running this script.');
    process.exit(1);
  }

  console.log('Fetching images from ExerciseDB...');
  const results = {};
  
  // Test API key first
  const testUrl = await searchExercise('squat');
  if (!testUrl) {
    console.log('Failed to fetch test exercise. Please check your API key subscription.');
    return;
  }

  for (const [ptName, searchTerms] of Object.entries(exerciseMap)) {
    console.log(`Buscando: ${Array.isArray(searchTerms) ? searchTerms.join(' | ') : searchTerms}`);
    const url = await searchExercise(searchTerms);
    if (url) {
      results[ptName] = url;
      console.log(`  ✅ ${ptName} → ${url}`);
    } else {
      console.warn(`  ❌ Sem imagem para: ${ptName}`);
    }
    // Sleep to avoid rate limits (free tier is usually 1-5 req/sec)
    await new Promise(r => setTimeout(r, 500));
  }

  console.log('\nAtualizando src/utils/exerciseImages.ts...');

  let fileContent = `// Auto-generated by fetchExerciseDbImages.js — DO NOT EDIT MANUALLY\n// Run: npm run exercise-images:sync\n\nimport { EXERCISE_MAPPING } from '../constants';\nimport { translateToEnglish } from './translations';\n\nexport const EXERCISE_IMAGES: Record<string, string> = {\n`;
  for (const [ptName, url] of Object.entries(results)) {
    fileContent += `  '${ptName}': '${url}',\n`;
  }
  fileContent += `};\n\n`;
  fileContent += `const normalizeExerciseKey = (value: string): string => value\n`;
  fileContent += `  .normalize('NFD')\n`;
  fileContent += `  .replace(/[\\u0300-\\u036f]/g, '')\n`;
  fileContent += `  .toLowerCase()\n`;
  fileContent += `  .replace(/[^a-z0-9]+/g, ' ')\n`;
  fileContent += `  .trim();\n\n`;
  fileContent += `const EXERCISE_IMAGE_LOOKUP = new Map<string, string>();\n\n`;
  fileContent += `const addLookupEntry = (candidate: string | undefined, imageUrl: string) => {\n`;
  fileContent += `  if (!candidate) return;\n`;
  fileContent += `  const normalizedCandidate = normalizeExerciseKey(candidate);\n`;
  fileContent += `  if (!normalizedCandidate || EXERCISE_IMAGE_LOOKUP.has(normalizedCandidate)) return;\n`;
  fileContent += `  EXERCISE_IMAGE_LOOKUP.set(normalizedCandidate, imageUrl);\n`;
  fileContent += `};\n\n`;
  fileContent += `Object.entries(EXERCISE_IMAGES).forEach(([exerciseName, imageUrl]) => {\n`;
  fileContent += `  addLookupEntry(exerciseName, imageUrl);\n`;
  fileContent += `  addLookupEntry(translateToEnglish(exerciseName), imageUrl);\n`;
  fileContent += `  addLookupEntry(EXERCISE_MAPPING[exerciseName], imageUrl);\n`;
  fileContent += `});\n\n`;
  fileContent += `// Debug: exported so Treinos/index.tsx can run a full audit on mount\n`;
  fileContent += `export const debugAuditMissingImages = (exerciseNames: string[]): void => {\n`;
  fileContent += `  const missing = exerciseNames.filter((name) => getExerciseImage(name) === null);\n`;
  fileContent += `  if (missing.length === 0) {\n`;
  fileContent += `    console.info('[ExerciseImages] ✅ Todos os exercícios têm imagem.');\n`;
  fileContent += `  } else {\n`;
  fileContent += `    console.warn(\`[ExerciseImages] ❌ \${missing.length} exercício(s) sem imagem:\`, missing);\n`;
  fileContent += `  }\n`;
  fileContent += `};\n\n`;
  fileContent += `export const getExerciseImage = (exerciseName: string): string | null => {\n`;
  fileContent += `  const directMatch = EXERCISE_IMAGES[exerciseName];\n`;
  fileContent += `  if (directMatch) return directMatch;\n\n`;
  fileContent += `  const translated = translateToEnglish(exerciseName);\n`;
  fileContent += `  const mapped = EXERCISE_MAPPING[exerciseName];\n`;
  fileContent += `  const normalizedCandidates = [exerciseName, translated, mapped].filter(Boolean) as string[];\n\n`;
  fileContent += `  for (const candidate of normalizedCandidates) {\n`;
  fileContent += `    const match = EXERCISE_IMAGE_LOOKUP.get(normalizeExerciseKey(candidate));\n`;
  fileContent += `    if (match) return match;\n`;
  fileContent += `  }\n\n`;
  fileContent += `  console.warn('[ExerciseImages] sem imagem para:', {\n`;
  fileContent += `    name: exerciseName,\n`;
  fileContent += `    normalized: normalizeExerciseKey(exerciseName),\n`;
  fileContent += `    translated,\n`;
  fileContent += `    mapped: mapped ?? '(sem mapeamento)',\n`;
  fileContent += `  });\n\n`;
  fileContent += `  return null;\n`;
  fileContent += `};\n`;

  fs.writeFileSync(path.join(process.cwd(), 'src', 'utils', 'exerciseImages.ts'), fileContent);
  console.log('✅ src/utils/exerciseImages.ts atualizado com sucesso!');
  console.log(`   ${Object.keys(results).length}/${Object.keys(exerciseMap).length} exercícios com imagem.`);
}

run().catch(console.error);
