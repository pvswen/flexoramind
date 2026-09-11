import { act, cleanup, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NAV_ITEMS, PRIMARY_NAV_IDS, navigationArea, resolveNavigationId } from '../data/core/nav-items';
import { defaultState, type AppState, type WorkoutSession } from '../context/appState';
import { useActivityActions } from '../context/activityActions';
import { useGamificationActions } from '../context/gamificationActions';
import { Sidebar } from '../components/Sidebar';
import { AreaNavigation } from '../components/AreaNavigation';
import { Checklist } from '../pages/Checklist';

const toggleTask = vi.fn();
vi.mock('../billing/BillingContext', () => ({ useBilling: () => ({ entitlements: { maxAdvancedReminders: 2 }, openUpgrade: vi.fn() }) }));
vi.mock('../context/AppContext', () => ({ useAppContext: () => ({ state: { ...defaultState, startDate: '2026-09-07' }, toggleTask }) }));
vi.mock('../hooks/useLocalDateKey', () => ({ useLocalDateKey: () => '2026-09-07' }));
afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe('Part 1 navigation contract', () => {
  it('has exactly four primary destinations and no standalone rewards or sharing', () => {
    expect(PRIMARY_NAV_IDS).toEqual(['dashboard', 'checklist', 'biblioteca', 'evolucao']);
    expect(new Set(NAV_ITEMS.map(item => item.id)).size).toBe(NAV_ITEMS.length);
    expect(NAV_ITEMS.some(item => ['xp', 'desafios', 'compartilhar'].includes(item.id))).toBe(false);
  });
  it.each([['xp', 'evolucao'], ['desafios', 'evolucao'], ['hoje', 'dashboard'], ['rotina', 'checklist'], ['compartilhar', 'compartilhar'], ['invalid', 'dashboard'], ['__proto__', 'dashboard']])('resolves saved shortcut %s to %s', (id, expected) => {
    expect(resolveNavigationId(id)).toBe(expected);
  });
  it.each([['semana', 'checklist'], ['metas', 'checklist'], ['calendario', 'checklist'], ['treinos', 'biblioteca'], ['saude', 'biblioteca'], ['mental', 'dashboard'], ['diario', 'dashboard'], ['compartilhar', 'evolucao'], ['xp', 'evolucao'], ['config', 'conta']])('highlights the parent of %s', (id, area) => {
    expect(navigationArea(id)).toBe(area);
  });
  it('keeps all four mobile destinations accessible even with a collapsed sidebar', () => {
    const navigate = vi.fn();
    render(<Sidebar activeTab="saude" setActiveTab={navigate} isCollapsed toggleSidebar={vi.fn()} />);
    const nav = screen.getByRole('navigation', { name: 'Navegação mobile' });
    expect(within(nav).getAllByRole('button')).toHaveLength(4);
    expect(within(nav).getByRole('button', { name: 'Biblioteca' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(within(nav).getByRole('button', { name: 'Evolução' }));
    expect(navigate).toHaveBeenCalledWith('evolucao');
  });
  it('exposes routine views without duplicating primary navigation', () => {
    const navigate = vi.fn();
    render(<AreaNavigation activeTab="semana" navigate={navigate} />);
    expect(screen.getByRole('button', { name: 'Semana' })).toHaveAttribute('aria-current', 'page');
    fireEvent.click(screen.getByRole('button', { name: 'Metas' }));
    expect(navigate).toHaveBeenCalledWith('metas');
  });
  it('keeps legacy checklist indexes and delegates only the task change', () => {
    render(<Checklist />);
    fireEvent.click(screen.getByText('Lista de autocuidado anterior'));
    fireEvent.click(screen.getAllByRole('checkbox')[0]);
    expect(toggleTask).toHaveBeenCalledExactlyOnceWith(1, 0);
    expect(screen.queryByText(/ganhe.*XP|Pomodoro|Missões/i)).not.toBeInTheDocument();
  });
});

describe('Activities preserve saved rewards without granting more', () => {
  const legacy = (): AppState => ({ ...defaultState, xp: 2100, xpPhysical: 1200, xpMental: 900, streakShields: 2, challenges: { legacy: true }, dailyMissions: { date: '2026-09-06', completedIds: ['legacy'] } });
  it('saves a workout without modifying legacy fields or existing history', () => {
    let state = legacy();
    const setter = (update: React.SetStateAction<AppState>) => { state = typeof update === 'function' ? update(state) : update; };
    const { result } = renderHook(() => useActivityActions(setter));
    const session: WorkoutSession = { id: 'test', date: '2026-09-07', workoutTitle: 'Alongamento', duration: 5, totalVolume: 0, totalSets: 1, exercises: [] };
    act(() => result.current.saveWorkoutSession(session));
    expect(state.workoutHistory).toEqual([session]);
    const { workoutHistory, ...rest } = state;
    const { workoutHistory: previousHistory, ...previous } = legacy();
    expect(rest).toEqual(previous);
  });
  it('completes a goal without rewards and exposes no mission/shield actions', () => {
    let state = legacy();
    const setter = (update: React.SetStateAction<AppState>) => { state = typeof update === 'function' ? update(state) : update; };
    const { result } = renderHook(() => useGamificationActions(setter));
    expect(result.current).not.toHaveProperty('completeDailyMission');
    expect(result.current).not.toHaveProperty('awardStreakShield');
    act(() => result.current.addGoal({ title: 'Pausas', category: 'mental', targetType: 'custom', targetValue: 3, currentValue: 0, unit: 'pausas', isActive: true }));
    act(() => result.current.updateGoalProgress(state.goals![0].id, 3));
    expect(state.goals![0].completedAt).toBeTruthy();
    expect(state).toMatchObject({ xp: 2100, xpPhysical: 1200, xpMental: 900, streakShields: 2, challenges: { legacy: true } });
  });
});
