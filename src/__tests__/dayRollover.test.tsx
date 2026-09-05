import { act, renderHook } from '@testing-library/react';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
const saveCheckin = vi.fn();
vi.mock('../context/AppContext', () => ({ useAppContext: () => ({
  state: { dailyCheckins: { '2026-09-04': { steps: 17 }, '2026-09-05': { steps: 3 } }, settings: { stepTrackingBackgroundMode: 'pause' } }, saveCheckin,
}) }));
import { useDeviceSteps } from '../hooks/useDeviceSteps';
beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 8, 4, 23, 59, 59)); saveCheckin.mockClear(); });
afterEach(() => vi.useRealTimers());
it('persists the old day and restores the new day at midnight', async () => {
  const hook = renderHook(() => useDeviceSteps());
  expect(hook.result.current.steps).toBe(17);
  await act(async () => { await vi.advanceTimersByTimeAsync(1100); });
  expect(saveCheckin).toHaveBeenCalledWith({ date: '2026-09-04', steps: 17 });
  expect(hook.result.current.steps).toBe(3);
  hook.unmount();
});
