import React, { createContext, useContext, useMemo } from 'react';
import { useDeviceSteps, type UseDeviceStepsApi } from '../hooks/useDeviceSteps';

const StepsContext = createContext<UseDeviceStepsApi | undefined>(undefined);

/**
 * Contador de passos no nível do app: sair da tela Passos não para mais a contagem
 * nem perde os passos ainda não salvos (B22, M5).
 */
export function StepsProvider({ children }: { children: React.ReactNode }) {
  const api = useDeviceSteps();
  const { isTracking, steps, statusText, isMobileWeb, startTracking, stopTracking, resetSteps } = api;
  const value = useMemo<UseDeviceStepsApi>(
    () => ({ isTracking, steps, statusText, isMobileWeb, startTracking, stopTracking, resetSteps }),
    [isTracking, steps, statusText, isMobileWeb, startTracking, stopTracking, resetSteps],
  );
  return <StepsContext.Provider value={value}>{children}</StepsContext.Provider>;
}

export function useSteps(): UseDeviceStepsApi {
  const context = useContext(StepsContext);
  if (!context) throw new Error('useSteps must be used within StepsProvider');
  return context;
}
