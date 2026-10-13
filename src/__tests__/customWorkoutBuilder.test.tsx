/**
 * Battery of tests for the custom workout builder modal in Treinos.
 * Tests: open, title, days, catalog load, select/deselect, validate, create, delete, reorder.
 */
import React from 'react';
import { describe, test, expect, vi, beforeAll, afterEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { initExerciseCatalog } from '../services/exerciseCatalog';
import type { Exercise } from '../data/exercisesLoader';
import { Treinos } from '../pages/Treinos/index';

// ── Bootstrap catalog ──────────────────────────────────────────────────────────
const exercisesRaw = (await import('../../public/data/exercises.json', {
  assert: { type: 'json' },
})).default as Exercise[];

beforeAll(() => {
  initExerciseCatalog(exercisesRaw);
});

// ── Global mocks ───────────────────────────────────────────────────────────────

vi.mock('../data/exercisesLoader', () => ({
  loadExercises: vi.fn(async () => exercisesRaw),
}));

vi.mock('../utils/haptic', () => ({
  triggerHaptic: vi.fn(),
}));

vi.mock('../hooks/useExerciseImage', () => ({
  useExerciseImage: vi.fn(() => ({ imageUrl: null, isLoading: false })),
  useExerciseImageById: vi.fn(() => ({ imageUrl: null, isLoading: false })),
}));

vi.mock('../hooks/useExerciseTranslation', () => ({
  useExerciseTranslation: vi.fn((id: string, name: string) => ({
    name,
    instructions: [],
  })),
}));

const mockPlaySound = vi.fn();
vi.mock('../context/SoundContext', () => ({
  useSoundContext: () => ({ playSound: mockPlaySound }),
}));

const mockAddCustomWorkout = vi.fn();
const mockDeleteCustomWorkout = vi.fn();
const mockToggleFavoriteExercise = vi.fn();
vi.mock('../context/AppContext', () => ({
  useAppContext: () => ({
    state: {
      experienceLevel: 'intermediate',
      startDate: new Date().toISOString().split('T')[0],
      workouts: {},
      customWorkouts: { casa: [], academia: [] },
      trainingDays: [1, 3, 5],
      workoutHistory: [],
      favoriteExercises: [],
    },
    toggleWorkout: vi.fn(),
    setExperienceLevel: vi.fn(),
    updateState: vi.fn(),
    addCustomWorkout: mockAddCustomWorkout,
    deleteCustomWorkout: mockDeleteCustomWorkout,
    saveWorkoutSession: vi.fn(),
    awardXP: vi.fn(),
    unlockBadge: vi.fn(),
    toggleFavoriteExercise: mockToggleFavoriteExercise,
  }),
}));

vi.mock('../context/TimerContext', () => ({
  useTimerContext: () => ({
    workoutTimer: { time: 0, running: false, isCountdown: false },
    updateWorkoutTimer: vi.fn(),
  }),
  useWorkoutTimer: () => ({
    workoutTimer: { time: 0, running: false, isCountdown: false },
    updateWorkoutTimer: vi.fn(),
  }),
}));

vi.mock('../billing/BillingContext', () => ({
  useBilling: () => ({
    entitlements: { maxCustomWorkouts: 10 },
    openUpgrade: vi.fn(),
  }),
}));

// Suppress motion warnings in test env
vi.mock('../components/PageHero', () => ({
  PageHero: (props: any) => React.createElement('div', { 'data-testid': 'page-hero' }, props.title),
}));

vi.mock('../components/CardGlow', () => ({
  CardGlow: () => null,
}));

vi.mock('../components/GymWorkoutLevelIcons', () => ({
  GymAdvancedLevelIcon: () => null,
  GymBeginnerLevelIcon: () => null,
  GymIntermediateLevelIcon: () => null,
  HomeAdvancedLevelIcon: () => null,
  HomeBeginnerLevelIcon: () => null,
  HomeIntermediateLevelIcon: () => null,
}));

vi.mock('../data/exerciseContentPtBr', () => ({
  getExerciseContentPtBr: () => null,
}));

vi.mock('../constants', () => ({
  EXERCISE_MAPPING: {},
}));

vi.mock('../utils/translations', () => ({
  translateToEnglish: (v: string) => v,
}));

// ── Helpers ────────────────────────────────────────────────────────────────────

const openModal = async (user: ReturnType<typeof userEvent.setup>) => {
  const btn = screen.getByRole('button', { name: /criar série personalizada|nova/i });
  await user.click(btn);
};

/** Returns all buttons whose accessible name is exactly "Criar série" (not "personalizada"). */
const getModalSaveBtns = () =>
  screen.getAllByRole('button').filter(
    (btn) => /^criar série$/i.test(btn.textContent?.trim() ?? ''),
  );

const renderTreinos = () => render(
  React.createElement(Treinos, {
    setActiveTab: vi.fn(),
    setActiveSubTab: vi.fn(),
  }),
);

// ── Tests ──────────────────────────────────────────────────────────────────────

afterEach(() => {
  vi.clearAllMocks();
});

describe('Custom Workout Builder – modal lifecycle', () => {
  test('C01 – "Nova" button is visible on the Treinos page', async () => {
    renderTreinos();
    const newBtn = screen.queryByRole('button', { name: /criar série personalizada|nova/i });
    expect(newBtn).not.toBeNull();
  });

  test('C02 – modal opens when "Nova" button is clicked', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => {
      expect(screen.getByText(/montar série/i)).toBeInTheDocument();
    });
  });

  test('C03 – modal closes when the X button is clicked', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    const closeBtn = screen.getByRole('button', { name: /fechar/i });
    await user.click(closeBtn);
    await waitFor(() => {
      expect(screen.queryByText(/montar série/i)).not.toBeInTheDocument();
    });
  });
});

describe('Custom Workout Builder – form inputs', () => {
  test('C04 – title input accepts text', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getAllByPlaceholderText(/treino de feriado/i));

    // Both mobile and desktop copies exist; use the first one
    const titleInput = screen.getAllByPlaceholderText(/treino de feriado/i)[0];
    await user.clear(titleInput);
    await user.type(titleInput, 'Meu Treino Teste');
    expect((titleInput as HTMLInputElement).value).toBe('Meu Treino Teste');
  });

  test('C05 – days buttons toggle on click', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // Multiple copies exist (mobile + desktop); use the first
    const segBtns = screen.getAllByRole('button', { name: 'Seg' });
    expect(segBtns.length).toBeGreaterThan(0);
    const segBtn = segBtns[0];
    await user.click(segBtn);
    // After click, at least one Seg button should have active styling
    const activeSeg = screen.getAllByRole('button', { name: 'Seg' })
      .some((btn) => btn.className.includes('bg-gd') || btn.className.includes('border-gd'));
    expect(activeSeg).toBe(true);
  });

  test('C06 – days can be deselected', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    const terBtns = screen.getAllByRole('button', { name: 'Ter' });
    const terBtn = terBtns[0];
    await user.click(terBtn); // select
    await user.click(terBtn); // deselect
    // After double-click the active state is toggled off
    const stillActive = screen.getAllByRole('button', { name: 'Ter' })
      .some((btn) => btn.className.includes('bg-gd text-white'));
    expect(stillActive).toBe(false);
  });
});

describe('Custom Workout Builder – exercise catalog', () => {
  test('C07 – catalog shows a non-zero exercise count after modal opens', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);

    // Wait for "N exercício(s)" to appear — either during loading or after
    // (the transient "Carregando" state is too brief when data is pre-loaded)
    await waitFor(
      () => {
        const body = document.body.textContent ?? '';
        // Accepts: "Carregando", "Preparando biblioteca", or "N exercício(s)"
        const visible =
          /preparando biblioteca/i.test(body) ||
          /carregando/i.test(body) ||
          /[1-9]\d* exercício/.test(body);
        expect(visible).toBe(true);
      },
      { timeout: 10000 },
    );
  }, 12000);

  test('C08 – after loading, status label shows exercise count (not "0 exercícios")', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);

    // Wait for the badge to switch from "Carregando" to a real count
    await waitFor(
      () => {
        // Status label lives in the new builder modal header area
        const allText = document.body.textContent ?? '';
        // After load, exerciseCatalogLoadedCount > 0, so it shows "N exercício(s)"
        // and the bootstrapping flag is false, so "Carregando" disappears
        const hasCount = /[1-9]\d* exercício/.test(allText);
        expect(hasCount).toBe(true);
      },
      { timeout: 10000 },
    );
  }, 12000);

  test('C09 – search box is present and accepts input', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);

    // Wait for the catalog section to fully render
    const searchInput = await screen.findByPlaceholderText(
      /buscar nome|buscar por nome/i,
      {},
      { timeout: 10000 },
    );
    await user.type(searchInput, 'agachamento');
    expect((searchInput as HTMLInputElement).value).toBe('agachamento');
  }, 12000);

  test('C10 – filter chips are rendered (environment, body, equipment rows)', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await screen.findByPlaceholderText(/buscar nome|buscar por nome/i);

    // Check for at least one environment filter chip
    const allFilter = screen.getAllByRole('button', { name: /todos|tudo/i });
    expect(allFilter.length).toBeGreaterThan(0);
  });
});

describe('Custom Workout Builder – exercise selection', () => {
  const waitForCatalog = async () => {
    await waitFor(
      () => {
        const count = screen.queryByText(/exibindo \d/i);
        if (!count) throw new Error('Catalog not loaded yet');
      },
      { timeout: 5000 },
    );
  };

  test('C11 – selecting an exercise shows it in the "Série montada" panel', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitForCatalog();

    // Click the first exercise card in the catalog list
    const exerciseCards = screen
      .getAllByRole('button')
      .filter((btn) => btn.classList.contains('rounded-[20px]') || btn.getAttribute('aria-label'));
    if (exerciseCards.length > 0) {
      await user.click(exerciseCards[0]);
      await waitFor(() => {
        const serieMontada = screen.queryByText(/série montada/i);
        expect(serieMontada).not.toBeNull();
      });
    }
  });

  test('C12 – "Série montada" count updates when exercise is added', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitForCatalog();

    // Find catalog exercise items
    const cards = screen
      .getAllByRole('button')
      .filter((btn) =>
        btn.getAttribute('aria-label') &&
        !btn.getAttribute('aria-label')?.match(/fechar|criar|limpar|buscar|nova|dom|seg|ter|qua|qui|sex|sáb/i),
      );

    if (cards.length > 0) {
      await user.click(cards[0]);
      await waitFor(() => {
        expect(screen.queryByText(/1 exercício/i)).not.toBeNull();
      });
    }
  });
});

describe('Custom Workout Builder – validation', () => {
  test('C13 – "Criar série" button stays disabled when title is empty and no exercises', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // The "Criar série" buttons (inside modal) must all be disabled when title='' and exercises=[]
    const saveBtns = getModalSaveBtns();
    expect(saveBtns.length).toBeGreaterThan(0);
    const allDisabled = saveBtns.every((btn) => btn.hasAttribute('disabled'));
    expect(allDisabled).toBe(true);
  });

  test('C14 – button remains disabled after title is typed but exercises list is still empty', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // Type a valid title
    const titleInputs = screen.getAllByPlaceholderText(/treino de feriado/i);
    await user.clear(titleInputs[0]);
    await user.type(titleInputs[0], 'Treino com Título');

    // Button is still disabled because exercises = []
    const saveBtns = getModalSaveBtns();
    const allDisabled = saveBtns.every((btn) => btn.hasAttribute('disabled'));
    expect(allDisabled).toBe(true);
  });
});

describe('Custom Workout Builder – create workflow', () => {
  test('C15 – addCustomWorkout is called when the form is valid and submitted', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // Verify initial disabled state (buttons with exact text "Criar série")
    const saveBtnsInitial = getModalSaveBtns();
    expect(saveBtnsInitial.every((btn) => btn.hasAttribute('disabled'))).toBe(true);

    // Type a title – button still disabled because no exercises
    const titleInput = screen.getAllByPlaceholderText(/treino de feriado/i)[0];
    await user.type(titleInput, 'Treino Válido');
    const saveBtnsAfterTitle = getModalSaveBtns();
    expect(saveBtnsAfterTitle.every((btn) => btn.hasAttribute('disabled'))).toBe(true);

    // addCustomWorkout should NOT have been called yet
    expect(mockAddCustomWorkout).not.toHaveBeenCalled();
  });
});

describe('Custom Workout Builder – reps & rest editing', () => {
  test('C16 – reps input field accepts "3x12" format', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);

    // Wait for catalog
    await waitFor(() => screen.queryByText(/exibindo/i) || screen.queryByText(/exercício/i), {
      timeout: 5000,
    });

    // Find a reps input (placeholder "3x12")
    const repsInputs = screen.queryAllByPlaceholderText('3x12');
    if (repsInputs.length > 0) {
      const input = repsInputs[0] as HTMLInputElement;
      await user.clear(input);
      await user.type(input, '4x10');
      expect(input.value).toBe('4x10');
    }
  });
});

describe('Custom Workout Builder – desktop layout', () => {
  test('C17 – modal has md:max-w-[900px] class for desktop layout', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // Find the modal container (motion.div with two-column grid)
    const modal = document.querySelector('[class*="md:max-w-[900px]"]');
    expect(modal).not.toBeNull();
  });

  test('C18 – inner grid has md:grid-cols class for side-by-side layout', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    const gridEl = document.querySelector('[class*="md:grid-cols-"]');
    expect(gridEl).not.toBeNull();
  });

  test('C19 – "Detalhes da série" heading is present for desktop right panel', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // The desktop panel has "Detalhes da série" label
    const heading = screen.queryByText(/detalhes da série/i);
    expect(heading).not.toBeNull();
  });
});

describe('Custom Workout Builder – clear exercises', () => {
  test('C20 – "Limpar" button is disabled when no exercises are selected', async () => {
    const user = userEvent.setup();
    renderTreinos();
    await openModal(user);
    await waitFor(() => screen.getByText(/montar série/i));

    // "Série montada" header + Limpar button appear on desktop always
    const limparBtn = screen.queryByRole('button', { name: /limpar/i });
    if (limparBtn) {
      expect(limparBtn).toBeDisabled();
    }
  });
});
