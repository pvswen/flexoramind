import { describe, expect, it } from 'vitest';
import { THEMES } from '../data/themes';
import { contrastRatio, createTokens, ESSENTIAL_THEME_IDS, resolveAppearance, safeBackgroundUrl } from '../theme/appearance';
import { appearancePatch } from '../theme/preferences';
import { applyStateChanges, diffState } from '../services/statePatch';
import { buildHydratedState } from '../context/profileCache';
import type { CustomTheme } from '../context/appState';

describe('appearance v2', () => {
  it('keeps every existing palette and six free essentials', () => {
    expect(Object.keys(THEMES)).toHaveLength(27);
    expect(new Set(Object.values(THEMES).map(t => t.id)).size).toBe(27);
    expect(ESSENTIAL_THEME_IDS).toHaveLength(6);
  });
  for (const theme of Object.values(THEMES)) for (const mode of ['light', 'dark'] as const) {
    it(`${theme.id}/${mode}: readable text, controls and semantic colors`, () => {
      const tokens = createTokens(theme[mode], mode);
      for (const background of [tokens.background, tokens.surface]) {
        for (const foreground of [tokens.textPrimary, tokens.textSecondary, tokens.primary, tokens.secondary, tokens.accent, tokens.success, tokens.warning, tokens.danger]) expect(contrastRatio(foreground, background)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(tokens.border, background)).toBeGreaterThanOrEqual(3);
      }
      expect(contrastRatio(tokens.primary, tokens.onPrimary)).toBeGreaterThanOrEqual(4.5);
    });
  }
  it('responds to system changes without writing preferences', () => {
    const customization = { themeId: 'zen' };
    expect(resolveAppearance({ theme: 'system' }, customization, false, false).mode).toBe('light');
    expect(resolveAppearance({ theme: 'system' }, customization, true, false).mode).toBe('dark');
    expect(customization).toEqual({ themeId: 'zen' });
  });
  it('honors legacy overrides until an explicit global mode selection', () => {
    expect(resolveAppearance({ theme: 'light' }, { themeId: 'zen', themeModes: { zen: 'dark' } }, false, false).mode).toBe('dark');
    expect(appearancePatch({ themeId: 'forest' }).customization).toEqual({ themeId: 'forest' });
    expect(appearancePatch({ mode: 'system' })).toEqual({ settings: { theme: 'system' }, customization: { themeModes: {} } });
  });
  it('falls back for inaccessible and prototype IDs without granting access', () => {
    for (const id of ['y2k', 'missing', 'constructor', '__proto__']) expect(resolveAppearance({ theme: 'dark' }, { themeId: id }, false, false).id).toBe('default');
    expect(resolveAppearance({ theme: 'dark' }, { themeId: 'y2k' }, false, true).id).toBe('y2k');
  });
  it('updates edited custom colors with the same ID, but validates bad data', () => {
    const theme: CustomTheme = { id: 'custom_test', name: 'Teste', createdAt: '', primaryLight: '#2563eb', secondaryLight: '#167047', accentLight: '#936000', bgLight: '#ffffff', cardLight: '#ffffff', textLight: '#111111', primaryDark: '#82bcff', secondaryDark: '#8ecfab', accentDark: '#ffd166', bgDark: '#111111', cardDark: '#222222', textDark: '#ffffff' };
    const first = resolveAppearance({ theme: 'light' }, { themeId: theme.id, customThemes: [theme] }, false, true);
    const second = resolveAppearance({ theme: 'light' }, { themeId: theme.id, customThemes: [{ ...theme, primaryLight: '#b42335' }] }, false, true);
    expect(first.tokens.primary).not.toBe(second.tokens.primary);
    expect(resolveAppearance({ theme: 'light' }, { themeId: theme.id, customThemes: [{ ...theme, primaryLight: 'red; display:none' }] }, false, true).id).toBe('default');
  });
  it('keeps legacy reward data outside appearance writes', () => {
    const before = buildHydratedState({ customization: { themeId: 'default', activeBadge: 'old', unlockedBadges: ['old'] } as never });
    const next = { ...before, customization: { ...before.customization, ...appearancePatch({ themeId: 'zen' }).customization } };
    const changes = diffState(before as unknown as Record<string, unknown>, next as unknown as Record<string, unknown>);
    expect(changes).toEqual([{ path: ['customization', 'themeId'], value: 'zen' }]);
    expect(applyStateChanges(before as unknown as Record<string, unknown>, changes).customization).toMatchObject({ activeBadge: 'old', unlockedBadges: ['old'] });
  });
  it('rejects executable and unsafe background URLs', () => {
    for (const url of ['javascript:alert(1)', 'data:image/svg+xml,x', '//other.example/x', 'http://example.test/a', '/bad";color:red']) expect(safeBackgroundUrl(url)).toBe('');
    expect(safeBackgroundUrl('/themes/zen.webp')).toBe('/themes/zen.webp');
  });
});
