import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCE_FILE = path.join(__dirname, 'yuhonas_mapping.json');
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'data', 'exercises.ts');

const MUSCLE_MAP = {
  'abdominals': { bodyPart: 'waist', target: 'abs' },
  'calves': { bodyPart: 'lower legs', target: 'calves' },
  'chest': { bodyPart: 'chest', target: 'pectorals' },
  'biceps': { bodyPart: 'upper arms', target: 'biceps' },
  'triceps': { bodyPart: 'upper arms', target: 'triceps' },
  'shoulders': { bodyPart: 'shoulders', target: 'delts' },
  'lats': { bodyPart: 'back', target: 'lats' },
  'quadriceps': { bodyPart: 'upper legs', target: 'quads' },
  'hamstrings': { bodyPart: 'upper legs', target: 'hamstrings' },
  'forearms': { bodyPart: 'lower arms', target: 'forearms' },
  'glutes': { bodyPart: 'upper legs', target: 'glutes' },
  'lower back': { bodyPart: 'back', target: 'spine' },
  'traps': { bodyPart: 'back', target: 'traps' },
  'middle back': { bodyPart: 'back', target: 'upper_back' },
  'neck': { bodyPart: 'neck', target: 'levator_scapulae' }
};

const EQUIPMENT_MAP = {
  'body only': 'body weight',
  'machine': 'leverage machine',
  'foam roll': 'roller',
  'e-z curl bar': 'ez barbell',
  'cable': 'cable',
  'dumbbell': 'dumbbell',
  'barbell': 'barbell',
  'bands': 'band',
  'medicine ball': 'medicine ball',
  'exercise ball': 'stability ball',
  'kettlebells': 'kettlebell',
  'other': 'body weight'
};

function build() {
  if (!fs.existsSync(SOURCE_FILE)) {
    console.error(`Source file not found: ${SOURCE_FILE}`);
    process.exit(1);
  }

  const rawData = JSON.parse(fs.readFileSync(SOURCE_FILE, 'utf8'));
  console.log(`Processing ${rawData.length} exercises from Free Exercise DB...`);

  const exercises = rawData.map((ex) => {
    const primaryMuscle = ex.primaryMuscles[0] || 'abdominals';
    const mapping = MUSCLE_MAP[primaryMuscle] || { bodyPart: 'waist', target: 'abs' };
    
    const equipment = EQUIPMENT_MAP[ex.equipment] || ex.equipment || 'body weight';
    
    // GitHub Raw URL for the first image
    const imageUrl = `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${ex.id}/0.jpg`;

    return {
      id: ex.id,
      name: ex.name,
      bodyPart: mapping.bodyPart,
      equipment: equipment,
      target: mapping.target,
      gifUrl: imageUrl, // Mapping jpg to gifUrl for compatibility with the component
      secondaryMuscles: ex.secondaryMuscles.map(m => MUSCLE_MAP[m]?.target || m),
      instructions: ex.instructions || [],
    };
  });

  const dataDir = path.dirname(OUTPUT_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  const fileContent = `// Auto-generated file. Do not edit directly.
// Generated from yuhonas/free-exercise-db
export type Exercise = {
  id: string;
  name: string;
  bodyPart: string;
  equipment: string;
  target: string;
  gifUrl: string;
  secondaryMuscles: string[];
  instructions: string[];
};

export const EXERCISES: Exercise[] = ${JSON.stringify(exercises, null, 2)};
`;

  fs.writeFileSync(OUTPUT_FILE, fileContent, 'utf8');
  console.log(`Generated src/data/exercises.ts with ${exercises.length} exercises.`);
}

build();
