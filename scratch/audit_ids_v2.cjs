const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const exercisesPath = path.join(root, 'src', 'data', 'exercises.ts');
const exercisesData = fs.readFileSync(exercisesPath, 'utf8');

const allCatalogIds = new Set();
const catalogIdRegex = /"id":\s*"([^"]+)"/g;
let match;
while ((match = catalogIdRegex.exec(exercisesData)) !== null) {
  allCatalogIds.add(match[1]);
}

const workoutDataPath = path.join(root, 'src', 'pages', 'Treinos', 'workoutData.tsx');
const workoutData = fs.readFileSync(workoutDataPath, 'utf8');

const indexPath = path.join(root, 'src', 'pages', 'Treinos', 'index.tsx');
const indexData = fs.readFileSync(indexPath, 'utf8');

const idRegex = /ex\('([^']+)'/g;
const uniqueWorkoutIds = new Set();
while ((match = idRegex.exec(workoutData)) !== null) {
  uniqueWorkoutIds.add(match[1]);
}

// Also check overrides keys
const overrideRegex = /^\s+([a-zA-Z0-9_-]+): {/gm;
while ((match = overrideRegex.exec(indexData)) !== null) {
    if (match[1] !== 'beginner' && match[1] !== 'intermediate' && match[1] !== 'advanced') {
        uniqueWorkoutIds.add(match[1]);
    }
}

console.log(`Auditing ${uniqueWorkoutIds.size} unique IDs found in code...`);

const results = [];

for (const id of uniqueWorkoutIds) {
  if (allCatalogIds.has(id)) {
    results.push({ id, status: 'OK' });
  } else {
    // Find closest match
    const tokens = id.toLowerCase().split(/[_-]/).filter(t => t.length > 2);
    const scores = [];
    for (const catId of allCatalogIds) {
      let score = 0;
      const catLower = catId.toLowerCase();
      tokens.forEach(t => {
        if (catLower.includes(t)) score++;
      });
      // Exact match after normalization?
      const normalizedId = id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const normalizedCatId = catId.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (normalizedId === normalizedCatId) score += 10;

      if (score > 0) {
        scores.push({ id: catId, score });
      }
    }
    scores.sort((a, b) => b.score - a.score);
    results.push({ id, status: 'MISSING', suggestions: scores.slice(0, 3).map(s => s.id) });
  }
}

const broken = results.filter(r => r.status === 'MISSING');
console.log(`\nFound ${broken.length} broken IDs.`);

broken.forEach(r => {
  console.log(`[MISSING] ${r.id}`);
  console.log(`          Suggestions: ${r.suggestions.join(', ')}`);
});

if (broken.length === 0) {
    console.log('All IDs match the catalog!');
}
