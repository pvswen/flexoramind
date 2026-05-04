const fs = require('fs');

const path = 'src/pages/Treinos/index.tsx';
let code = fs.readFileSync(path, 'utf8');

// Replace imports
code = code.replace(
  /type ExerciseDbCatalogExercise,\n\s*fetchExerciseCatalogPage,\n\s*getExerciseCatalogPresentation,\n\s*localTranslatePtQueryToEn,\n\s*matchesExerciseCatalogSearch,\n\s*searchExerciseCatalogByName,\n\}\s*from\s*'(\.\.\/\.\.\/services\/exerciseDb)';/m,
  `type CatalogExercise as ExerciseDbCatalogExercise,
  getExercisePage,
  getExerciseCatalogPresentation,
  localTranslatePtQueryToEn,
  matchesExerciseCatalogSearch,
  searchExercisesByName,
} from '../../services/exerciseCatalog';`
);

// Remove isExerciseCatalogApiSearching entirely
code = code.replace(/const \[isExerciseCatalogApiSearching, setIsExerciseCatalogApiSearching\] = useState\(false\);\n/g, '');
code = code.replace(/setIsExerciseCatalogApiSearching\(true\);/g, '');
code = code.replace(/setIsExerciseCatalogApiSearching\(false\);/g, '');
code = code.replace(/\|\| isExerciseCatalogApiSearching/g, '');
code = code.replace(/!isExerciseCatalogApiSearching && /g, '');

// Convert fetchExerciseCatalogPage to synchronous getExercisePage
code = code.replace(
  /const pages = await Promise\.all\(offsets\.map\(\(currentOffset\) => fetchExerciseCatalogPage\(currentOffset, pageSize\)\)\);/g,
  `const pages = offsets.map((currentOffset) => getExercisePage(currentOffset, pageSize));`
);

// We need to remove the promise around it, so let's make it more generic since it might still have await in the old code
code = code.replace(/await searchExerciseCatalogByName\(/g, 'searchExercisesByName(');

code = code.replace(
  /const loadExerciseCatalog = async \(\) => {([\s\S]*?)const pages = await Promise.all\(offsets.map\(\(currentOffset\) => fetchExerciseCatalogPage\(currentOffset, pageSize\)\)\);/,
  `const loadExerciseCatalog = async () => {$1const pages = offsets.map((currentOffset) => getExercisePage(currentOffset, pageSize));`
);


// Replace translation block that references the api results
/* 
  Code has:
  let results = await searchExerciseCatalogByName(primaryTerm, 16);
  if (!results.length && primaryTerm !== searchQuery) {
    results = await searchExerciseCatalogByName(searchQuery, 16);
  }
  Wait, I replaced await searchExerciseCatalogByName( with searchExercisesByName( above so this might be fine.
*/

fs.writeFileSync(path, code, 'utf8');
console.log('done replacing');
