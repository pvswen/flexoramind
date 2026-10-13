import { Footprints, Pause, Play, Square, Timer, Wind } from 'lucide-react';
import { useSteps } from '../context/StepsContext';
import { usePomodoro, useSelfCareTimer } from '../context/TimerContext';

function formatClock(seconds: number) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Barra fixa com o Pomodoro e a meditação em andamento, visível nas outras telas (M7).
 * Antes o timer seguia rodando sem nenhum sinal fora da Rotina e da Meditação.
 */
export function ActiveTimersBar({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
  const { pomodoro, updatePomodoro } = usePomodoro();
  const { selfCareTimer, updateSelfCareTimer } = useSelfCareTimer();
  const { isTracking, steps, stopTracking } = useSteps();
  const showSteps = isTracking && activeTab !== 'passos';

  // Pausado no meio de um bloco com tarefa também aparece, para poder continuar daqui.
  const showPomodoro = (pomodoro.running || (!!pomodoro.taskName && pomodoro.phase === 'focus' && pomodoro.time > 0)) && activeTab !== 'checklist';
  const showMeditation = selfCareTimer.running && activeTab !== 'meditacao';
  if (!showPomodoro && !showMeditation && !showSteps) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-x-3 z-[105] mx-auto flex max-w-lg flex-col gap-2 min-[1180px]:inset-x-auto min-[1180px]:right-6 min-[1180px]:bottom-6 min-[1180px]:w-[340px] ${activeTab === 'passos' ? 'bottom-[calc(env(safe-area-inset-bottom)+160px)]' : 'bottom-[calc(env(safe-area-inset-bottom)+92px)]'}`}
      aria-label="Timers em andamento"
    >
      {showPomodoro && (
        <div role="status" className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-black/8 bg-sb/95 px-3 py-2 shadow-lg backdrop-blur dark:border-white/10">
          <Timer size={18} className="shrink-0 text-gd" aria-hidden="true" />
          <button type="button" onClick={() => setActiveTab('checklist')} className="min-w-0 flex-1 text-left">
            <span className="block text-xs font-bold text-gr dark:text-white/60">{pomodoro.phase === 'focus' ? 'Foco' : 'Pausa'}{pomodoro.taskName ? ` · ${pomodoro.taskName}` : ''}</span>
            <span className="block font-mono text-base font-bold tabular-nums text-dk dark:text-white">{formatClock(pomodoro.time)}</span>
          </button>
          <button
            type="button"
            onClick={() => updatePomodoro({ running: !pomodoro.running })}
            aria-label={pomodoro.running ? 'Pausar Pomodoro' : 'Continuar Pomodoro'}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gd text-white"
          >
            {pomodoro.running ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          </button>
        </div>
      )}
      {showSteps && (
        <div role="status" className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-black/8 bg-sb/95 px-3 py-2 shadow-lg backdrop-blur dark:border-white/10">
          <Footprints size={18} className="shrink-0 text-gd" aria-hidden="true" />
          <button type="button" onClick={() => setActiveTab('passos')} className="min-w-0 flex-1 text-left">
            <span className="block text-xs font-bold text-gr dark:text-white/60">Contando passos</span>
            <span className="block font-mono text-base font-bold tabular-nums text-dk dark:text-white">{steps.toLocaleString('pt-BR')}</span>
          </button>
          <button
            type="button"
            onClick={() => stopTracking()}
            aria-label="Parar contagem de passos"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-700 text-white"
          >
            <Square size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {showMeditation && (
        <div role="status" className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-black/8 bg-sb/95 px-3 py-2 shadow-lg backdrop-blur dark:border-white/10">
          <Wind size={18} className="shrink-0 text-gd" aria-hidden="true" />
          <button type="button" onClick={() => setActiveTab('meditacao')} className="min-w-0 flex-1 text-left">
            <span className="block text-xs font-bold text-gr dark:text-white/60">Meditação</span>
            <span className="block font-mono text-base font-bold tabular-nums text-dk dark:text-white">{formatClock(selfCareTimer.time)}</span>
          </button>
          <button
            type="button"
            onClick={() => updateSelfCareTimer({ running: false })}
            aria-label="Pausar meditação"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gd text-white"
          >
            <Pause size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
