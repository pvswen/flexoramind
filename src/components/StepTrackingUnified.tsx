import React from 'react';
import { cn, glassCardClass } from '../lib/utils';
import { Play, RotateCcw, Square } from 'lucide-react';
import { StepTracker, type StepTrackerHandle } from './StepTracker';
import { StepRouteMap, type StepRouteMapHandle } from './StepRouteMap';

export const StepTrackingUnified = React.memo(() => {
  const stepTrackerRef = React.useRef<StepTrackerHandle>(null);
  const routeMapRef = React.useRef<StepRouteMapHandle>(null);

  const [isStarting, setIsStarting] = React.useState(false);
  const [isStopping, setIsStopping] = React.useState(false);
  const [isStepTracking, setIsStepTracking] = React.useState(false);
  const [isRouteTracking, setIsRouteTracking] = React.useState(false);
  const [statusText, setStatusText] = React.useState('Inicie para rastrear passos e rota juntos.');

  const isRunning = isStepTracking || isRouteTracking;
  const isBusy = isStarting || isStopping;

  const startAll = React.useCallback(async () => {
    if (isBusy) return;
    setIsStarting(true);
    setStatusText('Iniciando atividade...');
    try {
      const [stepResult, routeResult] = await Promise.allSettled([
        stepTrackerRef.current?.startTracking?.() ?? Promise.resolve(false),
        routeMapRef.current?.startTracking?.() ?? Promise.resolve(false),
      ]);

      const stepOk = stepResult.status === 'fulfilled' ? stepResult.value : false;
      const routeOk = routeResult.status === 'fulfilled' ? routeResult.value : false;

      if (stepOk && routeOk) {
        setStatusText('Atividade em andamento.');
      } else if (stepOk && !routeOk) {
        setStatusText('Passos iniciados. O GPS segue tentando estabilizar.');
      } else if (!stepOk && routeOk) {
        setStatusText('Rota iniciada. Verifique permissao de movimento para passos.');
      } else {
        setStatusText('Nao foi possivel iniciar atividade. Verifique permissoes de movimento e localizacao.');
      }
    } finally {
      setIsStarting(false);
    }
  }, [isBusy]);

  const stopAll = React.useCallback(async () => {
    if (isBusy) return;
    setIsStopping(true);
    setStatusText('Pausando atividade...');
    try {
      await Promise.allSettled([
        Promise.resolve(stepTrackerRef.current?.stopTracking?.('Rastreamento pausado pelo controle unificado.')),
        routeMapRef.current?.stopTracking?.() ?? Promise.resolve(),
      ]);
      setStatusText('Atividade pausada.');
    } finally {
      setIsStopping(false);
    }
  }, [isBusy]);

  const resetAll = React.useCallback(async () => {
    if (isBusy) return;
    await Promise.allSettled([
      Promise.resolve(stepTrackerRef.current?.reset?.()),
      routeMapRef.current?.resetRoute?.() ?? Promise.resolve(),
    ]);
    setStatusText('Contagem e rota reiniciadas.');
  }, [isBusy]);

  return (
    <section className={cn(glassCardClass, 'p-5 md:p-6 space-y-6')}>
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          {!isRunning ? (
            <button
              onClick={() => void startAll()}
              disabled={isBusy}
              className="px-4 py-2 bg-gd text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-90 disabled:opacity-60"
            >
              <Play size={16} />
              {isStarting ? 'Iniciando...' : 'Iniciar atividade'}
            </button>
          ) : (
            <button
              onClick={() => void stopAll()}
              disabled={isBusy}
              className="px-4 py-2 bg-gm text-white rounded-xl text-sm font-bold flex items-center gap-2 hover:opacity-90 disabled:opacity-60"
            >
              <Square size={14} />
              {isStopping ? 'Parando...' : 'Parar atividade'}
            </button>
          )}
          <button
            onClick={() => void resetAll()}
            disabled={isBusy}
            className="px-4 py-2 bg-cd text-gr border border-gl/10 rounded-xl text-sm font-bold hover:bg-gp disabled:opacity-60 flex items-center gap-2"
          >
            <RotateCcw size={16} />
            Limpar atividade
          </button>
        </div>
        <p className="text-xs font-semibold text-gr">{statusText}</p>
      </div>

      <StepTracker
        ref={stepTrackerRef}
        embedded
        hideControls
        onTrackingChange={setIsStepTracking}
      />
      <div className="h-px bg-gl/10" />
      <StepRouteMap
        ref={routeMapRef}
        embedded
        hideControls
        onTrackingChange={setIsRouteTracking}
      />
    </section>
  );
});
