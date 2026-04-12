import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check, Eye, Image, Layers, Moon, Palette, Plus, Sparkles, Sun, Trash2, Wand2, Crown, Pencil,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme, CustomizationState } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { THEMES } from '../constants';
import CriadorTemas from '../components/CriadorTemas';
import { deleteThemeBackground } from '../services/themeStorage';

type ThemeAppearance = 'light' | 'dark';
type ThemeGroupKey = 'essential' | 'signature';
type ThemeFilter = 'all' | 'essential' | 'signature' | 'has-bg';
type ThemeColors = {
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  card: string;
  text: string;
};

type ThemeDefinition = {
  id: string;
  name: string;
  light: ThemeColors;
  dark: ThemeColors;
  bgImage?: string;
  bgImageLight?: string;
  bgImageDark?: string;
};

function mapCustomThemeColors(theme: CustomTheme, appearance: ThemeAppearance): ThemeColors {
  return appearance === 'dark'
    ? {
        primary: theme.primaryDark,
        secondary: theme.secondaryDark,
        accent: theme.accentDark,
        bg: theme.bgDark,
        card: theme.cardDark,
        text: theme.textDark,
      }
    : {
        primary: theme.primaryLight,
        secondary: theme.secondaryLight,
        accent: theme.accentLight,
        bg: theme.bgLight,
        card: theme.cardLight,
        text: theme.textLight,
      };
}

const THEME_INFO: Record<string, { summary: string; tone: string; group: ThemeGroupKey }> = {
  default: { summary: 'Base limpa e estável para qualquer tela do app.', tone: 'Padrão', group: 'essential' },
  zen: { summary: 'Calmo, orgânico e com ritmo visual suave.', tone: 'Sereno', group: 'essential' },
  vidro: { summary: 'Leveza translúcida com contraste controlado.', tone: 'Aéreo', group: 'essential' },
  moderno: { summary: 'Editorial neutro, focado em leitura e hierarquia.', tone: 'Editorial', group: 'essential' },
  forest: { summary: 'Natural sem pesar a interface.', tone: 'Orgânico', group: 'essential' },
  solarpunk: { summary: 'Quente e otimista, com boa clareza visual.', tone: 'Solar', group: 'essential' },
  'frutiger-aero': { summary: 'Nostalgia glossy em uma versão mais contida.', tone: 'Glossy', group: 'signature' },
  y2k: { summary: 'Digital e expressivo, mas sem neon agressivo.', tone: 'Orbital', group: 'signature' },
  minimalist: { summary: 'Monocromático e direto, com contraste seco.', tone: 'Monolito', group: 'signature' },
  dreamcore: { summary: 'Etéreo e lilás, preservando legibilidade.', tone: 'Neblina', group: 'signature' },
  gotico: { summary: 'Escuro e refinado, com leitura preservada.', tone: 'Noir', group: 'signature' },
  cartoon: { summary: 'Colorido e vivo, sem quebrar a hierarquia.', tone: 'Pop', group: 'signature' },
  retro: { summary: 'Vapor e sunset em uma paleta menos cansativa.', tone: 'Cassete', group: 'signature' },
  'cyber-samurai': { summary: 'Tecnológico e sóbrio, sem excesso de ruído.', tone: 'Katana', group: 'signature' },
  'deep-sea': { summary: 'Azuis profundos com contraste respirável.', tone: 'Oceânico', group: 'signature' },
  ocean: { summary: 'Tonalidades oceânicas com clareza e abertura.', tone: 'Oceano', group: 'signature' },
  sunset: { summary: 'Quente e vibrante, com o calor do pôr do sol.', tone: 'Crepúsculo', group: 'signature' },
  berry: { summary: 'Roxo e rosa intensos, cheios de vitalidade.', tone: 'Baga', group: 'signature' },
  gold: { summary: 'Âmbar e laranja em uma paleta rica e quente.', tone: 'Ouro', group: 'signature' },
  ice: { summary: 'Azul gelo com toque de índigo, fresco e limpo.', tone: 'Gelo', group: 'signature' },
  neon: { summary: 'Verde e ciano radiantes para uma interface viva.', tone: 'Neon', group: 'signature' },
  cyber: { summary: 'Fuschia e roxo intensos, estética cyberpunk.', tone: 'Cyber', group: 'signature' },
  sakura: { summary: 'Rosa delicado inspirado nas flores de cerejeira.', tone: 'Sakura', group: 'signature' },
  lava: { summary: 'Vermelho e roxo em uma paleta de alta tensão.', tone: 'Lava', group: 'signature' },
  matrix: { summary: 'Verde terminal com profundidade e imersão.', tone: 'Matrix', group: 'signature' },
  void: { summary: 'Índigo profundo, introspectivo e elegante.', tone: 'Vazio', group: 'signature' },
  carbon: { summary: 'Cinza sóbrio para quem prefere menos distrações.', tone: 'Carbono', group: 'signature' },
};

const THEME_GROUPS: Array<{ key: ThemeGroupKey; title: string; description: string }> = [
  {
    key: 'essential',
    title: 'Uso Diário',
    description: 'Paletas seguras para leitura longa, painéis densos e navegação recorrente.',
  },
  {
    key: 'signature',
    title: 'Assinaturas',
    description: 'Variações com mais personalidade, mas já recalibradas para não degradar a interface.',
  },
];

// Module-level constant — stable reference, no re-creation on renders
const DARK_TONE_IDS = new Set([
  'gotico', 'cyber-samurai', 'deep-sea', 'matrix', 'void', 'carbon', 'cyber', 'neon', 'lava', 'minimalist',
]);

function SegmentedButton({
  active,
  onClick,
  children,
  className,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'inline-flex items-center justify-center rounded-[18px] px-3 py-2 text-[11px] font-bold transition-all duration-200',
        active
          ? 'bg-gd text-white shadow-[0_12px_24px_rgba(37,99,235,0.22)]'
          : 'text-gr hover:bg-white/70 hover:text-dk dark:text-white/55 dark:hover:bg-white/[0.06] dark:hover:text-white',
        disabled && 'cursor-not-allowed opacity-45 hover:bg-transparent hover:text-gr dark:hover:text-white/55',
        className,
      )}
    >
      {children}
    </button>
  );
}

function ThemeMiniPreview({ colors, active }: { colors: ThemeColors; active: boolean }) {
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-[24px] border p-3 transition-all duration-200',
        active ? 'shadow-[0_18px_34px_rgba(15,23,42,0.12)]' : 'shadow-[0_12px_26px_rgba(15,23,42,0.08)]',
      )}
      style={{
        background: `linear-gradient(160deg, ${colors.bg} 0%, ${colors.card} 100%)`,
        borderColor: `${colors.primary}22`,
      }}
    >
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors.primary }} />
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors.secondary }} />
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />
      </div>

      <div className="mt-3 grid grid-cols-[1.25fr_0.75fr] gap-2">
        <div
          className="rounded-[18px] border p-3"
          style={{
            backgroundColor: colors.card,
            borderColor: `${colors.text}10`,
          }}
        >
          <div className="h-2 w-16 rounded-full" style={{ backgroundColor: `${colors.text}22` }} />
          <div className="mt-2 h-2 w-24 rounded-full" style={{ backgroundColor: `${colors.text}14` }} />
          <div className="mt-4 h-9 rounded-[14px]" style={{ backgroundColor: colors.primary }} />
        </div>
        <div className="space-y-2">
          <div
            className="rounded-[18px] border p-3"
            style={{
              backgroundColor: colors.card,
              borderColor: `${colors.text}10`,
            }}
          >
            <div className="h-2 w-8 rounded-full" style={{ backgroundColor: `${colors.text}18` }} />
            <div className="mt-3 h-6 rounded-[12px]" style={{ backgroundColor: `${colors.secondary}30` }} />
          </div>
          <div className="flex gap-2">
            <div className="h-3 flex-1 rounded-full" style={{ backgroundColor: colors.secondary }} />
            <div className="h-3 w-8 rounded-full" style={{ backgroundColor: colors.accent }} />
          </div>
        </div>
      </div>
    </div>
  );
}

function AtmosphereOptionCard({
  icon: Icon,
  title,
  description,
  badge,
  children,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  badge?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-[26px] border border-black/6 bg-white/72 p-4 shadow-[0_16px_34px_rgba(15,23,42,0.08)] dark:border-white/8 dark:bg-white/[0.04] dark:shadow-[0_18px_38px_rgba(0,0,0,0.16)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gd/10 text-gd">
            <Icon size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-base font-black tracking-tight text-dk dark:text-white">{title}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">{description}</p>
          </div>
        </div>

        {badge && (
          <span className="shrink-0 rounded-full border border-black/8 bg-black/[0.03] px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-dk dark:border-white/10 dark:bg-white/[0.04] dark:text-white/70">
            {badge}
          </span>
        )}
      </div>

      <div className="mt-4">{children}</div>
    </div>
  );
}

const ThemeAppIcon = React.memo<{
  theme: ThemeDefinition;
  isActive: boolean;
  appearance: ThemeAppearance;
  colors: ThemeColors;
  onSelect: (id: string) => void;
  onKeyDown: (event: React.KeyboardEvent, id: string) => void;
  onSetMode: (id: string, mode: ThemeAppearance) => void;
}>(function ThemeAppIcon({ theme, isActive, appearance, colors, onSelect, onKeyDown, onSetMode }) {
  const backgroundAvailable = !!(theme.bgImageLight || theme.bgImageDark || (theme.bgImage && theme.bgImage.length > 0));

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      onClick={() => onSelect(theme.id)}
      onKeyDown={(event) => onKeyDown(event, theme.id)}
      className="group flex w-[72px] shrink-0 cursor-pointer flex-col items-center gap-2 focus-visible:outline-none"
    >
      <div className="relative">
        {/* "App icon" squircle container */}
        <div
          className={cn(
            'relative flex h-[72px] w-[72px] flex-col overflow-hidden rounded-[22px] border p-2.5 transition-[transform,box-shadow,border-color,background-color] duration-150 will-change-transform group-hover:-translate-y-1 group-active:scale-95',
            isActive
              ? 'border-gd ring-2 ring-gd ring-offset-2 ring-offset-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] dark:ring-offset-slate-950'
              : 'border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.06)] dark:border-black/20 dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),0_4px_12px_rgba(0,0,0,0.2)]',
          )}
          style={{
            background: `linear-gradient(145deg, ${colors.primary}, ${colors.bg})`,
          }}
        >
          {/* Fake UI mockup inside the icon */}
          <div className="mx-auto mb-1.5 h-1.5 w-7 shrink-0 rounded-full bg-white/40 mix-blend-overlay" />
          <div className="grid flex-1 grid-cols-2 gap-1.5">
            <div className="rounded-md bg-white/20 mix-blend-overlay" />
            <div className="rounded-md bg-white/20 mix-blend-overlay" />
            <div className="rounded-md bg-white/20 mix-blend-overlay" />
            <div className="rounded-md bg-white/20 mix-blend-overlay" />
          </div>

          {/* Background image indicator */}
          {backgroundAvailable && (
            <div className="absolute right-1 top-1 text-white/50 mix-blend-overlay">
              <Image size={11} strokeWidth={2.5} />
            </div>
          )}
        </div>
      </div>

      {/* Theme title */}
      <div className="flex w-full flex-col items-center gap-1.5">
        <span
          className={cn(
            'w-full truncate text-center text-[10px] font-bold transition-colors',
            isActive ? 'text-gd' : 'text-gr group-hover:text-dk dark:text-white/60 dark:group-hover:text-white',
          )}
        >
          {theme.name}
        </span>

        {/* Active theme appearance toggles */}
        {isActive && theme.id !== 'default' && (
          <div
            className="flex items-center gap-0.5 rounded-full border border-black/8 bg-black/[0.03] p-0.5 dark:border-white/10 dark:bg-white/[0.05]"
            onClick={(event) => event.stopPropagation()}
          >
            {(['light', 'dark'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => onSetMode(theme.id, mode)}
                className={cn(
                  'flex h-5 w-5 items-center justify-center rounded-full transition-[background-color,color,box-shadow] duration-150',
                  appearance === mode
                    ? 'bg-gd text-white shadow-sm'
                    : 'text-gr hover:text-dk dark:text-white/55 dark:hover:text-white',
                )}
              >
                {mode === 'light' ? <Sun size={10} strokeWidth={2.5} /> : <Moon size={10} strokeWidth={2.5} />}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
});

export default function Customizacao() {
  const { state, updateCustomization, persistPublicState, user } = useAppContext();
  const { playSound } = useSoundContext();
  const currentThemeId = state.customization?.themeId || 'default';

  // ── Custom theme creator modal state ────────────────────────────────────────
  const [criadorOpen, setCriadorOpen] = useState(false);
  const [editingCustomTheme, setEditingCustomTheme] = useState<CustomTheme | null>(null);
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>('all');
  const customThemes = state.customization?.customThemes || [];
  const themeModes = state.customization?.themeModes || {};
  const bgOpacityDraftRef = useRef<number>(state.customization?.bgOpacity ?? 0.18);

  useEffect(() => {
    bgOpacityDraftRef.current = state.customization?.bgOpacity ?? 0.18;
  }, [state.customization?.bgOpacity]);

  const persistCustomizationPatch = useCallback((patch: Partial<CustomizationState>) => {
    void persistPublicState({ customization: patch });
  }, [persistPublicState]);

  const syncCustomization = useCallback((
    patch: Partial<CustomizationState>,
    options?: { persist?: boolean },
  ) => {
    updateCustomization(patch);
    if (options?.persist === false) return;
    persistCustomizationPatch(patch);
  }, [updateCustomization, persistCustomizationPatch]);

  const openCriador = useCallback((theme?: CustomTheme) => {
    setEditingCustomTheme(theme ?? null);
    setCriadorOpen(true);
  }, []);

  const closeCriador = useCallback(() => {
    setCriadorOpen(false);
    setEditingCustomTheme(null);
  }, []);

  const applyCustomTheme = useCallback((theme: CustomTheme) => {
    playSound('UI');
    syncCustomization({ themeId: theme.id as any });
  }, [playSound, syncCustomization]);

  const deleteCustomTheme = useCallback(async (theme: CustomTheme) => {
    playSound('UI');
    const updated = customThemes.filter((t) => t.id !== theme.id);
    const nextThemeId = currentThemeId === theme.id ? 'default' : currentThemeId;
    syncCustomization({ customThemes: updated, themeId: nextThemeId as any });
    if (user?.uid && theme.bgImageUrl) {
      deleteThemeBackground(user.uid, theme.id).catch(() => {});
    }
  }, [playSound, customThemes, currentThemeId, syncCustomization, user?.uid]);

  const systemAppearance = (state.settings?.theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : (state.settings?.theme || 'light')) as ThemeAppearance;

  const themes = useMemo(
    () => Object.values(THEMES) as ThemeDefinition[],
    [],
  );

  const activeCustomTheme = useMemo(
    () => customThemes.find((theme) => theme.id === currentThemeId),
    [customThemes, currentThemeId],
  );
  const activeThemeBase = ((THEMES as Record<string, ThemeDefinition>)[currentThemeId] || THEMES.default) as ThemeDefinition;
  const activeAppearance = (themeModes[currentThemeId] || systemAppearance) as ThemeAppearance;
  const activeColors = useMemo(
    () => (activeCustomTheme ? mapCustomThemeColors(activeCustomTheme, activeAppearance) : (activeThemeBase[activeAppearance] || THEMES.default.light)),
    [activeCustomTheme, activeAppearance, activeThemeBase],
  );
  const activeBackground = useMemo(() => {
    if (activeCustomTheme?.bgImageUrl) return activeCustomTheme.bgImageUrl;
    return activeAppearance === 'dark'
      ? (activeThemeBase.bgImageDark || activeThemeBase.bgImage)
      : (activeThemeBase.bgImageLight || activeThemeBase.bgImage);
  }, [activeCustomTheme, activeAppearance, activeThemeBase]);
  const hasActiveBackground = !!activeBackground;
  const activeThemeName = activeCustomTheme?.name || activeThemeBase.name;
  const activeThemeSummary = activeCustomTheme
    ? 'Paleta personalizada criada por voce.'
    : THEME_INFO[currentThemeId]?.summary;
  const activeThemeTone = activeCustomTheme ? 'Personalizado' : (THEME_INFO[currentThemeId]?.tone || 'Padrao');

  const backgroundEnabled = state.customization?.showThemeBackground === true;
  const currentBackgroundOpacity = Math.round(Math.min(1, Math.max(0, state.customization?.bgOpacity ?? 0.18)) * 100);
  const currentGlassBlur = state.customization?.glassBlur || 'soft';
  const currentBlurLabel = currentGlassBlur === 'none' ? 'Seco' : currentGlassBlur === 'strong' ? 'Forte' : 'Suave';

  const displayedThemes = useMemo(() => {
    const hasBg = (theme: ThemeDefinition) =>
      !!(theme.bgImageLight || theme.bgImageDark || (theme.bgImage && theme.bgImage.length > 0));

    return themes.filter((theme) => {
      switch (themeFilter) {
        case 'all': return true;
        case 'essential': return (THEME_INFO[theme.id]?.group || 'signature') === 'essential';
        case 'signature': return (THEME_INFO[theme.id]?.group || 'signature') === 'signature';
        case 'has-bg': return hasBg(theme);
        default: return true;
      }
    });
  }, [themes, themeFilter]);

  const selectTheme = useCallback((selectedThemeId: string) => {
    playSound('UI');
    syncCustomization({ themeId: selectedThemeId as any });
  }, [playSound, syncCustomization]);

  const handleThemeCardKeyDown = useCallback((
    event: React.KeyboardEvent<HTMLDivElement>,
    selectedThemeId: string,
  ) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    selectTheme(selectedThemeId);
  }, [selectTheme]);

  const setThemeMode = useCallback((selectedThemeId: string, appearance: ThemeAppearance) => {
    playSound('UI');
    syncCustomization({
      themeModes: {
        ...themeModes,
        [selectedThemeId]: appearance,
      },
    });
  }, [playSound, syncCustomization, themeModes]);

  const handleBackgroundOpacityChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const nextOpacity = Math.min(1, Math.max(0, Number(event.target.value) / 100));
    bgOpacityDraftRef.current = nextOpacity;
    syncCustomization({ bgOpacity: nextOpacity }, { persist: false });
  }, [syncCustomization]);

  const commitBackgroundOpacity = useCallback(() => {
    persistCustomizationPatch({ bgOpacity: bgOpacityDraftRef.current });
  }, [persistCustomizationPatch]);

  const handleBackgroundOpacityKeyUp = useCallback((event: React.KeyboardEvent<HTMLInputElement>) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
      commitBackgroundOpacity();
    }
  }, [commitBackgroundOpacity]);

  const renderedThemeIcons = useMemo(() => displayedThemes.map((theme) => {
    const appearance = (themeModes[theme.id] || systemAppearance) as ThemeAppearance;
    const colors = theme[appearance] || THEMES.default.light;
    const isActive = currentThemeId === theme.id;

    return (
      <ThemeAppIcon
        key={theme.id}
        theme={theme}
        isActive={isActive}
        appearance={appearance}
        colors={colors}
        onSelect={selectTheme}
        onKeyDown={handleThemeCardKeyDown}
        onSetMode={setThemeMode}
      />
    );
  }), [displayedThemes, themeModes, systemAppearance, currentThemeId, selectTheme, handleThemeCardKeyDown, setThemeMode]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-24"
    >
      {/* ── Active Theme Hero Card ─────────────────────────────────────────── */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.03 }}
        className="overflow-hidden rounded-[28px] border border-black/6 bg-white/80 shadow-[0_18px_44px_rgba(15,23,42,0.09)] dark:border-white/8 dark:bg-white/[0.04]"
      >
        {/* Gradient accent stripe */}
        <div
          className="h-1 w-full"
          style={{ background: `linear-gradient(90deg, ${activeColors.primary}, ${activeColors.secondary}, ${activeColors.accent})` }}
        />

        <div className="p-5 sm:p-6">
          {/* Row: label + badges */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-gd/22 bg-gd/7 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[0.22em] text-gd">
              <Palette size={11} />
              Coleção Visual
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {hasActiveBackground && backgroundEnabled && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-black/8 bg-black/[0.03] px-2.5 py-1 text-[10px] font-semibold text-dk dark:border-white/10 dark:bg-white/[0.05] dark:text-white/75">
                  <Eye size={11} />
                  Fundo ligado
                </div>
              )}
              <div className="inline-flex items-center gap-1.5 rounded-full border border-black/8 bg-black/[0.03] px-2.5 py-1 text-[10px] font-semibold text-dk dark:border-white/10 dark:bg-white/[0.05] dark:text-white/75">
                <Sparkles size={11} />
                {activeThemeTone}
              </div>
            </div>
          </div>

          {/* Active theme preview */}
          <div className="mt-5">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/35">Tema ativo</p>
                <h2 className="mt-0.5 text-xl font-black leading-tight text-dk dark:text-white">{activeThemeName}</h2>
                {activeThemeSummary && (
                  <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">
                    {activeThemeSummary}
                  </p>
                )}
              </div>

              {currentThemeId !== 'default' && (
                <div className="inline-flex shrink-0 rounded-full border border-black/8 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.04]">
                  {(['light', 'dark'] as const).map((mode) => {
                    const isActive = activeAppearance === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setThemeMode(currentThemeId, mode)}
                        className={cn(
                          'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-bold transition-colors',
                          isActive
                            ? 'bg-gd text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]'
                            : 'text-gr hover:text-dk dark:text-white/55 dark:hover:text-white',
                        )}
                      >
                        {mode === 'light' ? <Sun size={11} /> : <Moon size={11} />}
                        {mode === 'light' ? 'Claro' : 'Escuro'}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <ThemeMiniPreview colors={activeColors} active />
          </div>
        </div>
      </motion.section>

      {/* ── Filter chips ─────────────────────────────────────────────────────── */}
      <div className="space-y-2">
        <p className="px-0.5 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/35">Filtrar por</p>
        <div className="flex flex-wrap items-center gap-2">
          {([
            { key: 'all',       label: 'Todos' },
            { key: 'essential', label: 'Uso Diário' },
            { key: 'signature', label: 'Assinaturas' },
            { key: 'has-bg',    label: 'Com Fundo' },
          ] as { key: ThemeFilter; label: string }[]).map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setThemeFilter(f.key)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-[color,background-color,border-color,transform,box-shadow] duration-150 active:scale-[0.96]',
                themeFilter === f.key
                  ? 'border-gd bg-gd text-white shadow-[0_6px_16px_rgba(37,99,235,0.28)]'
                  : 'border-black/8 bg-white/70 text-gr dark:border-white/10 dark:bg-white/[0.05] dark:text-white/55 hover:border-gd/30 hover:text-dk dark:hover:text-white',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.08 }}
        className="space-y-4"
      >
        <div className="flex flex-wrap items-start gap-x-4 gap-y-6">
          {renderedThemeIcons}
        </div>
      </motion.section>

      {/* Configurações de Tema */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.16 }}
        className="space-y-3"
      >
        <div className="px-1">
          <h2 className="text-lg font-black tracking-tight text-dk dark:text-white">Configurações de Tema</h2>
        </div>

        <div className="space-y-3">
          <AtmosphereOptionCard
            icon={Image}
            title="Imagem de fundo"
            description={hasActiveBackground ? 'Este tema tem uma imagem de fundo personalizada.' : 'Este tema não tem imagem de fundo.'}
            badge={backgroundEnabled && hasActiveBackground ? 'Ligado' : 'Desligado'}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!hasActiveBackground}
                onClick={() => { playSound('UI'); syncCustomization({ showThemeBackground: !backgroundEnabled }); }}
                className={cn(
                  'w-12 h-6 rounded-full transition-colors relative shrink-0',
                  backgroundEnabled && hasActiveBackground ? 'bg-gd' : 'bg-black/10 dark:bg-white/10',
                  !hasActiveBackground && 'opacity-40 cursor-not-allowed',
                )}
              >
                <div className={cn(
                  'w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow',
                  backgroundEnabled && hasActiveBackground ? 'translate-x-[26px]' : 'translate-x-[3px]',
                )} />
              </button>
              {!hasActiveBackground && (
                <p className="text-[11px] text-gr dark:text-white/40">Nenhuma imagem disponível para este tema.</p>
              )}
            </div>
          </AtmosphereOptionCard>

          <AtmosphereOptionCard
            icon={Layers}
            title="Intensidade do fundo"
            description="Controla a opacidade da imagem de fundo."
            badge={`${currentBackgroundOpacity}%`}
          >
            <div className="space-y-2">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={currentBackgroundOpacity}
                disabled={!backgroundEnabled || !hasActiveBackground}
                className={cn(
                  'w-full accent-gd',
                  (!backgroundEnabled || !hasActiveBackground) && 'opacity-40 cursor-not-allowed',
                )}
                onChange={handleBackgroundOpacityChange}
                onMouseUp={commitBackgroundOpacity}
                onTouchEnd={commitBackgroundOpacity}
                onKeyUp={handleBackgroundOpacityKeyUp}
              />
              <div className="flex justify-between text-[10px] font-bold text-gr/60 dark:text-white/30">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          </AtmosphereOptionCard>

          <AtmosphereOptionCard
            icon={Wand2}
            title="Profundidade dos cards"
            description="Define o desfoque dos painéis de vidro."
            badge={currentBlurLabel}
          >
            <div className="flex items-center gap-0.5 rounded-[18px] border border-black/6 bg-white/78 p-1 dark:border-white/8 dark:bg-white/[0.04]">
              {([
                { value: 'none', label: 'Seco' },
                { value: 'soft', label: 'Suave' },
                { value: 'strong', label: 'Forte' },
              ] as const).map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => { playSound('UI'); syncCustomization({ glassBlur: value }); }}
                  className={cn(
                    'flex-1 rounded-[14px] py-2 text-[11px] font-bold transition-[background-color,color,box-shadow] duration-150',
                    currentGlassBlur === value
                      ? 'bg-gd text-white shadow-[0_12px_24px_rgba(37,99,235,0.22)]'
                      : 'text-gr hover:text-dk dark:text-white/55 dark:hover:text-white',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          </AtmosphereOptionCard>
        </div>
      </motion.section>

      {/* Meus Temas — user custom themes */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.20 }}
        className="space-y-3"
      >
        <div className="px-1 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black tracking-tight text-dk dark:text-white">Meus Temas</h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/8 px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.18em] text-amber-600 dark:border-amber-400/30 dark:text-amber-400">
                <Crown size={9} />
                Função Paga em Breve
              </span>
            </div>
            <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">
              Crie paletas com as suas cores e imagens de fundo exclusivas.
            </p>
          </div>
        </div>

        {/* Existing custom themes list */}
        {customThemes.length > 0 && (
          <div className="grid gap-3 lg:grid-cols-2">
            {customThemes.map((theme) => {
              const isActive = currentThemeId === theme.id;
              const appearance = (themeModes[theme.id] || systemAppearance) as ThemeAppearance;
              const colors = mapCustomThemeColors(theme, appearance);

              return (
                <div
                  key={theme.id}
                  className={cn(
                    'rounded-[28px] border p-4 transition-all duration-200',
                    isActive
                      ? 'border-gd bg-gd/[0.08] shadow-[0_20px_44px_rgba(37,99,235,0.14)]'
                      : 'border-black/6 bg-white/75 dark:border-white/8 dark:bg-white/[0.04]',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-dk dark:text-white">{theme.name}</h3>
                        {theme.bgImageUrl && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-black/8 px-2 py-0.5 text-[9px] font-bold text-gr dark:border-white/10 dark:text-white/45">
                            <Image size={9} />
                            Fundo
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-gr dark:text-white/50">
                        Criado em {new Date(theme.createdAt).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {isActive && (
                        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gd text-white shadow-[0_8px_18px_rgba(37,99,235,0.28)]">
                          <Check size={13} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Mini color preview */}
                  <div className="mt-3">
                    <ThemeMiniPreview colors={colors} active={isActive} />
                  </div>

                  {/* Action buttons */}
                  <div className="mt-3 flex items-center gap-2">
                    {!isActive && (
                      <button
                        type="button"
                        onClick={() => applyCustomTheme(theme)}
                        className="flex-1 rounded-[16px] bg-gd py-2 text-[12px] font-black text-white shadow-[0_8px_18px_rgba(37,99,235,0.22)] transition-all hover:shadow-[0_10px_22px_rgba(37,99,235,0.30)] active:scale-[0.98]"
                      >
                        Aplicar
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openCriador(theme)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] border border-black/8 bg-black/[0.03] text-gr transition-colors hover:bg-black/[0.07] dark:border-white/10 dark:bg-white/[0.04] dark:text-white/60 dark:hover:bg-white/[0.08]"
                      title="Editar"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteCustomTheme(theme)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[14px] border border-red-200/60 bg-red-50/60 text-red-400 transition-colors hover:bg-red-100 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400/80 dark:hover:bg-red-900/20"
                      title="Excluir"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Create button */}
        <button
          type="button"
          onClick={() => openCriador()}
          className="flex w-full items-center justify-center gap-2 rounded-[24px] border border-dashed border-gd/30 bg-gd/[0.04] py-4 text-sm font-black text-gd transition-all hover:border-gd/50 hover:bg-gd/[0.08] active:scale-[0.99]"
        >
          <Plus size={16} />
          Criar Novo Tema
        </button>
      </motion.section>

      {/* Criador de Temas modal */}
      {criadorOpen && (
        <CriadorTemas
          editingTheme={editingCustomTheme}
          onClose={closeCriador}
        />
      )}

    </motion.div>
  );
}


