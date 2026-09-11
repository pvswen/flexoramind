import { THEMES, type ThemeEntry, type ThemeModeColors } from '../data/themes';
import type { AppSettings, CustomizationState, CustomTheme } from '../context/appState';

export type AppearanceMode = 'light' | 'dark';
export const ESSENTIAL_THEME_IDS = ['default', 'zen', 'vidro', 'moderno', 'forest', 'solarpunk'] as const;
// Discovery and commercial access are separate: older free palettes stay free.
export const FEATURED_THEME_IDS = ['default', 'zen', 'moderno'] as const;
export const isFeaturedTheme = (id: string) => (FEATURED_THEME_IDS as readonly string[]).includes(id);
export function isEssentialTheme(id: string): boolean { return (ESSENTIAL_THEME_IDS as readonly string[]).includes(id); }
export function getTheme(id: string): ThemeEntry | undefined { return Object.hasOwn(THEMES, id) ? THEMES[id as keyof typeof THEMES] : undefined; }
type RGB = [number, number, number];
function channels(color: string): RGB | null {
  if (/^#[\da-f]{6}$/i.test(color)) return [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16)) as RGB;
  if (/^#[\da-f]{3}$/i.test(color)) return color.slice(1).split('').map(c => parseInt(c + c, 16)) as RGB;
  return null;
}
const hex = (rgb: RGB) => '#' + rgb.map(c => Math.round(c).toString(16).padStart(2, '0')).join('');
function mix(a: string, b: string, amount: number): string {
  const first = channels(a)!, second = channels(b)!;
  return hex(first.map((c, i) => c * (1 - amount) + second[i] * amount) as RGB);
}
export function contrastRatio(a: string, b: string): number {
  const luminance = (color: string) => {
    const rgb = channels(color);
    if (!rgb) return 0;
    const linear = rgb.map(v => { const n = v / 255; return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4; });
    return linear[0] * .2126 + linear[1] * .7152 + linear[2] * .0722;
  };
  const first = luminance(a), second = luminance(b);
  return (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
}
function foreground(color: string, backgrounds: string[], minimum = 4.5): string {
  const opposite = contrastRatio('#111111', backgrounds[0]) >= contrastRatio('#ffffff', backgrounds[0]) ? '#111111' : '#ffffff';
  for (let i = 0; i <= 100; i++) {
    const candidate = mix(color, opposite, i / 100);
    if (backgrounds.every(bg => contrastRatio(candidate, bg) >= minimum)) return candidate;
  }
  return opposite;
}
function solid(color: string, background: string): string | null {
  if (channels(color)) return hex(channels(color)!);
  const match = /^rgba\(\s*(\d{1,3}),\s*(\d{1,3}),\s*(\d{1,3}),\s*(0(?:\.\d+)?|1(?:\.0+)?)\s*\)$/i.exec(color);
  if (!match) return null;
  const rgb = [Number(match[1]), Number(match[2]), Number(match[3])] as RGB;
  return rgb.some(c => c > 255) ? null : mix(background, hex(rgb), Number(match[4]));
}
export function validThemeColors(colors: ThemeModeColors): boolean {
  return !!colors && [colors.primary, colors.secondary, colors.accent, colors.bg, colors.text].every(c => typeof c === 'string' && channels(c)) && typeof colors.card === 'string' && !!solid(colors.card, colors.bg);
}
export function customColors(theme: CustomTheme, mode: AppearanceMode): ThemeModeColors {
  return mode === 'dark' ? { primary: theme.primaryDark, secondary: theme.secondaryDark, accent: theme.accentDark, bg: theme.bgDark, card: theme.cardDark, text: theme.textDark } : { primary: theme.primaryLight, secondary: theme.secondaryLight, accent: theme.accentLight, bg: theme.bgLight, card: theme.cardLight, text: theme.textLight };
}
/** The first saved custom palette is included in Free; extra palettes and image backgrounds remain Pro. */
export function canUseCustomTheme(id: string, themes: CustomTheme[] | undefined, premium: boolean): boolean {
  return !!themes?.some((theme, index) => theme.id === id && (premium || index === 0));
}
export function materialStyles(blur: CustomizationState['glassBlur'] = 'soft'): Record<string, string> {
  const enabled = blur !== 'none';
  return {
    '--ui-glass-blur': enabled ? blur === 'strong' ? '24px' : '14px' : '0px',
    '--ui-material': enabled ? `color-mix(in srgb, var(--ui-surface) ${blur === 'strong' ? 82 : 92}%, transparent)` : 'var(--ui-surface)',
    '--ui-material-highlight': enabled ? 'linear-gradient(135deg, rgb(255 255 255 / .2), transparent 42%, rgb(255 255 255 / .04))' : 'linear-gradient(transparent, transparent)',
  };
}
export function safeBackgroundUrl(value: string | undefined): string {
  if (!value) return '';
  if (/^\/(?!\/)[^\s"'<>\\]*$/.test(value)) return value;
  try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function createTokens(colors: ThemeModeColors, mode: AppearanceMode) {
  const valid = validThemeColors(colors) ? colors : THEMES.default[mode];
  const background = solid(valid.bg, '#ffffff')!;
  const surface = solid(valid.card, background)!;
  const surfaces = [background, surface];
  const primary = foreground(valid.primary, surfaces);
  const textPrimary = foreground(valid.text, surfaces, 7);
  return {
    background, surface, surfaceRaised: surface, textPrimary,
    textSecondary: foreground(mix(textPrimary, background, .3), surfaces),
    border: foreground(mix(textPrimary, background, .65), surfaces, 3), borderSubtle: mix(textPrimary, background, .85),
    primary, onPrimary: contrastRatio('#ffffff', primary) >= 4.5 ? '#ffffff' : '#111111',
    secondary: foreground(valid.secondary, surfaces), accent: foreground(valid.accent, surfaces), focusRing: primary,
    success: foreground('#167047', surfaces), warning: foreground('#936000', surfaces), danger: foreground('#b42335', surfaces),
    chartSeries: [valid.primary, valid.secondary, valid.accent].map(c => foreground(c, surfaces, 3)),
  };
}
export type AppearanceTokens = ReturnType<typeof createTokens>;
export function resolveAppearance(settings: Pick<AppSettings, 'theme'>, customization: Partial<CustomizationState>, systemDark: boolean, premium: boolean) {
  const requestedId = typeof customization.themeId === 'string' ? customization.themeId : 'default';
  const override = customization.themeModes?.[requestedId];
  const mode: AppearanceMode = override === 'dark' || override === 'light' ? override : settings.theme === 'dark' || settings.theme === 'light' ? settings.theme : systemDark ? 'dark' : 'light';
  const custom = customization.customThemes?.find(t => t.id === requestedId);
  const entry = getTheme(requestedId);
  const allowed = (entry && (isEssentialTheme(requestedId) || premium)) || (custom && canUseCustomTheme(requestedId, customization.customThemes, premium));
  const colors = allowed ? custom ? customColors(custom, mode) : entry![mode] : THEMES.default[mode];
  const valid = validThemeColors(colors);
  const id = allowed && valid ? requestedId : 'default';
  const image = id === requestedId ? custom ? premium ? custom.bgImageUrl : '' : (mode === 'dark' ? entry?.bgImageDark : entry?.bgImageLight) || entry?.bgImage : '';
  return { id, requestedId, mode, fallback: id !== requestedId || !valid, tokens: createTokens(colors, mode), backgroundUrl: customization.showThemeBackground ? safeBackgroundUrl(image) : '' };
}
export function tokenStyles(tokens: AppearanceTokens): Record<string, string> {
  return Object.fromEntries(Object.entries(tokens).filter(([, v]) => typeof v === 'string').map(([key, value]) => [`--ui-${key.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}`, value as string]));
}
