import React, { useState } from 'react';
import { Share2, Sparkles, ArrowRight } from 'lucide-react';
import { ShareModal } from './ShareModal';

interface ShareProgressCardProps {
  onShareClick?: () => void;
}

export function ShareProgressCard({ onShareClick }: ShareProgressCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="bg-gradient-to-br from-[#1a2010] via-[#253515] to-[#1e3a0e] dark:from-sb dark:via-cd dark:to-gd rounded-[32px] p-6 text-white relative overflow-hidden shadow-shl group">
        {/* Decorative Background */}
        <div className="absolute w-[260px] h-[260px] bg-[radial-gradient(circle,rgba(168,213,90,0.13),transparent_70%)] -top-[65px] -right-[45px] rounded-full transition-transform duration-700 group-hover:scale-110" />
        
        <div className="relative z-10 flex flex-col sm:flex-row gap-6 items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center text-gd shadow-inner border border-white/10">
              <Share2 size={28} />
            </div>
            <div>
              <div className="text-[10px] font-bold tracking-[3px] uppercase text-gl mb-1">✦ Compartilhe sua Jornada</div>
              <h3 className="text-xl font-serif font-bold text-white">Inspire outras pessoas!</h3>
              <p className="text-xs text-white/60 mt-1 max-w-[240px]">Gere um card personalizado com seu progresso atual e poste nos Stories.</p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsModalOpen(true)}
            className="w-full sm:w-auto px-8 py-4 bg-gd text-white rounded-2xl font-bold shadow-lg shadow-gd/20 hover:bg-gm transition-all flex items-center justify-center gap-2 group/btn"
          >
            Gerar Card <ArrowRight size={18} className="transition-transform group-hover/btn:translate-x-1" />
          </button>
        </div>
      </div>

      <ShareModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
