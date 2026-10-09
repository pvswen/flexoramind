import { defaultState, type AppState } from '../../src/context/appState';
import { localDateKey, addCalendarDays } from '../../src/utils/dateKey';
export * from '../../src/context/appState';

const today = localDateKey();
const day = (n: number) => addCalendarDays(today, -n);
const tasks = (done: number) => Array.from({ length: 20 }, (_, i) => i < done);

export const previewState: AppState = {
  ...defaultState,
  name: 'Marina Costa', email: 'marina@exemplo.com', dob: '1994-03-12', height: 168, weight: 64, gender: 'female',
  startDate: day(11), xp: 1340, xpPhysical: 790, xpMental: 550, weightGoal: 60, hydrationGoal: 2000,
  days: { '12': { tasks: tasks(13), completed: false, mood: 4, energy: 3 }, '11': { tasks: tasks(20), completed: true, mood: 4, energy: 4 }, '10': { tasks: tasks(20), completed: true, mood: 3, energy: 3 } },
  diary: { [day(1)]: { text: 'Dia produtivo. Treinei cedo e consegui desligar as telas antes de dormir.', mood: 4, energy: 4, tags: ['Grato(a)'], wc: 13, ts: Date.now() - 86_400_000 } },
  dailyCheckins: Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map(n => [day(n), { date: day(n), mood: 3 + (n % 3), energy: 3 + (n % 2), hydration: n ? 1800 + n * 50 : 1250, sleepHours: 6.5 + (n % 3) * 0.5, sleepQuality: 3 + (n % 2), steps: n ? 4000 + n * 900 : 5400 }])),
  weightHistory: [{ date: day(30), weight: 66 }, { date: day(15), weight: 65 }, { date: day(1), weight: 64 }],
  workoutHistory: [{ id: 'w1', date: new Date(Date.now() - 86_400_000).toISOString(), workoutTitle: 'Treino A: superiores', duration: 2700, totalVolume: 4200, totalSets: 15, exercises: [] }],
  goals: [{ id: 'g1', title: 'Chegar a 60 kg', category: 'physical', targetType: 'weight', targetValue: 60, currentValue: 64, unit: 'kg', createdAt: day(20), isActive: true }, { id: 'g2', title: 'Meditar 10 minutos por dia', category: 'mental', targetType: 'meditation', targetValue: 30, currentValue: 12, unit: 'dias', createdAt: day(12), isActive: true }],
  reminders: [{ id: 'r1', time: '07:30', frequency: ['Seg', 'Qua', 'Sex'], type: 'Treino Geral', active: true }],
  supplementLogs: { [today]: [{ id: 's1', name: 'Vitamina D', dosage: '2000 UI', time: '08:00', taken: true }, { id: 's2', name: 'Creatina', dosage: '3 g', time: '12:00', taken: false }] },
  customization: { ...defaultState.customization!, unlockedBadges: ['ritmo_inicial', 'radar_emocional', 'pagina_aberta', 'primeiro_treino'] },
  streakShields: 1,
};

const noop = () => undefined;
const api = new Proxy({}, { get: () => noop });
let current: Record<string, unknown> | null = null;
export function useAppContext(): any {
  if (!current) {
    const params = new URLSearchParams(location.search);
    const theme = params.get('theme') === 'dark' ? 'dark' : 'light';
    const state = { ...previewState, settings: { ...previewState.settings, theme, animationProfile: 'off' as const, allAnimations: false } };
    current = new Proxy({
      state, user: null, isAuthReady: true, isDataLoaded: true, syncStatus: 'saved', isDeveloper: false, error: null,
      setError: noop, persistPublicState: async () => undefined, deleteAccount: async () => undefined, deactivateAccount: async () => undefined,
    }, { get: (t: any, k) => (k in t ? t[k] : (api as any)[k]) });
  }
  return current;
}
export function AppProvider({ children }: { children: React.ReactNode }) { return <>{children}</>; }
