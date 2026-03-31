const fs = require('fs');
let content = fs.readFileSync('src/pages/Treinos.tsx', 'utf8');

const replacement = `  const exerciseImagesMemo = useMemo(() => {
    const map = new Map<string, string>();
    if (!exerciseDb || exerciseDb.length === 0) return map;
    Object.values(EXERCISE_MAPPING).forEach(searchKey => {
      const match = exerciseDb.find(ex => ex.name.toLowerCase().includes(searchKey.toLowerCase()));
      if (match && match.images && match.images.length > 0) {
        map.set(searchKey, \`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/\${match.images[0]}\`);
      }
    });
    return map;
  }, [exerciseDb]);

  const getExerciseImageFromDb = React.useCallback((exerciseName: string) => {
    const searchKey = EXERCISE_MAPPING[exerciseName];
    if (searchKey) {
      return exerciseImagesMemo.get(searchKey) || null;
    }
    return null;
  }, [exerciseImagesMemo]);`;

content = content.replace(/const exerciseImagesMemo = useMemo\(\(\) => \{[\s\S]*?\}, \[exerciseDb\]\);/g, replacement);

fs.writeFileSync('src/pages/Treinos.tsx', content, 'utf8');
console.log("Fixed Treinos.tsx");
