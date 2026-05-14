import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const workoutDataPath = path.join(root, 'src', 'pages', 'Treinos', 'workoutData.tsx');
const contentPath = path.join(root, 'src', 'data', 'exerciseContentPtBr.ts');

const workoutData = fs.readFileSync(workoutDataPath, 'utf8');
const content = fs.readFileSync(contentPath, 'utf8');

const workoutIds = [...workoutData.matchAll(/ex\('([^']+)'/g)]
  .map((match) => match[1])
  .filter(Boolean);

const uniqueWorkoutIds = [...new Set(workoutIds)].sort();
const contentIds = [...content.matchAll(/^\s*'?([A-Za-z0-9_-]+(?:-[A-Za-z0-9_]+)*)'?:\s*\{/gm)]
  .map((match) => match[1])
  .filter((id) => id !== 'EXERCISE_CONTENT_PT_BR')
  .sort();

const contentIdSet = new Set(contentIds);
const missing = uniqueWorkoutIds.filter((id) => !contentIdSet.has(id));
const mojibakePattern = new RegExp('[\\u00c3\\u00c2\\ufffd]');

const requiredFieldErrors = [];
for (const id of contentIds) {
  const entryPattern = new RegExp(`['"]?${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]?\\s*:\\s*\\{([\\s\\S]*?)\\n\\s*\\},`, 'm');
  const entry = content.match(entryPattern)?.[1] || '';
  for (const field of ['title', 'description', 'instructions', 'aliases', 'image']) {
    if (!entry.includes(`${field}:`)) {
      requiredFieldErrors.push(`${id}: campo ausente "${field}"`);
    }
  }
}

if (mojibakePattern.test(content)) {
  console.error('Conteúdo PT-BR de exercícios contém caracteres quebrados.');
  process.exitCode = 1;
}

if (missing.length > 0) {
  console.error('Exercícios usados em Treinos sem conteúdo PT-BR:');
  for (const id of missing) console.error(`- ${id}`);
  process.exitCode = 1;
}

if (requiredFieldErrors.length > 0) {
  console.error('Entradas de exercícios incompletas:');
  for (const error of requiredFieldErrors) console.error(`- ${error}`);
  process.exitCode = 1;
}

if (!process.exitCode) {
  console.log(`Auditoria OK: ${uniqueWorkoutIds.length} exercícios de Treinos cobertos em PT-BR.`);
}
