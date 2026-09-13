import { deleteThemeBackground } from '../services/themeStorage';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import {
 Check, Monitor, Moon, Plus, Sun, Trash2, Wand2, Crown, Pencil, Loader2, Sparkles,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { pageTransition, panelTransition } from '../lib/motion';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme, CustomizationState } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { THEMES } from '../constants';
import CriadorTemas from '../components/CriadorTemas';
import { useBilling } from '../billing/BillingContext';
import { triggerHaptic } from '../utils/haptic';

type ThemeAppearance = 'light' | 'dark';
type ThemeGroupKey = 'essential' | 'signature';
type ThemeFilter = 'all' | 'essential' | 'dark' | 'creative' | 'custom';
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
 title: 'Premium',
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
 : 'text-gr hover:bg-white/70 hover:text-dk dark:text-white/55 dark:hover:bg-white/6 dark:hover:text-white',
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
        'relative overflow-hidden rounded-[26px] border p-4 transition-all duration-300',
        active ? 'shadow-[0_20px_40px_rgba(15,23,42,0.12)]' : 'shadow-[0_12px_26px_rgba(15,23,42,0.08)]',
      )}
      style={{
        background: `linear-gradient(160deg, ${colors.bg} 0%, ${colors.card} 100%)`,
        borderColor: `${colors.primary}33`,
      }}
    >
      {/* Top simulated status & dots */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: colors.primary }} />
          <span className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: colors.secondary }} />
          <span className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10" style={{ backgroundColor: colors.accent }} />
        </div>
        <span
          className="text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full"
          style={{ backgroundColor: `${colors.primary}18`, color: colors.primary }}
        >
          Flexora UI
        </span>
      </div>

      {/* Simulated mini dashboard interface */}
      <div className="mt-3.5 grid grid-cols-[1.3fr_0.9fr] gap-2.5">
        {/* Left Card: Routine progress */}
        <div
          className="rounded-[18px] border p-3.5 flex flex-col justify-between"
          style={{
            backgroundColor: colors.card,
            borderColor: `${colors.text}12`,
          }}
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="h-2.5 w-16 rounded-full" style={{ backgroundColor: `${colors.text}30` }} />
              <div className="h-2 w-7 rounded-full" style={{ backgroundColor: `${colors.accent}60` }} />
            </div>
            <div className="mt-2 h-2 w-24 rounded-full" style={{ backgroundColor: `${colors.text}18` }} />
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="h-2 w-full rounded-full overflow-hidden" style={{ backgroundColor: `${colors.primary}18` }}>
              <div className="h-full rounded-full w-3/4" style={{ backgroundColor: colors.primary }} />
            </div>
            <div className="flex items-center justify-between text-[9px] font-bold" style={{ color: colors.text }}>
              <span className="opacity-60">Rotina diária</span>
              <span style={{ color: colors.primary }}>75%</span>
            </div>
          </div>
        </div>

        {/* Right Column: Mini Metric & Quick Button */}
        <div className="space-y-2 flex flex-col justify-between">
          <div
            className="rounded-[18px] border p-3"
            style={{
              backgroundColor: colors.card,
              borderColor: `${colors.text}12`,
            }}
          >
            <div className="h-2 w-10 rounded-full" style={{ backgroundColor: `${colors.text}25` }} />
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-sm font-black" style={{ color: colors.secondary }}>
                2.450
              </span>
              <span className="text-[9px] opacity-60" style={{ color: colors.text }}>
                kcal
              </span>
            </div>
            <div className="mt-2 h-1.5 w-full rounded-full" style={{ backgroundColor: `${colors.secondary}25` }}>
              <div className="h-full rounded-full w-1/2" style={{ backgroundColor: colors.secondary }} />
            </div>
          </div>

          <div
            className="rounded-[14px] py-2 px-2.5 text-center text-[10px] font-black shadow-xs flex items-center justify-center gap-1"
            style={{
              backgroundColor: colors.accent,
              color: '#FFFFFF',
            }}
          >
            <span>Concluir</span>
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
    <div className="rounded-[26px] border border-black/6 bg-white/72 p-4 shadow-[0_16px_34px_rgba(15,23,42,0.08)] dark:border-white/8 dark:bg-white/4 dark:shadow-[0_18px_38px_rgba(0,0,0,0.16)]">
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
          <span className="shrink-0 rounded-full border border-black/8 bg-black/3 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-dk dark:border-white/10 dark:bg-white/4 dark:text-white/70">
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
}>(function ThemeAppIcon({ theme, isActive, appearance: _appearance, colors, onSelect, onKeyDown }) {
  const tone = THEME_INFO[theme.id]?.tone;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={isActive ? 'true' : 'false'}
      onClick={() => onSelect(theme.id)}
      onKeyDown={(event) => onKeyDown(event, theme.id)}
      className="group flex w-[76px] shrink-0 cursor-pointer flex-col items-center gap-1.5 focus-visible:outline-none"
    >
      <div className="relative">
        {/* "App icon" squircle container with realistic mini-mockup */}
        <div
          className={cn(
            'relative flex h-[76px] w-[76px] flex-col justify-between overflow-hidden rounded-[22px] border p-2 transition-[transform,box-shadow,border-color,background-color] duration-200 will-change-transform group-hover:-translate-y-1 group-active:scale-95 select-none',
            isActive
              ? 'border-white/20 ring-2 ring-gd ring-offset-2 ring-offset-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] dark:ring-offset-slate-950'
              : 'border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.06),0_4px_12px_rgba(0,0,0,0.2)]',
          )}
          style={{
            background: `linear-gradient(145deg, ${colors.bg}, ${colors.card})`,
            borderColor: `${colors.primary}40`,
          }}
        >
          {/* Mini simulated header bar */}
          <div className="flex items-center justify-between px-0.5">
            <div className="h-1.5 w-5 rounded-full" style={{ backgroundColor: colors.primary }} />
            <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
          </div>

          {/* Mini simulated progress card */}
          <div
            className="rounded-[10px] p-1.5 border"
            style={{
              backgroundColor: colors.card,
              borderColor: `${colors.text}12`,
            }}
          >
            <div className="h-1 w-6 rounded-full" style={{ backgroundColor: `${colors.text}30` }} />
            <div className="mt-1 h-1 w-full rounded-full" style={{ backgroundColor: `${colors.primary}25` }}>
              <div className="h-full rounded-full w-2/3" style={{ backgroundColor: colors.primary }} />
            </div>
          </div>

          {/* Mini bottom simulated action pill */}
          <div className="flex items-center gap-1 px-0.5">
            <div className="h-1 flex-1 rounded-full" style={{ backgroundColor: colors.secondary }} />
            <div className="h-1 w-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />
          </div>
        </div>

        {/* Active check badge */}
        {isActive && (
          <div className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gd shadow-[0_2px_8px_rgba(37,99,235,0.45)]">
            <Check size={9} strokeWidth={3} className="text-white" />
          </div>
        )}
      </div>

      {/* Theme title */}
      <span
        className={cn(
          'w-full truncate text-center text-[10.5px] font-bold transition-colors leading-tight',
          isActive ? 'text-gd' : 'text-dk dark:text-white/80 group-hover:text-gd',
        )}
      >
        {theme.name}
      </span>
      {tone && (
        <span className="text-[9px] font-medium text-gr dark:text-white/40 -mt-1 leading-none truncate max-w-full">
          {tone}
        </span>
      )}
    </div>
  );
});

export default function Customizacao() {
 const { state, updateCustomization, persistPublicState, user, setError } = useAppContext();
 const { playSound } = useSoundContext();
 const { entitlements, openUpgrade } = useBilling();
 const currentThemeId = state.customization?.themeId || 'default';
 const [isChangingTheme, setIsChangingTheme] = useState(false);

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
 if (!theme && customThemes.length >= entitlements.maxCustomThemes) {
 openUpgrade('custom_themes', 'customizacao');
 return;
 }
 setEditingCustomTheme(theme ?? null);
 setCriadorOpen(true);
 }, [customThemes.length, entitlements.maxCustomThemes, openUpgrade]);

 const closeCriador = useCallback(() => {
 setCriadorOpen(false);
 setEditingCustomTheme(null);
 }, []);

 const applyCustomTheme = useCallback((theme: CustomTheme) => {
 // Verificar se usuário FREE tenta aplicar tema criado (apenas PRO pode aplicar temas personalizados)
 if (!entitlements.premiumThemes) {
 openUpgrade('premium_themes', 'customizacao');
 return;
 }
 triggerHaptic('medium');
 playSound('UI');
 setIsChangingTheme(true);
 setTimeout(() => {
 syncCustomization({ themeId: theme.id as any });
 setTimeout(() => setIsChangingTheme(false), 200);
 }, 150);
 }, [playSound, syncCustomization, entitlements.premiumThemes, openUpgrade]);

 const deleteCustomTheme = useCallback(async (theme: CustomTheme) => {
 playSound('UI');
 if (user?.uid && theme.bgImageUrl) {
   try { await deleteThemeBackground(user.uid, theme.id); }
   catch { setError('Não foi possível remover a imagem. Tente excluir o tema novamente.'); return; }
 }
 const updated = customThemes.filter((t) => t.id !== theme.id);
 const nextThemeId = currentThemeId === theme.id ? 'default' : currentThemeId;
 syncCustomization({ customThemes: updated, themeId: nextThemeId as any });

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
 ? 'Paleta personalizada criada por você.'
 : THEME_INFO[currentThemeId]?.summary;
 const backgroundEnabled = state.customization?.showThemeBackground === true;
 const currentBackgroundOpacity = Math.round(Math.min(1, Math.max(0, state.customization?.bgOpacity ?? 0.18)) * 100);
 const currentGlassBlur = state.customization?.glassBlur || 'soft';
 const currentBlurLabel = currentGlassBlur === 'none' ? 'Seco' : currentGlassBlur === 'strong' ? 'Forte' : 'Suave';

 const displayedThemes = useMemo(() => {
 return themes.filter((theme) => {
 switch (themeFilter) {
 case 'all': return true;
 case 'essential': return (THEME_INFO[theme.id]?.group || 'signature') === 'essential';
 case 'dark': return DARK_TONE_IDS.has(theme.id);
 case 'creative': return (THEME_INFO[theme.id]?.group || 'signature') !== 'essential' && !DARK_TONE_IDS.has(theme.id);
 case 'custom': return false;
 default: return true;
 }
 });
 }, [themes, themeFilter]);

 const selectTheme = useCallback((selectedThemeId: string) => {
 if ((THEME_INFO[selectedThemeId]?.group || 'signature') === 'signature' && !entitlements.premiumThemes) {
 openUpgrade('premium_themes', 'customizacao');
 return;
 }
 triggerHaptic('medium');
 playSound('UI');
 setIsChangingTheme(true);
 setTimeout(() => {
 syncCustomization({ themeId: selectedThemeId as any });
 setTimeout(() => setIsChangingTheme(false), 200);
 }, 150);
 }, [entitlements.premiumThemes, openUpgrade, playSound, syncCustomization]);

 const handleThemeCardKeyDown = useCallback((
 event: React.KeyboardEvent,
 selectedThemeId: string,
 ) => {
 if (event.target !== event.currentTarget) return;
 if (event.key !== 'Enter' && event.key !== ' ') return;
 event.preventDefault();
 selectTheme(selectedThemeId);
 }, [selectTheme]);

 const setThemeMode = useCallback((selectedThemeId: string, appearance: ThemeAppearance | 'system') => {
 playSound('UI');
 if (appearance === 'system') {
 const next = { ...themeModes };
 delete next[selectedThemeId];
 syncCustomization({ themeModes: next });
 } else {
 syncCustomization({
 themeModes: {
 ...themeModes,
 [selectedThemeId]: appearance,
 },
 });
 }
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
 />
 );
 }), [displayedThemes, themeModes, systemAppearance, currentThemeId, selectTheme, handleThemeCardKeyDown]);

 return (
 <motion.div
 initial={{ opacity: 0, y: 10 }}
 animate={{ opacity: 1, y: 0 }}
 transition={pageTransition}
 className="app-page-spacing app-page-stack will-change-transform"
 >
 {/* ── Active Theme Hero Card ─────────────────────────────────────────── */}
 <motion.section
 initial={{ opacity: 0, y: 8 }}
 animate={{ opacity: 1, y: 0 }}
 transition={{ ...panelTransition, delay: 0.08 }}
 className="overflow-hidden rounded-[28px] border border-black/6 bg-white/80 shadow-[0_18px_44px_rgba(15,23,42,0.09)] dark:border-white/8 dark:bg-white/4 will-change-transform"
 >
 {/* Gradient accent stripe */}
 <div
 className="h-1 w-full"
 style={{ background: `linear-gradient(90deg, ${activeColors.primary}, ${activeColors.secondary}, ${activeColors.accent})` }}
 />

 <div className="p-5">
 {/* Active theme preview */}
 <div>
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


 </div>

 <ThemeMiniPreview colors={activeColors} active />

 {currentThemeId !== 'default' && (
 <div className="mt-5 flex w-full rounded-full border border-black/8 bg-black/3 p-1 dark:border-white/10 dark:bg-white/4">
 {(['system', 'light', 'dark'] as const).map((mode) => {
 const isActive = mode === 'system'
 ? !themeModes[currentThemeId]
 : themeModes[currentThemeId] === mode;
 return (
 <button
 key={mode}
 type="button"
 onClick={() => setThemeMode(currentThemeId, mode)}
 className={cn(
 'flex-1 flex items-center justify-center gap-1.5 rounded-full py-2 text-[11px] font-bold transition-[color,background-color,box-shadow]',
 isActive
 ? 'bg-gd text-white shadow-[0_4px_12px_rgba(37,99,235,0.28)]'
 : 'text-gr hover:text-dk dark:text-white/55 dark:hover:text-white',
 )}
 >
 {mode === 'light' && <Sun size={12} />}
 {mode === 'dark' && <Moon size={12} />}
 {mode === 'system' && <Monitor size={12} />}
 {mode === 'light' ? 'Claro' : mode === 'dark' ? 'Escuro' : 'Sistema'}
 </button>
 );
 })}
 </div>
 )}
 </div>
 </div>
 </motion.section>

  {/* ── Filter chips ─────────────────────────────────────────────────────── */}
  <div className="space-y-2">
  <p className="px-0.5 text-[10px] font-black uppercase tracking-[0.18em] text-gr dark:text-white/35">Filtrar por estilo</p>
  <div className="flex flex-wrap items-center gap-2">
  {([
  { key: 'all', label: '🌟 Todos' },
  { key: 'essential', label: '🌿 Uso Diário' },
  { key: 'dark', label: '🌙 Dark & Minimal' },
  { key: 'creative', label: '🎨 Criativos & Pop' },
  { key: 'custom', label: `🛠️ Meus Temas${customThemes.length ? ` (${customThemes.length})` : ''}` },
  ] as { key: ThemeFilter; label: string }[]).map((f) => (
  <button
  key={f.key}
  type="button"
  onClick={() => {
    triggerHaptic('light');
    setThemeFilter(f.key);
  }}
  className={cn(
  'rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-[color,background-color,border-color,transform,box-shadow] duration-200 active:scale-95 select-none',
  themeFilter === f.key
  ? 'border-gd bg-gd text-white shadow-[0_6px_16px_rgba(37,99,235,0.28)]'
  : 'border-black/8 bg-white/70 text-gr dark:border-white/10 dark:bg-white/5 dark:text-white/55 hover:border-gd/30 hover:text-dk dark:hover:text-white',
  )}
  >
  {f.label}
  </button>
  ))}
  </div>
  </div>

  <motion.section
  initial={{ opacity: 0, y: 8 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ ...panelTransition, delay: 0.06 }}
  className="space-y-4 will-change-transform"
  >
  {/* Grid de temas */}
  {themeFilter === 'custom' ? (
    customThemes.length > 0 ? (
      <div className="flex flex-wrap justify-center items-start gap-x-4 gap-y-6">
        {customThemes.map((theme) => {
          const isActive = currentThemeId === theme.id;
          const appearance = (themeModes[theme.id] || systemAppearance) as ThemeAppearance;
          const colors = mapCustomThemeColors(theme, appearance);

          return (
            <div key={theme.id} className="flex w-[76px] shrink-0 flex-col items-center gap-1.5">
              <div className="relative">
                <div
                  role="button"
                  tabIndex={0}
                  aria-label={`Aplicar tema ${theme.name}`}
                  aria-pressed={isActive ? 'true' : 'false'}
                  onClick={() => applyCustomTheme(theme)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyCustomTheme(theme); } }}
                  className={cn(
                    'relative flex h-[76px] w-[76px] cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border p-2 transition-[transform,box-shadow,border-color,background-color] duration-200 will-change-transform hover:-translate-y-1 active:scale-95 select-none',
                    isActive
                      ? 'border-white/20 ring-2 ring-gd ring-offset-2 ring-offset-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] dark:ring-offset-slate-950'
                      : 'border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.06)]',
                  )}
                  style={{
                    background: `linear-gradient(145deg, ${colors.bg}, ${colors.card})`,
                    borderColor: `${colors.primary}40`,
                  }}
                >
                  <div className="flex items-center justify-between px-0.5">
                    <div className="h-1.5 w-5 rounded-full" style={{ backgroundColor: colors.primary }} />
                    <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                  </div>
                  <div
                    className="rounded-[10px] p-1.5 border"
                    style={{ backgroundColor: colors.card, borderColor: `${colors.text}12` }}
                  >
                    <div className="h-1 w-6 rounded-full" style={{ backgroundColor: `${colors.text}30` }} />
                    <div className="mt-1 h-1 w-full rounded-full" style={{ backgroundColor: `${colors.primary}25` }}>
                      <div className="h-full rounded-full w-2/3" style={{ backgroundColor: colors.primary }} />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-0.5">
                    <div className="h-1 flex-1 rounded-full" style={{ backgroundColor: colors.secondary }} />
                    <div className="h-1 w-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />
                  </div>
                </div>

                {isActive && (
                  <div className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gd shadow-[0_2px_8px_rgba(37,99,235,0.45)]">
                    <Check size={9} strokeWidth={3} className="text-white" />
                  </div>
                )}
              </div>

              <span className={cn(
                'w-full truncate text-center text-[10.5px] font-bold transition-colors leading-tight',
                isActive ? 'text-gd' : 'text-dk dark:text-white/80',
              )}>
                {theme.name}
              </span>

              <div className="flex items-center gap-1.5 -mt-0.5">
                <button
                  type="button"
                  onClick={() => openCriador(theme)}
                  title="Editar"
                  className="flex h-[20px] w-[20px] items-center justify-center rounded-md text-gr/60 transition-colors hover:text-gd dark:text-white/40 dark:hover:text-gd"
                >
                  <Pencil size={11} />
                </button>
                <button
                  type="button"
                  onClick={() => deleteCustomTheme(theme)}
                  title="Excluir"
                  className="flex h-[20px] w-[20px] items-center justify-center rounded-md text-gr/60 transition-colors hover:text-red-400 dark:text-white/40 dark:hover:text-red-400"
                >
                  <Trash2 size={11} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="text-center py-8 px-4 max-w-sm mx-auto space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-gd/10 text-gd flex items-center justify-center mx-auto">
          <Wand2 size={22} />
        </div>
        <p className="text-sm font-black text-dk dark:text-white">Nenhum tema personalizado ainda</p>
        <p className="text-xs text-gr dark:text-white/50 leading-relaxed">
          Crie paletas exclusivas com verificação de acessibilidade e harmonias cromáticas.
        </p>
        <button
          type="button"
          onClick={() => openCriador()}
          className="inline-flex items-center gap-2 rounded-2xl bg-gd px-4 py-2.5 text-xs font-black text-white shadow-md active:scale-95 transition-all select-none"
        >
          <Plus size={14} /> Criar Novo Tema
        </button>
      </div>
    )
  ) : (
    <div className="flex flex-wrap justify-center items-start gap-x-4 gap-y-6">
      {renderedThemeIcons}
    </div>
  )}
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
 icon={Wand2}
 title="Profundidade dos cards"
 description="Define o desfoque dos painéis de vidro."
 badge={currentBlurLabel}
 >
 <div className="flex items-center gap-0.5 rounded-[18px] border border-black/6 bg-white/78 p-1 dark:border-white/8 dark:bg-white/4">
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
 {themeFilter !== 'custom' && (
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
 Pro
 </span>
 </div>
 <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">
 Crie paletas com cores personalizadas exclusivas.
 </p>
 </div>
 </div>

 {/* Existing custom themes list — same squircle layout as built-in themes */}
 {customThemes.length > 0 && (
 <div className="flex flex-wrap justify-center items-start gap-x-4 gap-y-6">
 {customThemes.map((theme) => {
 const isActive = currentThemeId === theme.id;
 const appearance = (themeModes[theme.id] || systemAppearance) as ThemeAppearance;
 const colors = mapCustomThemeColors(theme, appearance);

 return (
 <div key={theme.id} className="flex w-[72px] shrink-0 flex-col items-center gap-1.5">
 <div className="relative">
 {/* Squircle — click applies the theme */}
 <div
 role="button"
 tabIndex={0}
 aria-label={`Aplicar tema ${theme.name}`}
 aria-pressed={isActive ? 'true' : 'false'}
 onClick={() => applyCustomTheme(theme)}
 onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); applyCustomTheme(theme); } }}
 className={cn(
 'relative flex h-[76px] w-[76px] cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] border p-2 transition-[transform,box-shadow,border-color,background-color] duration-200 will-change-transform hover:-translate-y-1 active:scale-95 select-none',
 isActive
 ? 'border-white/20 ring-2 ring-gd ring-offset-2 ring-offset-white shadow-[0_12px_24px_rgba(37,99,235,0.22)] dark:ring-offset-slate-950'
 : 'border-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.2),0_2px_6px_rgba(0,0,0,0.06)]',
 )}
 style={{
 background: `linear-gradient(145deg, ${colors.bg}, ${colors.card})`,
 borderColor: `${colors.primary}40`,
 }}
 >
 <div className="flex items-center justify-between px-0.5">
 <div className="h-1.5 w-5 rounded-full" style={{ backgroundColor: colors.primary }} />
 <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: colors.accent }} />
 </div>
 <div
 className="rounded-[10px] p-1.5 border"
 style={{ backgroundColor: colors.card, borderColor: `${colors.text}12` }}
 >
 <div className="h-1 w-6 rounded-full" style={{ backgroundColor: `${colors.text}30` }} />
 <div className="mt-1 h-1 w-full rounded-full" style={{ backgroundColor: `${colors.primary}25` }}>
 <div className="h-full rounded-full w-2/3" style={{ backgroundColor: colors.primary }} />
 </div>
 </div>
 <div className="flex items-center gap-1 px-0.5">
 <div className="h-1 flex-1 rounded-full" style={{ backgroundColor: colors.secondary }} />
 <div className="h-1 w-2.5 rounded-full" style={{ backgroundColor: colors.accent }} />
 </div>
 </div>

 {/* Active check badge */}
 {isActive && (
 <div className="absolute -right-1 -top-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-gd shadow-[0_2px_8px_rgba(37,99,235,0.45)]">
 <Check size={9} strokeWidth={3} className="text-white" />
 </div>
 )}
 </div>

 {/* Theme name */}
 <span className={cn(
 'w-full truncate text-center text-[10.5px] font-bold transition-colors leading-tight',
 isActive ? 'text-gd' : 'text-dk dark:text-white/80',
 )}>
 {theme.name}
 </span>

 {/* Edit / Delete micro-buttons */}
 <div className="flex items-center gap-1.5 -mt-0.5">
 <button
 type="button"
 onClick={() => openCriador(theme)}
 title="Editar"
 className="flex h-[20px] w-[20px] items-center justify-center rounded-md text-gr/60 transition-colors hover:text-gd dark:text-white/40 dark:hover:text-gd"
 >
 <Pencil size={11} />
 </button>
 <button
 type="button"
 onClick={() => deleteCustomTheme(theme)}
 title="Excluir"
 className="flex h-[20px] w-[20px] items-center justify-center rounded-md text-gr/60 transition-colors hover:text-red-400 dark:text-white/40 dark:hover:text-red-400"
 >
 <Trash2 size={11} />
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
 className="flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-gd/30 bg-gd/4 py-4 text-sm font-black text-gd transition-all hover:border-gd/50 hover:bg-gd/8 active:scale-[0.99] select-none"
 >
 <Plus size={16} />
 Criar Novo Tema
 </button>
 </motion.section>
 )}

 {/* Criador de Temas modal — portal so it escapes CSS transforms */}
 {criadorOpen && createPortal(
   <CriadorTemas editingTheme={editingCustomTheme} onClose={closeCriador} />,
   document.body
 )}

 
 {/* Loading Overlay */}
 {createPortal(
 <AnimatePresence>
 {isChangingTheme && (
 <motion.div
 initial={{ opacity: 0 }}
 animate={{ opacity: 1 }}
 exit={{ opacity: 0 }}
 transition={panelTransition}
 className="fixed inset-0 z-[99999] flex items-center justify-center bg-black/20 backdrop-blur-md dark:bg-black/60 will-change-[opacity]"
 >
 <motion.div
 initial={{ scale: 0.9, opacity: 0 }}
 animate={{ scale: 1, opacity: 1 }}
 exit={{ scale: 0.9, opacity: 0 }}
 transition={{ duration: 0.2, delay: 0.05 }}
 className="flex items-center justify-center drop-shadow-[0_0_40px_rgba(37,99,235,0.8)]"
 >
 <Loader2 className="h-14 w-14 animate-spin text-gd" strokeWidth={2.5} />
 </motion.div>
 </motion.div>
 )}
 </AnimatePresence>,
 document.body
 )}
</motion.div>
 );
}

