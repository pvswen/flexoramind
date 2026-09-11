import React, { useState } from 'react';
import { Search, X, Home, CheckSquare, TrendingUp, Target, Trophy, Heart, Calendar, Activity, Brain, Book, Wind, Moon, AlertCircle, Dumbbell, Utensils, Share2, Palette, HelpCircle, User, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NAV_ITEMS, navigationArea, NAV_TITLES } from '../data/core/nav-items';
import { cn } from '../lib/utils';

const ICON_MAP: Record<string, React.ElementType> = {
  Home, CheckSquare, TrendingUp, Target, Trophy, Heart, Calendar, Activity, Brain, Book, Wind, Moon, AlertCircle, Dumbbell, Utensils, Share2, Palette, HelpCircle, User, Settings
};

export function SearchBar({ setActiveTab, className, isOpen: controlledIsOpen, onClose, hideCloseButton, variant = 'default' }: { setActiveTab: (tab: string) => void, className?: string, isOpen?: boolean, onClose?: () => void, hideCloseButton?: boolean, variant?: 'default' | 'overlay' }) {
  const [isOpen, setIsOpen] = useState(controlledIsOpen ?? false);
  const [query, setQuery] = useState('');
  const deferredQuery = React.useDeferredValue(query);

  React.useEffect(() => {
    if (controlledIsOpen !== undefined) setIsOpen(controlledIsOpen);
  }, [controlledIsOpen]);

  const handleClose = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  const filteredItems = React.useMemo(() => {
    const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const normalized = normalize(deferredQuery.trim());
    if (!normalized) return NAV_ITEMS;
    return NAV_ITEMS.filter((item) => normalize(`${item.label} ${NAV_TITLES[navigationArea(item.id)] || ''}`).includes(normalized));
  }, [deferredQuery]);

  return (
    <div className={cn("relative", className)}>
      {!isOpen ? (
        <button 
          onClick={() => setIsOpen(true)}
          className="p-2 rounded-full hover:bg-dk/5 dark:hover:bg-white/5 text-dk/70 dark:text-white/70 transition-all active:scale-95 flex items-center justify-center w-9 h-9"
          aria-label="Pesquisar"
        >
          <Search size={20} />
        </button>
      ) : (
        <>
          <div className={cn(
            "backdrop-blur-xl rounded-full shadow-lg border px-4 py-2.5 z-50 transition-all duration-300 w-full relative theme-chrome-surface",
            variant === 'default' 
              ? "bg-white/70 dark:bg-black/50 border-white/50 dark:border-white/15 shadow-black/10"
              : "bg-cr/90 dark:bg-sb/90 border-cd dark:border-white/10"
          )}>
            <div className="flex items-center gap-3">
              <Search size={18} className="text-dk/50 dark:text-white/50 shrink-0" />
              <input 
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Pesquisar"
                aria-label="Pesquisar áreas da aplicação"
                className={cn(
                  "flex-1 bg-transparent outline-none text-[15px] font-medium",
                  "placeholder:text-dk/40 dark:placeholder:text-white/40",
                  variant === 'default' ? "text-dk dark:text-white" : "text-dk dark:text-white"
                )}
                autoFocus
              />
              {!hideCloseButton && onClose && (
                <button 
                  onClick={handleClose} 
                  className="text-grl dark:text-white/40 hover:text-dk dark:hover:text-white p-1 rounded-full hover:bg-gp dark:hover:bg-white/5 transition-colors shrink-0"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
          
          <AnimatePresence>
            {(query || variant === 'overlay') && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={cn(
                  "mt-4 rounded-2xl border p-2 space-y-1 max-h-[50vh] overflow-y-auto custom-scrollbar theme-chrome-surface",
                  variant === 'overlay' ? "relative" : "absolute top-full left-0 right-0 z-[60] backdrop-blur-2xl shadow-2xl",
                  variant === 'default'
                    ? "bg-white/90 dark:bg-black/90 border-white/20 dark:border-white/10"
                    : "bg-sb border-cd dark:border-white/10"
                )}
              >
                {filteredItems.length > 0 ? (
                  filteredItems.map(item => {
                    const IconComponent = ICON_MAP[item.icon] || Search;
                    return (
                      <button 
                        key={item.id}
                        onClick={() => { setActiveTab(item.id); handleClose(); setQuery(''); }}
                        className={cn(
                          "w-full text-left px-3 py-2.5 text-[14px] rounded-xl transition-all flex items-center gap-3 group",
                          variant === 'default'
                            ? "text-dk/80 dark:text-white/80 hover:text-dk dark:hover:text-white hover:bg-dk/5 dark:hover:bg-white/5"
                            : "text-gr dark:text-white/70 hover:text-dk dark:hover:text-white hover:bg-gp dark:hover:bg-white/5"
                        )}
                      >
                        <div className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                          variant === 'default'
                            ? "bg-dk/5 dark:bg-white/10 group-hover:bg-gd/15"
                            : "bg-gp dark:bg-white/10 group-hover:bg-gd/15"
                        )}>
                          <IconComponent size={16} className={cn(
                            "transition-colors",
                            variant === 'default'
                              ? "text-dk/50 dark:text-white/50 group-hover:text-gd"
                              : "text-gr dark:text-white/50 group-hover:text-gd"
                          )} />
                        </div>
                        {item.label}
                      </button>
                    );
                  })
                ) : (
                  <div className="px-3 py-4 text-center">
                    <p className={cn(
                      "text-xs font-medium italic",
                      variant === 'default' ? "text-dk/40 dark:text-white/40" : "text-grl dark:text-white/40"
                    )}>Nenhum resultado encontrado para "{query}"</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </div>
  );
}
