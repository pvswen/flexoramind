import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { 
  Palette, Check, ChevronRight, Star, Award, ShieldCheck, Music, Sparkles, Wand2, Monitor
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { THEMES, BADGES } from '../constants';

export default function Customizacao() {
  const { state, updateCustomization } = useAppContext();
  const { playSound } = useSoundContext();
  const currentThemeId = state.customization?.themeId || 'default';
  const currentBadgeId = state.customization?.activeBadge || '';
  const appMode = state.appMode || 'physical';
  
  const appearance = (state.settings?.theme === 'system' 
    ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    : (state.settings?.theme || 'light')) as 'light' | 'dark';

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 }
  };



  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="w-full space-y-8 pb-20"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col gap-2">
        <h1 className="text-3xl font-black text-dk dark:text-white flex items-center gap-3">
          <Palette className="text-gd" size={32} />
          Customização
        </h1>
        <p className="text-gr font-medium">Personalize cada detalhe da sua jornada FitRoutine</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Themes Selection */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-6">
          <div className={cn(glassCardClass, "p-6 sm:p-8 space-y-8")}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gp flex items-center justify-center text-gd">
                  <Monitor size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-dk dark:text-white">Temas Exclusivos</h2>
                  <p className="text-xs text-gr font-medium">Troque a paleta de cores global do app</p>
                </div>
              </div>
              <div className="px-3 py-1 bg-gp text-gd text-[10px] font-black uppercase tracking-widest rounded-full">
                {appMode === 'physical' ? 'Físico' : 'Mental'}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.values(THEMES).map((theme) => {
                const isActive = currentThemeId === theme.id;
                // @ts-ignore
                const modeColors = theme.id === 'default'
                  ? (theme as any)[appearance][appMode]
                  : (theme as any).colors?.[appMode] || THEMES.default.light.physical;
                const bgImage = theme.bgImage;

                return (
                  <button
                    key={theme.id}
                    onClick={() => {
                      playSound('UI');
                      updateCustomization({ themeId: theme.id as any });
                    }}
                    className={cn(
                      "group relative p-5 rounded-[24px] border-2 transition-all duration-300 text-left overflow-hidden cursor-pointer",
                      isActive 
                        ? "border-[var(--preview-primary)] shadow-xl scale-[1.03]" 
                        : "border-transparent hover:border-[var(--preview-primary)]/50 hover:scale-[1.015] hover:shadow-lg"
                    )}
                    style={{
                      '--preview-primary': modeColors.primary,
                      '--preview-bg': modeColors.bg,
                      backgroundColor: isActive ? `${modeColors.primary}15` : undefined,
                    } as React.CSSProperties}
                  >
                    {/* Background image preview - Constant as requested */}
                    {bgImage && (
                      <div
                        className={cn(
                          "absolute inset-0 bg-cover bg-center transition-opacity duration-500",
                          isActive ? "opacity-25" : "opacity-15"
                        )}
                        style={{ backgroundImage: `url('${bgImage}')` }}
                      />
                    )}

                    {/* Solid tint fallback / overlay - Constant */}
                    <div 
                      className={cn("absolute inset-0 transition-opacity duration-300", isActive ? "opacity-100" : "opacity-40")}
                      style={{ backgroundColor: `${modeColors.primary}08` }}
                    />

                    <div className="flex flex-col gap-3 relative z-10">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className={cn("text-base font-black transition-colors", isActive ? "text-[var(--preview-primary)]" : "text-gr group-hover:text-dk")}>
                            {theme.name}
                          </span>
                        </div>
                        <div className={cn(
                          "w-7 h-7 rounded-full flex items-center justify-center transition-all duration-300 shadow-sm",
                          isActive 
                            ? "bg-[var(--preview-primary)] scale-100 opacity-100" 
                            : "bg-gl/20 scale-75 opacity-0 group-hover:opacity-40"
                        )}>
                          <Check size={13} strokeWidth={4} className="text-white" />
                        </div>
                      </div>
                      
                      {/* Color swatches */}
                      <div className="flex gap-1.5 items-center">
                        <div className="h-3 w-10 rounded-full shadow-inner transition-all duration-300 group-hover:w-12" style={{ backgroundColor: modeColors.primary }} />
                        <div className="h-3 w-7 rounded-full shadow-inner" style={{ backgroundColor: modeColors.secondary }} />
                        <div className="h-3 w-4 rounded-full shadow-inner" style={{ backgroundColor: modeColors.accent }} />
                      </div>

                      <p className="text-[10px] text-gr/70 font-medium leading-relaxed">
                        {theme.id === 'frutiger-aero' && '✦ Glossy & Vibrante'}
                        {theme.id === 'y2k' && '⚡ Cyber & Neon'}
                        {theme.id === 'moderno' && '◆ Editorial & Clean'}
                        {theme.id === 'minimalist' && '▬ Brutalist & Bold'}
                        {theme.id === 'forest' && '◉ Orgânico & Escuro'}
                      </p>
                    </div>

                    {/* Glossy Overlay for Aero Effect */}
                    {theme.id === 'frutiger-aero' && (
                      <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={cn(glassCardClass, "p-6 sm:p-8 space-y-6 bg-gradient-to-br from-gp/30 to-transparent")}>
            <div className="flex items-center gap-3 border-b border-gl/20 pb-4">
              <Sparkles className="text-gd" size={24} />
              <div>
                <h3 className="font-bold text-lg text-dk dark:text-white">Atmosfera & Imersão</h3>
                <p className="text-[10px] text-gr font-medium uppercase tracking-tighter">Ajuste os sentidos do seu tema</p>
              </div>
            </div>

            <div className="flex flex-col gap-6 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-dk flex items-center justify-center shadow-sm">
                    <Music className="text-gd" size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-dk dark:text-white">Sons do Tema</h4>
                    <p className="text-[10px] text-gr font-medium uppercase tracking-tighter">
                      {state.customization?.useThemeSounds !== false ? 'Imersão Ativada' : 'Usando sons padrão'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newValue = state.customization?.useThemeSounds === false;
                    playSound('UI');
                    updateCustomization({ useThemeSounds: newValue });
                  }}
                  className={cn(
                    "relative w-12 h-6 rounded-full transition-colors duration-300",
                    state.customization?.useThemeSounds !== false ? "bg-gd" : "bg-gray-300 dark:bg-gray-600"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300",
                      state.customization?.useThemeSounds !== false ? "translate-x-6" : "translate-x-0"
                    )}
                  />
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-white dark:bg-dk flex items-center justify-center shadow-sm">
                    <Monitor className="text-gd" size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-dk dark:text-white">Imagem de Fundo</h4>
                    <p className="text-[10px] text-gr font-medium uppercase tracking-tighter">
                      {state.customization?.showThemeBackground !== false ? 'Atmosfera Visual Ativada' : 'Fundo Limpo'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const newValue = state.customization?.showThemeBackground === false;
                    playSound('UI');
                    updateCustomization({ showThemeBackground: newValue });
                  }}
                  className={cn(
                    "relative w-12 h-6 rounded-full transition-colors duration-300",
                    state.customization?.showThemeBackground !== false ? "bg-gd" : "bg-gray-300 dark:bg-gray-600"
                  )}
                >
                  <div
                    className={cn(
                      "absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300",
                      state.customization?.showThemeBackground !== false ? "translate-x-6" : "translate-x-0"
                    )}
                  />
                </button>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Badges Section */}
        <motion.div variants={itemVariants} className="space-y-6">
          <div className={cn(glassCardClass, "p-6 sm:p-8 space-y-6")}>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gp flex items-center justify-center text-gd">
                <Award size={24} />
              </div>
              <div>
                <h2 className="text-xl font-bold text-dk dark:text-white">Badges</h2>
                <p className="text-xs text-gr font-medium">Sua identidade visual</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {BADGES.map((badge) => {
                const isActive = currentBadgeId === badge.id;
                // Get color from the unified theme CSS variable mapping
                const themeColor = 'var(--theme-gd)';

                return (
                  <button
                    key={badge.id}
                    onClick={() => {
                      playSound('UI');
                      updateCustomization({ activeBadge: isActive ? '' : badge.id });
                    }}
                    className={cn(
                      "aspect-square rounded-2xl flex items-center justify-center p-3 transition-all duration-300 relative group",
                      isActive 
                        ? "bg-white dark:bg-dk shadow-xl scale-110 border-2 border-gd" 
                        : "bg-gl/5 hover:bg-gl/10 grayscale hover:grayscale-0 hover:scale-105 border border-transparent"
                    )}
                  >
                    <div className="w-full h-full transition-transform group-hover:scale-110">
                      {badge.icon(isActive ? themeColor : '#8a919e')}
                    </div>
                    {isActive && (
                      <div className="absolute -top-1 -right-1 w-5 h-5 bg-gd text-white rounded-full flex items-center justify-center shadow-lg border-2 border-white dark:border-dk">
                        <Check size={10} strokeWidth={5} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-gl/10">
              <div className="p-4 bg-gl/5 rounded-2xl">
                <p className="text-[10px] text-gr font-bold uppercase mb-1">Dica de Estilo</p>
                <p className="text-xs text-gr/80 leading-relaxed italic">
                  "Sua badge ativa aparece ao lado do seu nome de perfil no menu de navegação, exibindo a sua principal conquista."
                </p>
              </div>
            </div>
          </div>

          <div className={cn(glassCardClass, "p-6 sm:p-8 text-center space-y-4 border-dashed border-2 border-gd/30")}>
            <div className="mx-auto w-12 h-12 rounded-full bg-gp flex items-center justify-center text-gd">
              <Sparkles size={24} />
            </div>
            <h4 className="font-bold text-dk dark:text-white">Mais em breve</h4>
            <p className="text-xs text-gr">Badge de animação, skins de progresso e fontes exclusivas.</p>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
