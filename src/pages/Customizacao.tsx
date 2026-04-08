import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { 
  Palette, Sparkles, Check, Sun, Moon, Image, Eye, Layers, Filter
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { THEMES } from '../constants';

// ── Theme metadata ──────────────────────────────────────────────────────────
const THEME_META: Record<string, { tagline: string; category: 'clean' | 'immersive' | 'bold' }> = {
  default:          { tagline: 'Sólido & Atemporal',        category: 'clean' },
  vidro:            { tagline: 'Glassmorphism Opcional',     category: 'clean' },
  'frutiger-aero':  { tagline: 'Glossy & Vibrante',         category: 'immersive' },
  y2k:              { tagline: 'Cyber & Neon',               category: 'bold' },
  moderno:          { tagline: 'Editorial & Clean',          category: 'clean' },
  minimalist:       { tagline: 'Brutalist & Bold',           category: 'bold' },
  forest:           { tagline: 'Orgânico & Profundo',        category: 'immersive' },
  dreamcore:        { tagline: 'Onírico & Surreal',          category: 'immersive' },
  gotico:           { tagline: 'Sombrio & Intenso',          category: 'bold' },
  cartoon:          { tagline: 'Divertido & Colorido',       category: 'immersive' },
  retro:            { tagline: 'Neon 80s & Synthwave',       category: 'bold' },
  'cyber-samurai':  { tagline: 'Marcial & Futurista',        category: 'bold' },
  solarpunk:        { tagline: 'Ecológico & Vivo',           category: 'immersive' },
  'deep-sea':       { tagline: 'Abissal & Oceânico',         category: 'immersive' },
};

type FilterTab = 'all' | 'clean' | 'immersive' | 'bold';

const FILTER_LABELS: { key: FilterTab; label: string }[] = [
  { key: 'all',       label: 'Todos' },
  { key: 'clean',     label: 'Clean' },
  { key: 'immersive', label: 'Imersivo' },
  { key: 'bold',      label: 'Bold' },
];

// ── Toggle component ────────────────────────────────────────────────────────
function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  return (
    <button
      onClick={onToggle}
      className={cn(
        "relative w-12 h-6 rounded-full transition-colors duration-300",
        value ? "bg-gd" : "bg-gray-300 dark:bg-gray-600"
      )}
    >
      <div
        className={cn(
          "absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300",
          value ? "translate-x-6" : "translate-x-0"
        )}
      />
    </button>
  );
}

// ── Mini mockup preview ─────────────────────────────────────────────────────
function ThemePreviewMockup({ colors, bgImage, appearance }: {
  colors: { primary: string; secondary: string; accent: string; bg: string; card: string; text: string };
  bgImage: string;
  appearance: 'light' | 'dark';
}) {
  const isDark = appearance === 'dark';
  return (
    <div
      className="relative w-full h-[100px] rounded-xl overflow-hidden border border-black/5 dark:border-white/5 shrink-0"
      style={{ backgroundColor: colors.bg }}
    >
      {bgImage && (
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${bgImage}')`, opacity: isDark ? 0.15 : 0.25 }}
        />
      )}
      <div
        className="absolute top-0 left-0 right-0 h-5 flex items-center gap-1.5 px-2"
        style={{ backgroundColor: isDark ? 'rgba(0,0,0,0.4)' : 'rgba(255,255,255,0.7)' }}
      >
        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: colors.primary }} />
        <div className="flex-1 h-1 rounded-full" style={{ backgroundColor: `${colors.text}15` }} />
      </div>
      <div className="absolute top-7 left-2 right-2 flex gap-1.5">
        <div
          className="flex-1 h-9 rounded-lg p-1.5 flex flex-col justify-between"
          style={{ backgroundColor: colors.card, border: `1px solid ${colors.primary}18` }}
        >
          <div className="w-4 h-1 rounded-full" style={{ backgroundColor: colors.primary }} />
          <div className="w-8 h-1 rounded-full" style={{ backgroundColor: `${colors.text}20` }} />
        </div>
        <div
          className="flex-1 h-9 rounded-lg p-1.5 flex flex-col justify-between"
          style={{ backgroundColor: colors.card, border: `1px solid ${colors.secondary}18` }}
        >
          <div className="w-3 h-1 rounded-full" style={{ backgroundColor: colors.secondary }} />
          <div className="w-6 h-1 rounded-full" style={{ backgroundColor: `${colors.text}20` }} />
        </div>
      </div>
      <div className="absolute bottom-2 left-2 right-2 flex gap-1.5">
        <div
          className="h-4 flex-1 rounded-md flex items-center justify-center"
          style={{ backgroundColor: colors.primary }}
        >
          <div className="w-6 h-0.5 rounded-full bg-white/80" />
        </div>
        <div
          className="h-4 w-8 rounded-md flex items-center justify-center"
          style={{ backgroundColor: `${colors.secondary}25`, border: `1px solid ${colors.secondary}30` }}
        >
          <div className="w-3 h-0.5 rounded-full" style={{ backgroundColor: colors.secondary }} />
        </div>
      </div>
    </div>
  );
}

// ── Main component ──────────────────────────────────────────────────────────
export default function Customizacao() {
  const { state, updateCustomization } = useAppContext();
  const { playSound } = useSoundContext();
  const currentThemeId = state.customization?.themeId || 'default';

  const [filter, setFilter] = useState<FilterTab>('all');

  const appearance = (state.settings?.theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : (state.settings?.theme || 'light')) as 'light' | 'dark';

  const activeThemeData = useMemo(() => {
    const theme = (THEMES as any)[currentThemeId] || THEMES.default;
    const specificMode = state.customization?.themeModes?.[currentThemeId];
    const themeAppearance = (specificMode || appearance) as 'light' | 'dark';
    const modeColors = (theme as any)[themeAppearance] || THEMES.default.light;
    const bgImage = themeAppearance === 'dark'
      ? ((theme as any).bgImageDark || theme.bgImage)
      : ((theme as any).bgImageLight || theme.bgImage);
    return { theme, themeAppearance, modeColors, bgImage };
  }, [currentThemeId, appearance, state.customization?.themeModes]);

  const filteredThemes = useMemo(() => {
    const all = Object.values(THEMES);
    if (filter === 'all') return all;
    return all.filter((t) => THEME_META[t.id]?.category === filter);
  }, [filter]);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.06 } }
  };

  const itemVariants = {
    hidden: { y: 16, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };

  const { theme: activeTheme, themeAppearance: activeAppearance, modeColors: activeColors, bgImage: activeBgImage } = activeThemeData;
  const meta = THEME_META[currentThemeId] || THEME_META.default;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full space-y-6 pb-20"
    >
      {/* ── HERO: Active Theme ──────────────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <div
          className="relative rounded-[28px] overflow-hidden border-2 transition-all duration-500"
          style={{
            borderColor: `${activeColors.primary}40`,
            backgroundColor: `${activeColors.primary}08`,
          }}
        >
          {activeBgImage && (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{
                backgroundImage: `url('${activeBgImage}')`,
                opacity: activeAppearance === 'dark' ? 0.12 : 0.18,
              }}
            />
          )}
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${activeColors.primary}12 0%, transparent 60%)`,
            }}
          />

          <div className="relative z-10 p-5 sm:p-7 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full animate-pulse"
                    style={{ backgroundColor: activeColors.primary }}
                  />
                  <span className="text-[9px] font-black uppercase tracking-[3px] text-gr">
                    Tema Ativo
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-dk dark:text-white leading-tight truncate">
                  {activeTheme.name}
                </h2>
                <p className="text-xs text-gr font-medium">{meta.tagline}</p>
              </div>

              {currentThemeId !== 'default' && (
                <button
                  onClick={() => {
                    playSound('UI');
                    const newMode = activeAppearance === 'dark' ? 'light' : 'dark';
                    updateCustomization({
                      themeModes: {
                        ...(state.customization?.themeModes || {}),
                        [currentThemeId]: newMode,
                      },
                    });
                  }}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-200 border shrink-0",
                    activeAppearance === 'dark'
                      ? "bg-white/8 border-white/12 text-white/80 hover:bg-white/15"
                      : "bg-black/5 border-black/8 text-black/60 hover:bg-black/10"
                  )}
                >
                  {activeAppearance === 'dark' ? <Moon size={12} /> : <Sun size={12} />}
                  {activeAppearance === 'dark' ? 'Escuro' : 'Claro'}
                </button>
              )}
            </div>

            <ThemePreviewMockup
              colors={activeColors}
              bgImage={activeBgImage || ''}
              appearance={activeAppearance}
            />

            <div className="flex items-center gap-2 pt-1">
              <div className="flex gap-1">
                <div className="h-5 w-12 rounded-full shadow-inner" style={{ backgroundColor: activeColors.primary }} />
                <div className="h-5 w-8 rounded-full shadow-inner" style={{ backgroundColor: activeColors.secondary }} />
                <div className="h-5 w-5 rounded-full shadow-inner" style={{ backgroundColor: activeColors.accent }} />
              </div>
              <div className="flex-1" />
              <span
                className="text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border"
                style={{
                  color: activeColors.primary,
                  borderColor: `${activeColors.primary}30`,
                  backgroundColor: `${activeColors.primary}10`,
                }}
              >
                {meta.category === 'clean' ? 'Clean' : meta.category === 'immersive' ? 'Imersivo' : 'Bold'}
              </span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* ── GALLERY: Theme Selection ──────────────────────────────────── */}
      <motion.div variants={itemVariants} className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gp flex items-center justify-center text-gd">
            <Palette size={20} />
          </div>
          <div>
            <h2 className="text-lg font-black text-dk dark:text-white">Galeria de Temas</h2>
            <p className="text-[10px] text-gr font-medium">Escolha a identidade visual do seu app</p>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-none">
          {FILTER_LABELS.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => { playSound('UI'); setFilter(key); }}
              className={cn(
                "px-3.5 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider transition-all duration-200 shrink-0 border",
                filter === key
                  ? "bg-gd text-white border-gd shadow-md shadow-gd/20"
                  : "bg-black/4 dark:bg-white/5 text-gr border-transparent hover:border-gd/30 hover:text-gd"
              )}
            >
              {key === 'all' && <Filter size={10} className="inline mr-1 -mt-0.5" />}
              {label}
            </button>
          ))}
        </div>

        {/* Theme cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {filteredThemes.map((theme) => {
              const isActive = currentThemeId === theme.id;
              const specificMode = state.customization?.themeModes?.[theme.id];
              const themeAppearance = (specificMode || appearance) as 'light' | 'dark';
              const modeColors = (theme as any)[themeAppearance] || THEMES.default.light;
              const bgImage = themeAppearance === 'dark'
                ? ((theme as any).bgImageDark || theme.bgImage)
                : ((theme as any).bgImageLight || theme.bgImage);
              const themeMeta = THEME_META[theme.id] || THEME_META.default;

              return (
                <motion.div
                  key={theme.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => {
                      playSound('UI');
                      updateCustomization({ themeId: theme.id as any });
                    }}
                    className={cn(
                      "group relative border-2 transition-all duration-300 text-left overflow-hidden cursor-pointer w-full",
                      (theme.id === 'y2k' || theme.id === 'minimalist') ? "rounded-none" : "rounded-[20px]",
                      isActive
                        ? "border-[var(--preview-primary)] shadow-xl shadow-[var(--preview-primary)]/10 scale-[1.01]"
                        : "border-transparent hover:border-[var(--preview-primary)]/40 hover:shadow-lg"
                    )}
                    style={{
                      '--preview-primary': modeColors.primary,
                      backgroundColor: isActive ? `${modeColors.primary}10` : undefined,
                    } as React.CSSProperties}
                  >
                    {/* BG image preview strip */}
                    {bgImage ? (
                      <div
                        className={cn(
                          "h-16 w-full bg-cover bg-center transition-opacity duration-500",
                          isActive ? "opacity-40" : "opacity-25 group-hover:opacity-35"
                        )}
                        style={{ backgroundImage: `url('${bgImage}')` }}
                      />
                    ) : (
                      <div
                        className="h-16 w-full"
                        style={{
                          background: `linear-gradient(135deg, ${modeColors.primary}20 0%, ${modeColors.secondary}15 50%, ${modeColors.accent}10 100%)`,
                        }}
                      />
                    )}

                    <div className="p-4 space-y-2.5 relative">
                      {isActive && (
                        <div
                          className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center"
                          style={{ backgroundColor: modeColors.primary }}
                        >
                          <Check size={12} className="text-white" strokeWidth={3} />
                        </div>
                      )}

                      <div>
                        <h3
                          className={cn(
                            "text-sm font-black transition-colors leading-tight",
                            isActive ? "text-[var(--preview-primary)]" : "text-dk dark:text-white group-hover:text-[var(--preview-primary)]"
                          )}
                        >
                          {theme.name}
                        </h3>
                        <p className="text-[10px] text-gr/70 font-medium mt-0.5">{themeMeta.tagline}</p>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex gap-1 items-center">
                          <div className="h-4 w-10 rounded-full shadow-inner transition-all duration-300 group-hover:w-12" style={{ backgroundColor: modeColors.primary }} />
                          <div className="h-4 w-7 rounded-full shadow-inner" style={{ backgroundColor: modeColors.secondary }} />
                          <div className="h-4 w-4 rounded-full shadow-inner" style={{ backgroundColor: modeColors.accent }} />
                        </div>

                        {theme.id !== 'default' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              e.preventDefault();
                              playSound('UI');
                              const newMode = themeAppearance === 'dark' ? 'light' : 'dark';
                              updateCustomization({
                                themeModes: {
                                  ...(state.customization?.themeModes || {}),
                                  [theme.id]: newMode,
                                },
                              });
                            }}
                            className={cn(
                              "flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider transition-all duration-200 border",
                              themeAppearance === 'dark'
                                ? "bg-white/8 border-white/10 text-white/70 hover:bg-white/15"
                                : "bg-black/5 border-black/8 text-black/50 hover:bg-black/10"
                            )}
                          >
                            {themeAppearance === 'dark' ? <Moon size={10} /> : <Sun size={10} />}
                            {themeAppearance === 'dark' ? 'Escuro' : 'Claro'}
                          </button>
                        )}
                      </div>
                    </div>

                    {theme.id === 'frutiger-aero' && (
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* ── ATMOSPHERE: Immersion Settings ─────────────────────────────── */}
      <motion.div variants={itemVariants}>
        <div className={cn(glassCardClass, "p-5 sm:p-7 space-y-5 bg-gradient-to-br from-gp/30 to-transparent")}>
          <div className="flex items-center gap-3 border-b border-gl/20 pb-4">
            <Sparkles className="text-gd" size={22} />
            <div>
              <h3 className="font-bold text-base text-dk dark:text-white">Atmosfera & Imersão</h3>
              <p className="text-[10px] text-gr font-medium uppercase tracking-tighter">Personalize a experiência visual</p>
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {/* Background image toggle */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gp flex items-center justify-center">
                  <Image className="text-gd" size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-dk dark:text-white">Imagem de Fundo</h4>
                  <p className="text-[10px] text-gr font-medium">
                    {state.customization?.showThemeBackground !== false ? 'Atmosfera visual ativada' : 'Fundo limpo'}
                  </p>
                </div>
              </div>
              <Toggle
                value={state.customization?.showThemeBackground !== false}
                onToggle={() => {
                  playSound('UI');
                  updateCustomization({ showThemeBackground: state.customization?.showThemeBackground === false });
                }}
              />
            </div>

            {/* Background opacity */}
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gp flex items-center justify-center">
                  <Eye className="text-gd" size={16} />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm text-dk dark:text-white">Intensidade do Fundo</h4>
                  <p className="text-[10px] text-gr font-medium">
                    {Math.round((state.customization?.bgOpacity ?? 0.35) * 100)}%
                  </p>
                </div>
              </div>
              <input
                type="range"
                min={5}
                max={80}
                step={5}
                value={Math.round((state.customization?.bgOpacity ?? 0.35) * 100)}
                onChange={(e) => {
                  updateCustomization({ bgOpacity: parseInt(e.target.value) / 100 });
                }}
                onPointerUp={() => playSound('UI')}
                className="w-full h-1.5 bg-gray-200 dark:bg-white/10 rounded-full appearance-none cursor-pointer accent-gd [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-gd [&::-webkit-slider-thumb]:shadow-md"
                disabled={state.customization?.showThemeBackground === false}
              />
            </div>

            {/* Glass blur level */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-gp flex items-center justify-center">
                  <Layers className="text-gd" size={16} />
                </div>
                <div>
                  <h4 className="font-bold text-sm text-dk dark:text-white">Blur dos Cards</h4>
                  <p className="text-[10px] text-gr font-medium">Efeito de vidro nos painéis</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['none', 'soft', 'strong'] as const).map((level) => {
                  const current = state.customization?.glassBlur || 'soft';
                  const isSelected = current === level;
                  const labels = { none: 'Nenhum', soft: 'Suave', strong: 'Forte' };
                  return (
                    <button
                      key={level}
                      onClick={() => {
                        playSound('UI');
                        updateCustomization({ glassBlur: level });
                      }}
                      className={cn(
                        "py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 border",
                        isSelected
                          ? "bg-gd text-white border-gd shadow-md"
                          : "bg-black/4 dark:bg-white/5 text-gr border-transparent hover:border-gd/30"
                      )}
                    >
                      {labels[level]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
