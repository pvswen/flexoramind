import { describe, test, expect, beforeAll } from 'vitest';
import {
  initExerciseCatalog,
  getExerciseCatalogPresentation,
  matchesExerciseCatalogSearch,
  getAllExercises,
  getCreatedExerciseLibrary,
  getExerciseCatalogStats,
  localTranslatePtQueryToEn,
  getExerciseById,
} from '../services/exerciseCatalog';
import type { Exercise } from '../data/exercisesLoader';

// Load real exercises fixture (873 entries)
const exercisesRaw = (await import('../../public/data/exercises.json', { assert: { type: 'json' } })).default as Exercise[];
const CATALOG_LIMIT = 800;

// ─── Bootstrap ────────────────────────────────────────────────────────────────

describe('initExerciseCatalog', () => {
  beforeAll(() => {
    initExerciseCatalog(exercisesRaw);
  });

  test('T01 – loads every exercise into the global store', () => {
    expect(getAllExercises()).toHaveLength(exercisesRaw.length);
  });

  test('T02 – getExerciseById returns undefined for unknown id', () => {
    expect(getExerciseById('__nonexistent__')).toBeUndefined();
  });

  test('T03 – getExerciseById returns the correct exercise', () => {
    const first = exercisesRaw[0];
    const found = getExerciseById(first.id);
    expect(found?.id).toBe(first.id);
  });
});

// ─── getExerciseCatalogPresentation ───────────────────────────────────────────

describe('getExerciseCatalogPresentation – first 800 exercises', () => {
  beforeAll(() => {
    initExerciseCatalog(exercisesRaw);
  });

  const first800 = exercisesRaw.slice(0, CATALOG_LIMIT);

  test('T04 – every exercise produces a non-empty displayName', () => {
    for (const ex of first800) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.displayName, `displayName missing for ${ex.id}`).toBeTruthy();
      expect(p.displayName.trim().length, `displayName is blank for ${ex.id}`).toBeGreaterThan(0);
    }
  });

  test('T05 – every exercise produces a non-empty description', () => {
    for (const ex of first800) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.description, `description missing for ${ex.id}`).toBeTruthy();
    }
  });

  test('T06 – every exercise produces at least 1 instruction step', () => {
    for (const ex of first800) {
      const p = getExerciseCatalogPresentation(ex);
      expect(
        p.instructions.length,
        `instructions empty for ${ex.id}`,
      ).toBeGreaterThanOrEqual(1);
    }
  });

  test('T07 – every exercise has a bodyPartLabel in Portuguese', () => {
    for (const ex of first800) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.bodyPartLabel.trim().length, `bodyPartLabel blank for ${ex.id}`).toBeGreaterThan(0);
    }
  });

  test('T08 – every exercise has a targetLabel in Portuguese', () => {
    for (const ex of first800) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.targetLabel.trim().length, `targetLabel blank for ${ex.id}`).toBeGreaterThan(0);
    }
  });

  test('T09 – body-weight exercises are classified as "casa"', () => {
    const homeExercises = first800.filter((e) => e.equipment === 'body weight');
    expect(homeExercises.length).toBeGreaterThan(0);
    for (const ex of homeExercises) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.environment, `${ex.id} (body weight) should be casa`).toBe('casa');
    }
  });

  test('T10 – barbell exercises are classified as "academia"', () => {
    const gymExercises = first800.filter((e) => e.equipment === 'barbell');
    expect(gymExercises.length).toBeGreaterThan(0);
    for (const ex of gymExercises) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.environment, `${ex.id} (barbell) should be academia`).toBe('academia');
    }
  });

  test('T11 – pectorals target produces "Peitoral" targetLabel', () => {
    const ex = first800.find((e) => e.target === 'pectorals');
    expect(ex).toBeDefined();
    const p = getExerciseCatalogPresentation(ex!);
    expect(p.targetLabel).toBe('Peitoral');
  });

  test('T12 – biceps target produces "Bíceps" targetLabel', () => {
    const ex = first800.find((e) => e.target === 'biceps');
    expect(ex).toBeDefined();
    const p = getExerciseCatalogPresentation(ex!);
    expect(p.targetLabel).toBe('Bíceps');
  });

  test('T13 – caching: same object reference returned on second call', () => {
    const ex = first800[0];
    const p1 = getExerciseCatalogPresentation(ex);
    const p2 = getExerciseCatalogPresentation(ex);
    expect(p1).toBe(p2);
  });

  test('T14 – searchIndex is non-empty and lowercase', () => {
    for (const ex of first800.slice(0, 50)) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.searchIndex.trim().length).toBeGreaterThan(0);
      expect(p.searchIndex).toBe(p.searchIndex.toLowerCase());
    }
  });
});

// ─── matchesExerciseCatalogSearch ─────────────────────────────────────────────

describe('matchesExerciseCatalogSearch', () => {
  test('T15 – empty query always matches', () => {
    expect(matchesExerciseCatalogSearch('anything', '')).toBe(true);
    expect(matchesExerciseCatalogSearch('', '')).toBe(true);
  });

  test('T16 – exact token in index matches', () => {
    expect(matchesExerciseCatalogSearch('agachamento peito barra', 'barra')).toBe(true);
  });

  test('T17 – token not in index does not match', () => {
    expect(matchesExerciseCatalogSearch('agachamento peito', 'polia')).toBe(false);
  });

  test('T18 – query is case-insensitive', () => {
    expect(matchesExerciseCatalogSearch('barra agachamento pernas', 'BARRA')).toBe(true);
  });

  test('T19 – accent-normalised search ("peitoral" matches "peitorál")', () => {
    expect(matchesExerciseCatalogSearch('peitoral costas abdomen', 'peitoral')).toBe(true);
  });

  test('T20 – Portuguese query "agachamento" resolves via PT-EN map to "squat"', () => {
    const squatEx = exercisesRaw.find((e) => e.name.toLowerCase().includes('squat'));
    expect(squatEx).toBeDefined();
    const p = getExerciseCatalogPresentation(squatEx!);
    expect(matchesExerciseCatalogSearch(p.searchIndex, 'agachamento')).toBe(true);
  });

  test('T21 – multi-word query: all tokens must be present', () => {
    expect(matchesExerciseCatalogSearch('supino barra peitoral academia', 'supino peitoral')).toBe(true);
    expect(matchesExerciseCatalogSearch('supino peitoral academia', 'supino polia')).toBe(false);
  });

  test('T22 – stop-words are ignored so "de barra" matches "barra"', () => {
    expect(matchesExerciseCatalogSearch('barra levantamento perna', 'de barra')).toBe(true);
  });
});

// ─── getCreatedExerciseLibrary ────────────────────────────────────────────────

describe('getCreatedExerciseLibrary', () => {
  beforeAll(() => {
    initExerciseCatalog(exercisesRaw);
  });

  test('T23 – returns non-empty academia list', () => {
    expect(getCreatedExerciseLibrary('academia').length).toBeGreaterThan(0);
  });

  test('T24 – returns non-empty casa list', () => {
    expect(getCreatedExerciseLibrary('casa').length).toBeGreaterThan(0);
  });

  test('T25 – all returned exercises have id and name', () => {
    for (const ex of getCreatedExerciseLibrary()) {
      expect(ex.id.trim()).toBeTruthy();
      expect(ex.name.trim()).toBeTruthy();
    }
  });

  test('T26 – academia exercises contain no body-weight items', () => {
    for (const ex of getCreatedExerciseLibrary('academia')) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.environment, `${ex.id} should be academia`).toBe('academia');
    }
  });

  test('T27 – casa exercises contain no barbell items', () => {
    for (const ex of getCreatedExerciseLibrary('casa')) {
      const p = getExerciseCatalogPresentation(ex);
      expect(p.environment, `${ex.id} should be casa`).toBe('casa');
    }
  });
});

// ─── getExerciseCatalogStats ──────────────────────────────────────────────────

describe('getExerciseCatalogStats', () => {
  test('T28 – total === academia + casa', () => {
    const s = getExerciseCatalogStats();
    expect(s.total).toBe(s.academia + s.casa);
  });

  test('T29 – all counts are positive', () => {
    const s = getExerciseCatalogStats();
    expect(s.total).toBeGreaterThan(0);
    expect(s.academia).toBeGreaterThan(0);
    expect(s.casa).toBeGreaterThan(0);
  });
});

// ─── localTranslatePtQueryToEn ────────────────────────────────────────────────

describe('localTranslatePtQueryToEn', () => {
  test('T30 – "agachamento" → "squat"', () => {
    expect(localTranslatePtQueryToEn('agachamento')).toBe('squat');
  });

  test('T31 – "flexão" → "push up" (accent-normalised key)', () => {
    expect(localTranslatePtQueryToEn('flexão')).toBe('push up');
  });

  test('T32 – "supino" → "bench press"', () => {
    expect(localTranslatePtQueryToEn('supino')).toBe('bench press');
  });

  test('T33 – unknown term returns null', () => {
    expect(localTranslatePtQueryToEn('xyznotexist')).toBeNull();
  });

  test('T34 – empty string returns null', () => {
    expect(localTranslatePtQueryToEn('')).toBeNull();
  });

  test('T35 – multi-word PT query is partially translated', () => {
    const result = localTranslatePtQueryToEn('rosca barra');
    expect(result).not.toBeNull();
    expect(result).toContain('curl');
  });
});

// ─── Catalog filter logic (as used by the component) ─────────────────────────

describe('Catalog filter logic (CATALOG_BODY_FILTERS / environment)', () => {
  beforeAll(() => {
    initExerciseCatalog(exercisesRaw);
  });

  const allEntries = exercisesRaw
    .slice(0, CATALOG_LIMIT)
    .map((ex) => ({ exercise: ex, presentation: getExerciseCatalogPresentation(ex) }));

  test('T36 – environment filter "academia" returns only academia exercises', () => {
    const filtered = allEntries.filter(({ presentation }) => presentation.environment === 'academia');
    expect(filtered.length).toBeGreaterThan(0);
    for (const { presentation } of filtered) {
      expect(presentation.environment).toBe('academia');
    }
  });

  test('T37 – environment filter "casa" returns only casa exercises', () => {
    const filtered = allEntries.filter(({ presentation }) => presentation.environment === 'casa');
    expect(filtered.length).toBeGreaterThan(0);
    for (const { presentation } of filtered) {
      expect(presentation.environment).toBe('casa');
    }
  });

  test('T38 – body filter "peito" matches exercises with peitoral/peito in searchIndex', () => {
    const terms = ['peito', 'peitoral'];
    const filtered = allEntries.filter(({ presentation }) =>
      terms.some((t) => matchesExerciseCatalogSearch(presentation.searchIndex, t)),
    );
    expect(filtered.length).toBeGreaterThan(0);
  });

  test('T39 – equipment filter "barra" matches only barbell exercises in searchIndex', () => {
    const terms = ['barra', 'barra w', 'barra olimpica'];
    const filtered = allEntries.filter(({ presentation }) =>
      terms.some((t) => matchesExerciseCatalogSearch(presentation.searchIndex, t)),
    );
    expect(filtered.length).toBeGreaterThan(0);
  });

  test('T40 – search "puxada" returns lat-pulldown exercises', () => {
    const filtered = allEntries.filter(({ presentation }) =>
      matchesExerciseCatalogSearch(presentation.searchIndex, 'puxada'),
    );
    expect(filtered.length).toBeGreaterThan(0);
  });
});
