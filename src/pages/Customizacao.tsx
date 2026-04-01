import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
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
                
                const specificMode = state.customization?.themeModes?.[theme.id];
                const themeAppearance = specificMode || appearance;

                // @ts-ignore
                const modeColors = (theme as any)[themeAppearance]?.[appMode] || THEMES.default.light.physical;
                const bgImage = themeAppearance === 'dark' ? ((theme as any).bgImageDark || theme.bgImage) : ((theme as any).bgImageLight || theme.bgImage);

                return (
                  <div key={theme.id} className="relative h-full">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        playSound('UI');
                        updateCustomization({ themeId: theme.id as any });
                      }}
                      className={cn(
                        "group relative p-5 border-2 transition-all duration-300 text-left overflow-hidden cursor-pointer h-full block w-full",
                        (theme.id === 'y2k' || theme.id === 'minimalist') ? "rounded-none" : "rounded-[24px]",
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
                    
                    {/* Light/Dark Toggle Button INSIDE the card */}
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
                              [theme.id]: newMode
                            }
                          });
                        }}
                        className={cn(
                          "absolute top-3 right-3 w-7 h-7 flex items-center justify-center transition-all duration-200 z-20 border",
                          themeAppearance === 'dark'
                            ? "bg-white/10 border-white/15 text-white hover:bg-white/20 backdrop-blur-sm rounded-full"
                            : "bg-black/8 border-black/10 text-black/70 hover:bg-black/15 backdrop-blur-sm rounded-full"
                        )}
                        title={`Mudar para modo ${themeAppearance === 'dark' ? 'Claro' : 'Escuro'}`}
                      >
                        <AnimatePresence mode="wait" initial={false}>
                          {themeAppearance === 'dark' ? (
                            <motion.svg
                              key="moon"
                              xmlns="http://www.w3.org/2000/svg"
                              width="13" height="13" viewBox="0 0 24 24"
                              fill="none" stroke="currentColor" strokeWidth="2"
                              strokeLinecap="round" strokeLinejoin="round"
                              initial={{ opacity: 0, rotate: -45, scale: 0.6 }}
                              animate={{ opacity: 1, rotate: 0, scale: 1 }}
                              exit={{ opacity: 0, rotate: 45, scale: 0.6 }}
                              transition={{ duration: 0.18, ease: 'easeOut' }}
                              style={{ display: 'block' }}
                            >
                              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                            </motion.svg>
                          ) : (
                            <motion.svg
                              key="sun"
                              xmlns="http://www.w3.org/2000/svg"
                              width="13" height="13" viewBox="0 0 24 24"
                              fill="none" stroke="currentColor" strokeWidth="2"
                              strokeLinecap="round" strokeLinejoin="round"
                              initial={{ opacity: 0, rotate: 45, scale: 0.6 }}
                              animate={{ opacity: 1, rotate: 0, scale: 1 }}
                              exit={{ opacity: 0, rotate: -45, scale: 0.6 }}
                              transition={{ duration: 0.18, ease: 'easeOut' }}
                              style={{ display: 'block' }}
                            >
                              <circle cx="12" cy="12" r="5" />
                              <line x1="12" y1="1" x2="12" y2="3" />
                              <line x1="12" y1="21" x2="12" y2="23" />
                              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                              <line x1="1" y1="12" x2="3" y2="12" />
                              <line x1="21" y1="12" x2="23" y2="12" />
                              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
                            </motion.svg>
                          )}
                        </AnimatePresence>
                      </button>
                    )}
                  </div>
                </div>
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
                      "aspect-square flex flex-col items-center justify-center p-3 sm:p-4 transition-all duration-300 relative group overflow-hidden",
                      isActive 
                        ? "bg-gp shadow-xl scale-[1.05] border-2 border-gd z-10" 
                        : "bg-black/8 dark:bg-white/8 hover:bg-black/12 dark:hover:bg-white/12 hover:scale-[1.02] border border-transparent"
                    )}
                    style={{ borderRadius: 'var(--card-radius, 16px)' }}
                  >
                    {isActive && (
                      <div className="absolute inset-0 bg-gradient-to-tr from-gp to-transparent pointer-events-none opacity-50" />
                    )}
                    <div className="w-8 h-8 sm:w-10 sm:h-10 transition-transform duration-300 group-hover:scale-110 relative z-10 flex items-center justify-center">
                      {/* Using themeColor for active, and a higher-contrast neutral for inactive */}
                      {badge.icon(isActive ? themeColor : (appearance === 'dark' ? 'rgba(255,255,255,0.45)' : 'rgba(0,0,0,0.35)'))}
                    </div>
                    {isActive && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-gd text-white rounded-full flex items-center justify-center shadow-md animate-in zoom-in duration-200">
                        <Check size={12} strokeWidth={4} />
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
