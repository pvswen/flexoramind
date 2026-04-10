import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import {
  Check, Eye, EyeOff, Image, Layers, Moon, Palette, Sparkles, Sun, Wand2,
} from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { THEMES } from '../constants';

type ThemeAppearance = 'light' | 'dark';
type ThemeGroupKey = 'essential' | 'signature';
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

export default function Customizacao() {
  const { state, updateCustomization, persistPublicState } = useAppContext();
  const { playSound } = useSoundContext();
  const currentThemeId = state.customization?.themeId || 'default';

  const systemAppearance = (state.settings?.theme === 'system'
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : (state.settings?.theme || 'light')) as ThemeAppearance;

  const themes = useMemo(
    () => Object.values(THEMES) as ThemeDefinition[],
    [],
  );

  const activeTheme = ((THEMES as Record<string, ThemeDefinition>)[currentThemeId] || THEMES.default) as ThemeDefinition;
  const activeAppearance = (state.customization?.themeModes?.[currentThemeId] || systemAppearance) as ThemeAppearance;
  const activeColors = activeTheme[activeAppearance] || THEMES.default.light;
  const activeBackground = activeAppearance === 'dark'
    ? (activeTheme.bgImageDark || activeTheme.bgImage)
    : (activeTheme.bgImageLight || activeTheme.bgImage);
  const backgroundEnabled = state.customization?.showThemeBackground === true;
  const currentBackgroundOpacity = Math.round((state.customization?.bgOpacity ?? 0.18) * 100);
  const currentGlassBlur = state.customization?.glassBlur || 'soft';
  const currentBlurLabel = currentGlassBlur === 'none' ? 'Seco' : currentGlassBlur === 'strong' ? 'Forte' : 'Suave';

  const groupedThemes = THEME_GROUPS.map((group) => ({
    ...group,
    items: themes.filter((theme) => (THEME_INFO[theme.id]?.group || 'signature') === group.key),
  }));

  const syncCustomization = (patch: Record<string, unknown>) => {
    updateCustomization(patch as any);
    void persistPublicState({ customization: patch as any });
  };

  const selectTheme = (themeId: string) => {
    playSound('UI');
    syncCustomization({ themeId });
  };

  const handleThemeCardKeyDown = (
    event: React.KeyboardEvent<HTMLDivElement>,
    themeId: string,
  ) => {
    if (event.target !== event.currentTarget) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;

    event.preventDefault();
    selectTheme(themeId);
  };

  const setThemeMode = (themeId: string, appearance: ThemeAppearance) => {
    playSound('UI');
    const themeModes = {
      ...(state.customization?.themeModes || {}),
      [themeId]: appearance,
    };
    syncCustomization({ themeModes });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className="space-y-6 pb-24"
    >
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, delay: 0.03 }}
        className={cn(glassCardClass, 'theme-frosted-surface overflow-hidden')}
      >
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-gd/20 bg-gd/8 px-3 py-1 text-[10px] font-black uppercase tracking-[0.22em] text-gd">
                <Palette size={12} />
                Coleção Visual
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-dk dark:border-white/10 dark:bg-white/6 dark:text-white/80">
                {backgroundEnabled ? <Eye size={13} /> : <EyeOff size={13} />}
                {backgroundEnabled ? 'Fundo ligado' : 'Fundo desligado'}
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-black/8 bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-dk dark:border-white/10 dark:bg-white/6 dark:text-white/80">
                <Sparkles size={13} />
                {THEME_INFO[currentThemeId]?.tone || 'Ativo'}
              </div>
            </div>
          </div>

          <div className="mt-6">
            <div className="rounded-[28px] border border-black/6 bg-white/78 p-4 dark:border-white/8 dark:bg-white/[0.04]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-black uppercase tracking-[0.2em] text-gr dark:text-white/40">
                    Tema atual
                  </p>
                  <h2 className="mt-1 text-xl font-black text-dk dark:text-white">{activeTheme.name}</h2>
                  <p className="mt-1 text-sm text-gr dark:text-white/55">
                    {THEME_INFO[currentThemeId]?.summary}
                  </p>
                </div>

                {currentThemeId !== 'default' && (
                  <div className="inline-flex rounded-full border border-black/8 bg-black/4 p-1 dark:border-white/10 dark:bg-white/6">
                    {(['light', 'dark'] as const).map((mode) => {
                      const isActive = activeAppearance === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setThemeMode(currentThemeId, mode)}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-bold transition-colors',
                            isActive
                              ? 'bg-gd text-white'
                              : 'text-gr hover:text-dk dark:text-white/60 dark:hover:text-white',
                          )}
                        >
                          {mode === 'light' ? <Sun size={12} /> : <Moon size={12} />}
                          {mode === 'light' ? 'Claro' : 'Escuro'}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="mt-4">
                <ThemeMiniPreview colors={activeColors} active />
              </div>
            </div>

          </div>
        </div>
      </motion.section>

      {groupedThemes.map((group, groupIndex) => (
        <motion.section
          key={group.key}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, delay: 0.08 + groupIndex * 0.04 }}
          className="space-y-3"
        >
          <div className="px-1">
            <h2 className="text-lg font-black tracking-tight text-dk dark:text-white">{group.title}</h2>
            <p className="mt-1 text-[12px] leading-relaxed text-gr dark:text-white/50">{group.description}</p>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {group.items.map((theme) => {
              const appearance = (state.customization?.themeModes?.[theme.id] || systemAppearance) as ThemeAppearance;
              const colors = theme[appearance] || THEMES.default.light;
              const isActive = currentThemeId === theme.id;
              const backgroundAvailable = Boolean(
                appearance === 'dark'
                  ? (theme.bgImageDark || theme.bgImage)
                  : (theme.bgImageLight || theme.bgImage),
              );

              return (
                <div
                  key={theme.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={isActive}
                  onClick={() => selectTheme(theme.id)}
                  onKeyDown={(event) => handleThemeCardKeyDown(event, theme.id)}
                  className={cn(
                    'group rounded-[30px] border p-4 text-left transition-all duration-200',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gd/40 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950',
                    isActive
                      ? 'border-gd bg-gd/[0.08] shadow-[0_20px_44px_rgba(37,99,235,0.14)]'
                      : 'border-black/6 bg-white/75 hover:-translate-y-0.5 hover:border-gd/28 hover:shadow-[0_16px_36px_rgba(15,23,42,0.08)] dark:border-white/8 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]',
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-black text-dk dark:text-white">{theme.name}</h3>
                        <span className="rounded-full border border-black/8 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-gr dark:border-white/10 dark:text-white/45">
                          {THEME_INFO[theme.id]?.tone}
                        </span>
                      </div>
                      <p className="mt-2 text-[12px] leading-relaxed text-gr dark:text-white/55">
                        {THEME_INFO[theme.id]?.summary}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {backgroundAvailable && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-black/8 px-2 py-1 text-[10px] font-bold text-gr dark:border-white/10 dark:text-white/45">
                          <Image size={11} />
                          Fundo opcional
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gd text-white shadow-[0_12px_24px_rgba(37,99,235,0.28)]">
                          <Check size={15} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <ThemeMiniPreview colors={colors} active={isActive} />
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors.primary }} />
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors.secondary }} />
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: colors.accent }} />
                    </div>

                    {theme.id !== 'default' && (
                      <div
                        className="inline-flex rounded-full border border-black/8 bg-black/[0.03] p-1 dark:border-white/10 dark:bg-white/[0.05]"
                        onClick={(event) => event.stopPropagation()}
                      >
                        {(['light', 'dark'] as const).map((mode) => {
                          const isModeActive = appearance === mode;
                          return (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setThemeMode(theme.id, mode)}
                              className={cn(
                                'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold transition-colors',
                                isModeActive
                                  ? 'bg-gd text-white'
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
                </div>
              );
            })}
          </div>
        </motion.section>
      ))}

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
            description={activeBackground ? 'Este tema tem uma imagem de fundo personalizada.' : 'Este tema não tem imagem de fundo.'}
            badge={backgroundEnabled && activeBackground ? 'Ligado' : 'Desligado'}
          >
            <div className="flex items-center gap-3">
              <button
                type="button"
                disabled={!activeBackground}
                onClick={() => { playSound('UI'); syncCustomization({ showThemeBackground: !backgroundEnabled }); }}
                className={cn(
                  'w-12 h-6 rounded-full transition-colors relative shrink-0',
                  backgroundEnabled && activeBackground ? 'bg-gd' : 'bg-black/10 dark:bg-white/10',
                  !activeBackground && 'opacity-40 cursor-not-allowed',
                )}
              >
                <div className={cn(
                  'w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform shadow',
                  backgroundEnabled && activeBackground ? 'translate-x-[26px]' : 'translate-x-[3px]',
                )} />
              </button>
              {!activeBackground && (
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
                disabled={!backgroundEnabled || !activeBackground}
                className={cn(
                  'w-full accent-gd',
                  (!backgroundEnabled || !activeBackground) && 'opacity-40 cursor-not-allowed',
                )}
                onChange={(e) => syncCustomization({ bgOpacity: Number(e.target.value) / 100 })}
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
                    'flex-1 rounded-[14px] py-2 text-[11px] font-bold transition-all duration-200',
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

    </motion.div>
  );
}