import { beforeEach, expect, it, vi } from 'vitest';
const mocks = vi.hoisted(() => ({ get: vi.fn(), remove: vi.fn() }));
vi.mock('../firebase', () => ({ db: {} }));
vi.mock('firebase/firestore', () => ({ doc: vi.fn(), getDocFromServer: mocks.get }));
vi.mock('../services/themeStorage', () => ({ deleteThemeBackground: mocks.remove }));
import { cleanupRetiredThemeBackgrounds, retireThemeBackground } from '../services/themeBackgroundCleanup';
import type { CustomTheme } from '../context/appState';
const theme = { id: 'custom_test', bgStorageId: 'image_old', bgImageUrl: 'https://example.test/old' } as CustomTheme;
beforeEach(() => { localStorage.clear(); vi.clearAllMocks(); Object.defineProperty(navigator, 'onLine', { configurable: true, value: true }); });
it('never deletes a background still referenced by the server', async () => {
  retireThemeBackground('user', theme);
  mocks.get.mockResolvedValue({ exists: () => true, data: () => ({ customization: { customThemes: [theme] } }) });
  await cleanupRetiredThemeBackgrounds('user');
  expect(mocks.remove).not.toHaveBeenCalled();
});
it('deletes only the retired object after metadata confirmation', async () => {
  retireThemeBackground('user', theme);
  mocks.get.mockResolvedValue({ exists: () => true, data: () => ({ customization: { customThemes: [{ ...theme, bgStorageId: 'image_new', bgImageUrl: 'https://example.test/new' }] } }) });
  await cleanupRetiredThemeBackgrounds('user');
  expect(mocks.remove).toHaveBeenCalledWith('user', 'image_old');
  await cleanupRetiredThemeBackgrounds('user');
  expect(mocks.remove).toHaveBeenCalledTimes(1);
});
it('keeps failed cleanup for retry, isolated by user', async () => {
  retireThemeBackground('user', theme);
  mocks.get.mockRejectedValue(new Error('offline'));
  await cleanupRetiredThemeBackgrounds('user');
  expect(JSON.parse(localStorage.getItem('flexoramind:theme-cleanup:user')!)).toHaveLength(1);
  await cleanupRetiredThemeBackgrounds('other');
  expect(mocks.remove).not.toHaveBeenCalled();
});
