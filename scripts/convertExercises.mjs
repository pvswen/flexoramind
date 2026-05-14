// Script: convert exercises.ts -> public/exercises.json
// Run with: node scripts/convertExercises.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'fs';

const src = readFileSync('src/data/exercises.ts', 'utf-8');

// Find start of EXERCISES data array (after the export declaration line)
const exportArrayStart = src.indexOf('export const EXERCISES');
if (exportArrayStart === -1) {
  console.error('Could not find EXERCISES export in exercises.ts');
  process.exit(1);
}
// Find the '= [' pattern to get the actual array value start
const assignIdx = src.indexOf('= [', exportArrayStart);
if (assignIdx === -1) {
  console.error('Could not find array assignment in exercises.ts');
  process.exit(1);
}
const start = assignIdx + 2; // position of '[' in '= ['
// Find the last ]; which terminates the EXERCISES array
const end = src.lastIndexOf('];');
if (start === -1 || end === -1 || end < start) {
  console.error('Could not find array bounds in exercises.ts');
  process.exit(1);
}

const arrayStr = src.slice(start, end + 1); // include the ']' but not ';'
const exercises = JSON.parse(arrayStr);

mkdirSync('public/data', { recursive: true });
writeFileSync('public/data/exercises.json', JSON.stringify(exercises));
console.log(`Wrote ${exercises.length} exercises to public/data/exercises.json`);
const sizeKB = (JSON.stringify(exercises).length / 1024).toFixed(1);
console.log(`JSON size: ${sizeKB} KB (was 949 KB TS file)`);
