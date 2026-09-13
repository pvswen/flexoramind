import { describe, expect, it } from 'vitest';
import {
  normalizeHex,
  getLuminance,
  getContrastRatio,
  evaluateContrast,
  HARMONIC_PRESETS,
} from '../utils/themeContrast';

describe('themeContrast utilities', () => {
  it('normalizes 3-char and 6-char hex strings properly', () => {
    expect(normalizeHex('#fff')).toBe('ffffff');
    expect(normalizeHex('000')).toBe('000000');
    expect(normalizeHex('#2563eb')).toBe('2563eb');
    expect(normalizeHex('12345')).toBe('123450');
  });

  it('calculates relative luminance correctly for pure black and pure white', () => {
    expect(getLuminance('#000000')).toBe(0);
    expect(getLuminance('#ffffff')).toBe(1);
  });

  it('calculates maximum contrast ratio (21:1) between pure black and pure white', () => {
    const ratio = getContrastRatio('#ffffff', '#000000');
    expect(ratio).toBe(21);
  });

  it('calculates 1:1 contrast ratio between identical colors', () => {
    const ratio = getContrastRatio('#2563eb', '#2563eb');
    expect(ratio).toBe(1);
  });

  it('evaluates contrast score as AAA when ratio >= 7', () => {
    const result = evaluateContrast('#ffffff', '#000000');
    expect(result.score).toBe('AAA');
    expect(result.isAccessible).toBe(true);
    expect(result.ratio).toBe(21);
  });

  it('evaluates contrast score as poor when ratio < 3', () => {
    const result = evaluateContrast('#ffffff', '#e2e8f0');
    expect(result.score).toBe('poor');
    expect(result.isAccessible).toBe(false);
  });

  it('contains harmonic presets with valid hex colors and both light and dark definitions', () => {
    expect(HARMONIC_PRESETS.length).toBeGreaterThanOrEqual(4);
    HARMONIC_PRESETS.forEach((preset) => {
      expect(preset.name).toBeTruthy();
      expect(preset.emoji).toBeTruthy();
      expect(preset.primaryLight).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(preset.primaryDark).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(preset.textLight).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(preset.textDark).toMatch(/^#[0-9A-Fa-f]{6}$/);

      // Verify that all default presets pass WCAG AA (>= 4.5:1)
      const lightEval = evaluateContrast(preset.textLight, preset.bgLight);
      expect(lightEval.ratio).toBeGreaterThanOrEqual(4.5);

      const darkEval = evaluateContrast(preset.textDark, preset.bgDark);
      expect(darkEval.ratio).toBeGreaterThanOrEqual(4.5);
    });
  });
});
