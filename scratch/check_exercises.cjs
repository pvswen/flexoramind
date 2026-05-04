const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

// Read workoutData.tsx
const workoutDataPath = path.join(root, 'src', 'pages', 'Treinos', 'workoutData.tsx');
const workoutData = fs.readFileSync(workoutDataPath, 'utf8');

// Extract IDs from ex('ID', ...)
const idRegex = /ex\('([^']+)'/g;
const idsInWorkouts = new Set();
let match;
while ((match = idRegex.exec(workoutData)) !== null) {
  idsInWorkouts.add(match[1]);
}

console.log(`Found ${idsInWorkouts.size} unique IDs in workoutData.tsx`);

// Read exercises.ts
const exercisesPath = path.join(root, 'src', 'data', 'exercises.ts');
const exercisesData = fs.readFileSync(exercisesPath, 'utf8');

const missingIds = [];
const missingImages = [];

for (const id of idsInWorkouts) {
  // Search for the ID in the file
  const idSearch = `"id": "${id}"`;
  const pos = exercisesData.indexOf(idSearch);
  
  if (pos === -1) {
    missingIds.push(id);
  } else {
    // Check if gifUrl is present and valid for this entry
    const snippet = exercisesData.slice(pos, pos + 1000);
    const gifMatch = /"gifUrl":\s*"([^"]+)"/.exec(snippet);
    if (!gifMatch || gifMatch[1].length < 10) {
      missingImages.push(id);
    }
  }
}

console.log('\n--- Missing IDs (Not in EXERCISES catalog) ---');
missingIds.forEach(id => console.log(id));

console.log('\n--- Missing gifUrl (ID found but no URL) ---');
missingImages.forEach(id => console.log(id));
