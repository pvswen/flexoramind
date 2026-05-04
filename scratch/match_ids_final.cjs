const fs = require('fs');
const path = require('fs');

const catalogIds = fs.readFileSync('scratch/catalog_ids.txt', 'utf8').split('\n').map(s => s.trim()).filter(Boolean);
const catalogSet = new Set(catalogIds);

const workoutData = fs.readFileSync('src/pages/Treinos/workoutData.tsx', 'utf8');
const idRegex = /ex\('([^']+)'/g;
const workoutIds = [...new Set([...workoutData.matchAll(idRegex)].map(m => m[1]))];

const overridesData = fs.readFileSync('src/pages/Treinos/index.tsx', 'utf8');
const overrideRegex = /^\s+([a-zA-Z0-9_-]+): {/gm;
const overrideIds = [...new Set([...overridesData.matchAll(overrideRegex)].map(m => m[1]))]
    .filter(id => !['beginner','intermediate','advanced'].includes(id));

const allIds = [...new Set([...workoutIds, ...overrideIds])];

const results = allIds.map(id => {
    if (catalogSet.has(id)) return { id, match: id, score: 100 };
    
    // Fuzzy match
    let bestMatch = '';
    let bestScore = -1;
    const normId = id.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    for (const catId of catalogIds) {
        const normCat = catId.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (normId === normCat) {
            bestMatch = catId;
            bestScore = 110;
            break;
        }
        
        // Token match
        const idTokens = id.toLowerCase().split(/[_-]/).filter(t => t.length > 2);
        const catTokens = catId.toLowerCase().split(/[_-]/);
        let score = 0;
        idTokens.forEach(t => {
            if (catTokens.includes(t)) score += 10;
            else if (catId.toLowerCase().includes(t)) score += 2;
        });
        
        if (score > bestScore) {
            bestScore = score;
            bestMatch = catId;
        }
    }
    return { id, match: bestMatch, score: bestScore };
});

console.log('ID,Match,Score,Status');
results.forEach(r => {
    console.log(`${r.id},${r.match},${r.score},${r.id === r.match ? 'OK' : 'FIX'}`);
});
