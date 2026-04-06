import React from 'react';
import { Activity, Footprints, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { StepTracker } from '../components/StepTracker';
import { CardGlow } from '../components/CardGlow';
import { cn, glassCardClass } from '../lib/utils';

export const Passos = React.memo(() => {
  return (
    <div className="w-full max-w-5xl mx-auto pb-28 md:pb-10 space-y-6">
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className={cn(glassCardClass, 'p-6 relative overflow-hidden')}
      >
        <CardGlow />
        <div className="relative z-10 flex flex-col gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-gd/10 text-gd text-xs font-black uppercase tracking-wider w-fit">
            <Footprints size={14} />
            Rastreio dedicado
          </div>
          <h2 className="font-serif text-2xl md:text-3xl font-black text-dk">Rastreio de passos em tempo real</h2>
          <p className="text-sm md:text-base text-gr leading-relaxed max-w-3xl">
            Esta pagina e focada no pedometro mobile. Para reduzir falso positivo, o contador ignora movimentos isolados e valida ritmo de caminhada antes de contar.
          </p>
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cd text-xs font-bold text-gr">
              <Smartphone size={14} />
              Funciona no celular
            </span>
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-cd text-xs font-bold text-gr">
              <Activity size={14} />
              Com filtro anti-movimento aleatorio
            </span>
          </div>
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05, ease: 'easeOut' }}
      >
        <StepTracker />
      </motion.section>
    </div>
  );
});
